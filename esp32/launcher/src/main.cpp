// Zajko Launcher sur l'ODROID-GO : ecran, boutons, carte SD, flash (ESP-IDF). Les ecrans sont dans src/core/.
//
// Il occupe la partition « factory », comme le firmware d'origine : les jeux qui reviennent au lanceur
// (MENU dans Zajko Run) le trouvent donc sans rien changer. Materiel : voir zajko-run/src/main_odroid_idf.cpp.
#include <stdint.h>
#include <stdio.h>
#include <string.h>

#include "driver/adc.h"
#include "driver/gpio.h"
#include "driver/sdspi_host.h"
#include "esp_adc_cal.h"
#include "esp_flash.h"
#include "esp_heap_caps.h"
#include "esp_random.h"
#include "esp_system.h"
#include "esp_vfs_fat.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "nvs.h"
#include "nvs_flash.h"
#include "sdmmc_cmd.h"

#include <LovyanGFX.hpp>

#include "bt.h"
#include "core/app.h"
#include "net.h"

// ---------------------------------------------------------------- ecran
class LGFX : public lgfx::LGFX_Device {
  lgfx::Panel_ILI9341 panel_;
  lgfx::Bus_SPI bus_;
  lgfx::Light_PWM light_;

 public:
  LGFX() {
    {
      auto cfg = bus_.config();
      cfg.spi_host = VSPI_HOST;
      cfg.spi_mode = 0;
      cfg.freq_write = 40000000;
      cfg.freq_read = 16000000;
      cfg.spi_3wire = true;
      cfg.use_lock = true;
      cfg.dma_channel = SPI_DMA_CH_AUTO;
      cfg.pin_sclk = 18;
      cfg.pin_mosi = 23;
      cfg.pin_miso = 19;
      cfg.pin_dc = 21;
      bus_.config(cfg);
      panel_.setBus(&bus_);
    }
    {
      auto cfg = panel_.config();
      cfg.pin_cs = 5;
      cfg.pin_rst = -1;
      cfg.pin_busy = -1;
      cfg.panel_width = 240;
      cfg.panel_height = 320;
      cfg.offset_x = 0;
      cfg.offset_y = 0;
      cfg.offset_rotation = 0;
      cfg.readable = true;
      cfg.invert = false;
      cfg.rgb_order = false;
      cfg.dlen_16bit = false;
      cfg.bus_shared = true;
      panel_.config(cfg);
    }
    {
      auto cfg = light_.config();
      cfg.pin_bl = 14;
      cfg.invert = false;
      cfg.freq = 44100;
      cfg.pwm_channel = 7;
      light_.config(cfg);
      panel_.setLight(&light_);
    }
    setPanel(&panel_);
  }
};

static LGFX lcd;

// ---------------------------------------------------------------- boutons
static constexpr adc1_channel_t ADC_X = ADC1_CHANNEL_6;  // GPIO34
static constexpr adc1_channel_t ADC_Y = ADC1_CHANNEL_7;  // GPIO35
static constexpr int PIN_A = 32, PIN_B = 33, PIN_SELECT = 27, PIN_START = 39, PIN_MENU = 13, PIN_VOLUME = 0;

static void gpioInput(int pin, bool pullup) {
  gpio_config_t c = {};
  c.pin_bit_mask = 1ULL << pin;
  c.mode = GPIO_MODE_INPUT;
  c.pull_up_en = pullup ? GPIO_PULLUP_ENABLE : GPIO_PULLUP_DISABLE;
  c.pull_down_en = GPIO_PULLDOWN_DISABLE;
  c.intr_type = GPIO_INTR_DISABLE;
  gpio_config(&c);
}

static uint16_t readButtons() {
  uint16_t b = 0;
  int x = adc1_get_raw(ADC_X), y = adc1_get_raw(ADC_Y);
  if (y > 3072) b |= BTN_UP;
  else if (y > 1024) b |= BTN_DOWN;
  if (x > 3072) b |= BTN_LEFT;
  else if (x > 1024) b |= BTN_RIGHT;
  if (!gpio_get_level((gpio_num_t)PIN_A)) b |= BTN_A;
  if (!gpio_get_level((gpio_num_t)PIN_B)) b |= BTN_B;
  if (!gpio_get_level((gpio_num_t)PIN_SELECT)) b |= BTN_SELECT;
  if (!gpio_get_level((gpio_num_t)PIN_START)) b |= BTN_START;
  if (!gpio_get_level((gpio_num_t)PIN_MENU)) b |= BTN_MENU;
  if (!gpio_get_level((gpio_num_t)PIN_VOLUME)) b |= BTN_VOLUME;
  return b;
}

// Batterie : GPIO36, derriere un pont diviseur par deux. 3,4 V vide, 4,1 V pleine.
static int readCharge() {
  static esp_adc_cal_characteristics_t cal;
  static bool ok = (esp_adc_cal_characterize(ADC_UNIT_1, ADC_ATTEN_DB_11, ADC_WIDTH_BIT_12, 1100, &cal), true);
  (void)ok;
  uint32_t mv = 0;
  for (int i = 0; i < 8; i++) mv += esp_adc_cal_raw_to_voltage(adc1_get_raw(ADC1_CHANNEL_0), &cal) * 2;
  int p = ((int)(mv / 8) - 3400) * 100 / 700;
  return p < 0 ? 0 : p > 100 ? 100 : p;
}

// ---------------------------------------------------------------- la console vue par le launcher
class Console : public Host {
 public:
  void show(const uint16_t* fb) override {
    // l'image est en memoire externe : elle part par bandes, dans deux tampons DMA
    lcd.startWrite();
    int k = 0;
    for (int y = 0; y < SCREEN_H; y += BAND_H, k ^= 1) {
      const uint32_t* s = (const uint32_t*)(fb + y * SCREEN_W);
      uint32_t* d = (uint32_t*)bands_[k];
      for (int i = 0; i < SCREEN_W * BAND_H / 2; i++) d[i] = ((s[i] & 0x00FF00FFu) << 8) | ((s[i] >> 8) & 0x00FF00FFu);
      lcd.pushImageDMA(0, y, SCREEN_W, BAND_H, (const lgfx::swap565_t*)bands_[k]);
    }
    lcd.endWrite();
  }
  void qr(const char* text, int x, int y, int size) override { lcd.qrcode(text, x, y, size); }
  uint16_t buttons() override { return readButtons(); }
  void sleep(int ms) override { vTaskDelay(pdMS_TO_TICKS(ms)); }

  bool mount() override {
    if (card_) return true;
    sdmmc_host_t host = SDSPI_HOST_DEFAULT();
    host.slot = VSPI_HOST;   // le bus de l'ecran, deja ouvert par lcd.init()
    sdspi_device_config_t slot = SDSPI_DEVICE_CONFIG_DEFAULT();
    slot.gpio_cs = GPIO_NUM_22;
    slot.host_id = VSPI_HOST;
    esp_vfs_fat_sdmmc_mount_config_t cfg = {};
    cfg.max_files = 4;
    esp_err_t e = esp_vfs_fat_sdspi_mount("/sd", &host, &slot, &cfg, &card_);
    if (e != ESP_OK) {
      card_ = nullptr;
      printf("carte SD : %s\n", esp_err_to_name(e));
    }
    return card_ != nullptr;
  }
  const char* root() override { return "/sd"; }
  uint64_t freeSpace() override {
    uint64_t total = 0, free = 0;
    return esp_vfs_fat_info("/sd", &total, &free) == ESP_OK ? free : 0;
  }

  bool flashRead(uint32_t a, void* d, size_t n) override { return esp_flash_read(nullptr, d, a, n) == ESP_OK; }
  bool flashErase(uint32_t a, size_t n) override { return esp_flash_erase_region(nullptr, a, n) == ESP_OK; }
  bool flashWrite(uint32_t a, const void* d, size_t n) override { return esp_flash_write(nullptr, d, a, n) == ESP_OK; }
  void reboot() override {
    lcd.fillScreen(TFT_BLACK);
    esp_restart();
  }

  std::string get(const char* key) override {
    nvs_handle_t h;
    std::string v;
    if (nvs_open("launcher", NVS_READONLY, &h) != ESP_OK) return v;
    size_t n = 0;
    if (nvs_get_str(h, key, nullptr, &n) == ESP_OK && n > 1) {
      v.resize(n);
      if (nvs_get_str(h, key, &v[0], &n) == ESP_OK) v.resize(n - 1);
      else v.clear();
    }
    nvs_close(h);
    return v;
  }
  void set(const char* key, const std::string& v) override {
    nvs_handle_t h;
    if (nvs_open("launcher", NVS_READWRITE, &h) != ESP_OK) return;
    nvs_set_str(h, key, v.c_str());
    nvs_commit(h);
    nvs_close(h);
  }

  bool wifi(const std::string& s, const std::string& p, const std::function<bool()>& t) override { return netWifi(s, p, t); }
  bool http(const std::string& u, const Sink& s, std::string& e) override { return netHttp(u, s, e); }
  bool portalStart(const std::string& s, const std::string& p) override { return netPortalStart(s, p); }
  bool portalPoll(std::string& s, std::string& p) override { return netPortalPoll(s, p); }
  void portalStop() override { netPortalStop(); }
  uint32_t random() override { return esp_random(); }
  bool padStart(const char* name) override { return btPadStart(name, readButtons, readCharge); }
  PadState padState() override { BtPadState s = btPadState(); return {s.connected, s.held, s.menuPercent}; }
  void brightness(int percent) override { lcd.setBrightness(percent * 255 / 100); }

  uint16_t* bands_[2];

 private:
  sdmmc_card_t* card_ = nullptr;
};
static Console console;

extern "C" void app_main(void) {
  for (int p : {PIN_A, PIN_B, PIN_SELECT, PIN_MENU}) gpioInput(p, true);
  gpioInput(PIN_START, false);   // resistances de tirage sur la carte
  gpioInput(PIN_VOLUME, false);
  adc1_config_width(ADC_WIDTH_BIT_12);
  adc1_config_channel_atten(ADC_X, ADC_ATTEN_DB_11);
  adc1_config_channel_atten(ADC_Y, ADC_ATTEN_DB_11);
  adc1_config_channel_atten(ADC1_CHANNEL_0, ADC_ATTEN_DB_11);

  // pas d'effacement en cas d'erreur : cette partition contient les sauvegardes des jeux
  esp_err_t e = nvs_flash_init();
  if (e != ESP_OK) printf("nvs : %s\n", esp_err_to_name(e));

  // mode manette : B tenu a l'allumage en sort, un plantage aussi (sinon la console redemarrerait en boucle)
  if (console.get("mode") == "manette") {
    esp_reset_reason_t r = esp_reset_reason();
    if ((readButtons() & BTN_B) || r == ESP_RST_PANIC || r == ESP_RST_INT_WDT || r == ESP_RST_TASK_WDT || r == ESP_RST_WDT) console.set("mode", "");
  }
  if (console.get("mode") != "manette") btRelease();   // sa memoire sert au Wi-Fi

  lcd.init();
  lcd.setRotation(1);
  lcd.setBrightness(180);
  lcd.initDMA();
  lcd.fillScreen(TFT_BLACK);
  for (auto& b : console.bands_) b = (uint16_t*)heap_caps_malloc(SCREEN_W * BAND_H * 2, MALLOC_CAP_DMA | MALLOC_CAP_INTERNAL);
  uint16_t* fb = (uint16_t*)heap_caps_calloc(SCREEN_W * SCREEN_H, 2, MALLOC_CAP_SPIRAM);
  printf("Zajko Launcher " LAUNCHER_VERSION " : memoire interne %u, externe %u\n",
         (unsigned)heap_caps_get_free_size(MALLOC_CAP_INTERNAL), (unsigned)heap_caps_get_free_size(MALLOC_CAP_SPIRAM));
  if (!fb) {
    lcd.setTextColor(TFT_WHITE);
    lcd.drawString("Memoire externe absente", 20, 110);
    return;
  }
  static App app(console, fb);
  app.run();
}
