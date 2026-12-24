#include "net.h"

#include <stdlib.h>
#include <string.h>

#include <vector>

#include "esp_crt_bundle.h"
#include "esp_event.h"
#include "esp_heap_caps.h"
#include "esp_http_client.h"
#include "esp_http_server.h"
#include "esp_netif.h"
#include "esp_wifi.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "lwip/sockets.h"

// ---------------------------------------------------------------- Wi-Fi
static bool ready, started;
static volatile bool wantSta, gotIp;
static volatile int drops;

static void onEvent(void*, esp_event_base_t base, int32_t id, void*) {
  if (base == IP_EVENT && id == IP_EVENT_STA_GOT_IP) gotIp = true;
  if (base == WIFI_EVENT && id == WIFI_EVENT_STA_DISCONNECTED) {
    gotIp = false;
    drops = drops + 1;
    if (wantSta) esp_wifi_connect();   // retour du reseau, ou nouvel essai
  }
}

static bool wifiReady() {
  if (ready) return true;
  if (esp_netif_init() != ESP_OK || esp_event_loop_create_default() != ESP_OK) return false;
  esp_netif_create_default_wifi_sta();
  esp_netif_create_default_wifi_ap();
  wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
  if (esp_wifi_init(&cfg) != ESP_OK) return false;
  esp_wifi_set_storage(WIFI_STORAGE_RAM);
  esp_event_handler_register(WIFI_EVENT, ESP_EVENT_ANY_ID, onEvent, nullptr);
  esp_event_handler_register(IP_EVENT, IP_EVENT_STA_GOT_IP, onEvent, nullptr);
  return ready = true;
}

static void wifiStop() {
  wantSta = false;
  if (started) {
    esp_wifi_disconnect();
    esp_wifi_stop();
  }
  gotIp = false;
  started = false;
}

bool netWifi(const std::string& ssid, const std::string& pass, const std::function<bool()>& tick) {
  if (!wifiReady()) return false;
  wifiStop();
  wifi_config_t c = {};
  strncpy((char*)c.sta.ssid, ssid.c_str(), sizeof c.sta.ssid);
  strncpy((char*)c.sta.password, pass.c_str(), sizeof c.sta.password);
  c.sta.scan_method = WIFI_ALL_CHANNEL_SCAN;
  c.sta.sort_method = WIFI_CONNECT_AP_BY_SIGNAL;
  drops = 0;
  if (esp_wifi_set_mode(WIFI_MODE_STA) != ESP_OK || esp_wifi_set_config(WIFI_IF_STA, &c) != ESP_OK || esp_wifi_start() != ESP_OK) return false;
  started = true;
  wantSta = true;
  esp_wifi_connect();
  for (int t = 0; t < 25000 && drops < 5; t += 50) {
    if (gotIp) return true;
    if (!tick()) break;
    vTaskDelay(pdMS_TO_TICKS(50));
  }
  wifiStop();
  return false;
}

// ---------------------------------------------------------------- https
bool netHttp(const std::string& url, const Sink& sink, std::string& err) {
  esp_http_client_config_t cfg = {};
  cfg.url = url.c_str();
  cfg.crt_bundle_attach = esp_crt_bundle_attach;   // les certificats sont verifies
  cfg.timeout_ms = 15000;
  cfg.buffer_size = 4096;
  cfg.buffer_size_tx = 2048;   // les adresses de redirection de GitHub sont longues
  cfg.user_agent = "ZajkoLauncher";
  cfg.disable_auto_redirect = true;
  esp_http_client_handle_t c = esp_http_client_init(&cfg);
  uint8_t* buf = (uint8_t*)heap_caps_malloc(4096, MALLOC_CAP_INTERNAL | MALLOC_CAP_DMA);   // va directement sur la carte SD
  bool ok = false;
  if (!c || !buf) {
    err = "pas assez de mémoire";
  } else {
    for (int hop = 0;; hop++) {
      if (esp_http_client_open(c, 0) != ESP_OK) { err = "serveur injoignable"; break; }
      int64_t total = esp_http_client_fetch_headers(c);
      int code = esp_http_client_get_status_code(c);
      if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
        char to[1500] = "";
        if (hop >= 5 || esp_http_client_set_redirection(c) != ESP_OK || esp_http_client_get_url(c, to, sizeof to) != ESP_OK ||
            strncmp(to, "https://", 8)) {   // jamais de repli vers http
          err = "redirection refusée";
          break;
        }
        esp_http_client_close(c);
        continue;
      }
      if (code != 200) { err = "erreur " + std::to_string(code); break; }
      for (;;) {
        int n = esp_http_client_read(c, (char*)buf, 4096);
        if (n < 0) { err = "connexion coupée"; break; }
        if (n == 0) {
          ok = esp_http_client_is_complete_data_received(c);
          if (!ok) err = "connexion coupée";
          break;
        }
        if (!sink(buf, n, total > 0 ? (size_t)total : 0)) break;
      }
      break;
    }
  }
  if (c) {
    esp_http_client_close(c);
    esp_http_client_cleanup(c);
  }
  free(buf);
  return ok;
}

// ---------------------------------------------------------------- page de reglage
static httpd_handle_t server;
static TaskHandle_t dnsTask;
static volatile bool dnsRun, formReady;
static std::string formSsid, formPass, options;

static std::string html(const std::string& s) {
  std::string o;
  for (char c : s) {
    if (c == '&') o += "&amp;";
    else if (c == '<') o += "&lt;";
    else if (c == '>') o += "&gt;";
    else if (c == '"') o += "&quot;";
    else if (c == '\'') o += "&#39;";
    else o += c;
  }
  return o;
}

static const char HEAD[] =
    "<!doctype html><html lang=fr><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>"
    "<title>Zajko Launcher</title><style>body{margin:0;padding:24px 18px;background:#14141f;color:#f2ecd8;font:17px/1.45 system-ui,sans-serif}"
    "main{max-width:420px;margin:auto}h1{color:#f0a830;font-size:24px;margin:0 0 8px}label{display:block;margin:16px 0 4px}"
    "input,select,button{box-sizing:border-box;width:100%;min-height:48px;font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #3a3a55;background:#1e1e2e;color:inherit}"
    "button{margin-top:22px;background:#f0a830;color:#1b1608;font-weight:700;border:0}</style><main><h1>Zajko Launcher</h1>";

static esp_err_t getPage(httpd_req_t* r) {
  httpd_resp_set_type(r, "text/html; charset=utf-8");
  std::string s = std::string(HEAD) +
      "<p>Choisis le Wi-Fi de la maison. La console le garde en mémoire.</p><form method=post action=/save>"
      "<label for=s>Réseau</label><select id=s name=s>" + options + "<option value=''>Autre, écrit ci-dessous</option></select>"
      "<label for=o>Autre réseau</label><input id=o name=o maxlength=32 autocapitalize=none autocomplete=off>"
      "<label for=p>Mot de passe</label><input id=p name=p type=password maxlength=63 autocomplete=off><button>Enregistrer</button></form></main>";
  return httpd_resp_send(r, s.data(), s.size());
}

static std::string field(const std::string& body, const char* name) {
  std::string key = std::string(name) + "=";
  size_t i = 0;
  while (i < body.size() && body.compare(i, key.size(), key)) {
    i = body.find('&', i);
    if (i == std::string::npos) return "";
    i++;
  }
  std::string o;
  for (i += key.size(); i < body.size() && body[i] != '&'; i++) {
    if (body[i] == '+') o += ' ';
    else if (body[i] == '%' && i + 2 < body.size()) {
      char h[3] = {body[i + 1], body[i + 2], 0};
      o += (char)strtol(h, nullptr, 16);
      i += 2;
    } else o += body[i];
  }
  return o;
}

static esp_err_t postSave(httpd_req_t* r) {
  if (r->content_len > 1000) return httpd_resp_send_err(r, HTTPD_400_BAD_REQUEST, "trop long");
  std::string body(r->content_len, 0);
  for (size_t got = 0; got < body.size();) {
    int n = httpd_req_recv(r, &body[got], body.size() - got);
    if (n <= 0) return ESP_FAIL;
    got += n;
  }
  std::string s = field(body, "o"), p = field(body, "p");
  if (s.empty()) s = field(body, "s");
  if (s.empty() || s.size() > 32 || p.size() > 63) {
    httpd_resp_set_status(r, "303 See Other");
    httpd_resp_set_hdr(r, "Location", "/");
    return httpd_resp_send(r, nullptr, 0);
  }
  httpd_resp_set_type(r, "text/html; charset=utf-8");
  std::string m = std::string(HEAD) + "<p>C'est noté : la console se connecte à « " + html(s) + " ». Regarde son écran, tu peux fermer cette page.</p></main>";
  httpd_resp_send(r, m.data(), m.size());
  if (!formReady) {
    formSsid = s;
    formPass = p;
    formReady = true;
  }
  return ESP_OK;
}

// toute autre adresse mene a la page : le telephone l'ouvre tout seul (portail captif)
static esp_err_t toPage(httpd_req_t* r, httpd_err_code_t) {
  httpd_resp_set_status(r, "302 Found");
  httpd_resp_set_hdr(r, "Location", "http://192.168.4.1/");
  return httpd_resp_send(r, nullptr, 0);
}

// petit DNS : n'importe quel nom est la console
static void dnsLoop(void*) {
  int s = socket(AF_INET, SOCK_DGRAM, 0);
  sockaddr_in a = {};
  a.sin_family = AF_INET;
  a.sin_port = htons(53);
  a.sin_addr.s_addr = htonl(INADDR_ANY);
  timeval tv = {0, 200000};
  setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof tv);
  if (s >= 0 && bind(s, (sockaddr*)&a, sizeof a) == 0) {
    uint8_t b[300];
    while (dnsRun) {
      sockaddr_in from;
      socklen_t fl = sizeof from;
      int n = recvfrom(s, b, sizeof b - 16, 0, (sockaddr*)&from, &fl);
      if (n < 17 || (b[2] & 0x80) || b[4] || b[5] != 1) continue;
      int e = 12;
      while (e < n && b[e]) e += b[e] + 1;   // la question
      e += 5;
      if (e > n) continue;
      bool typeA = b[e - 4] == 0 && b[e - 3] == 1;
      b[2] = 0x84; b[3] = 0;
      b[6] = 0; b[7] = typeA ? 1 : 0;
      memset(b + 8, 0, 4);
      if (typeA) {
        static const uint8_t ans[16] = {0xC0, 12, 0, 1, 0, 1, 0, 0, 0, 10, 0, 4, 192, 168, 4, 1};
        memcpy(b + e, ans, 16);
        e += 16;
      }
      sendto(s, b, e, 0, (sockaddr*)&from, fl);
    }
  }
  if (s >= 0) close(s);
  dnsTask = nullptr;
  vTaskDelete(nullptr);
}

bool netPortalStart(const std::string& ssid, const std::string& pass) {
  if (!wifiReady()) return false;
  wifiStop();
  formReady = false;
  options.clear();
  // les reseaux du coin, avant de creer le notre
  if (esp_wifi_set_mode(WIFI_MODE_APSTA) != ESP_OK) return false;
  wifi_config_t c = {};
  strncpy((char*)c.ap.ssid, ssid.c_str(), sizeof c.ap.ssid);
  strncpy((char*)c.ap.password, pass.c_str(), sizeof c.ap.password);
  c.ap.ssid_len = ssid.size();
  c.ap.channel = 1;
  c.ap.authmode = WIFI_AUTH_WPA2_PSK;
  c.ap.max_connection = 2;
  if (esp_wifi_set_config(WIFI_IF_AP, &c) != ESP_OK || esp_wifi_start() != ESP_OK) return false;
  started = true;
  if (esp_wifi_scan_start(nullptr, true) == ESP_OK) {
    uint16_t n = 20;
    std::vector<wifi_ap_record_t> ap(n);
    esp_wifi_scan_get_ap_records(&n, ap.data());
    std::vector<std::string> seen;
    for (int i = 0; i < n; i++) {
      std::string s = (const char*)ap[i].ssid;
      bool dup = s.empty();
      for (auto& o : seen) dup |= o == s;
      if (dup) continue;
      seen.push_back(s);
      options += "<option value=\"" + html(s) + "\">" + html(s) + "</option>";
    }
  }
  httpd_config_t h = HTTPD_DEFAULT_CONFIG();
  h.stack_size = 8192;
  h.lru_purge_enable = true;
  if (httpd_start(&server, &h) != ESP_OK) { wifiStop(); return false; }
  httpd_uri_t root = {};
  root.uri = "/"; root.method = HTTP_GET; root.handler = getPage;
  httpd_uri_t save = {};
  save.uri = "/save"; save.method = HTTP_POST; save.handler = postSave;
  httpd_register_uri_handler(server, &root);
  httpd_register_uri_handler(server, &save);
  httpd_register_err_handler(server, HTTPD_404_NOT_FOUND, toPage);
  dnsRun = true;
  xTaskCreate(dnsLoop, "dns", 4096, nullptr, 5, &dnsTask);
  return true;
}

bool netPortalPoll(std::string& ssid, std::string& pass) {
  if (!formReady) return false;
  vTaskDelay(pdMS_TO_TICKS(800));   // le telephone recoit la reponse avant que le reseau disparaisse
  ssid = formSsid;
  pass = formPass;
  return true;
}

void netPortalStop() {
  dnsRun = false;
  while (dnsTask) vTaskDelay(pdMS_TO_TICKS(20));
  if (server) httpd_stop(server);
  server = nullptr;
  wifiStop();
}
