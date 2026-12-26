#include "bt.h"

#include <stdio.h>
#include <string.h>

#include "core/pad.h"
#include "esp_bt.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "host/ble_hs.h"
#include "host/util/util.h"
#include "nimble/nimble_port.h"
#include "nimble/nimble_port_freertos.h"
#include "services/gap/ble_svc_gap.h"
#include "services/gatt/ble_svc_gatt.h"

extern "C" void ble_store_config_init(void);

static uint8_t addrType;
static uint16_t reportHandle, batteryHandle;
static volatile uint16_t conn = BLE_HS_CONN_HANDLE_NONE;
static volatile bool ready;     // connecte, chiffre et abonne aux rapports
static volatile bool resend;    // nouvel abonne : lui donner l'etat courant
static volatile uint16_t heldNow;
static volatile int menuNow;
static PadReport current;
static portMUX_TYPE lock = portMUX_INITIALIZER_UNLOCKED;
static uint16_t (*readButtons)();
static int (*readBattery)();

static PadReport snapshot() {
  portENTER_CRITICAL(&lock);
  PadReport r = current;
  portEXIT_CRITICAL(&lock);
  return r;
}

// ---------------------------------------------------------------- services
// Une valeur fixe (arg : struct Fixed) ou le rapport courant.
struct Fixed { const void* data; uint16_t len; };
static const uint8_t HID_INFO[4] = {0x11, 0x01, 0x00, 0x02};         // HID 1.11, se reconnecte
static const uint8_t PNP_ID[7] = {0x01, 0xE5, 0x02, 0x01, 0x00, 0x00, 0x01};   // Bluetooth SIG, Espressif, produit 1
static const uint8_t REPORT_REF[2] = {1, 1};                         // rapport 1, entree
static uint8_t battery[1] = {100};   // pour cent, mesure en tache de fond
static uint8_t protocolMode = 1;
static const Fixed F_INFO = {HID_INFO, sizeof HID_INFO}, F_MAP = {PAD_REPORT_MAP, sizeof PAD_REPORT_MAP}, F_PNP = {PNP_ID, sizeof PNP_ID},
                   F_REF = {REPORT_REF, sizeof REPORT_REF}, F_BAT = {battery, 1}, F_MAKER = {"Slovingo", 8}, F_PROTO = {&protocolMode, 1};

static int onRead(uint16_t, uint16_t, ble_gatt_access_ctxt* c, void* arg) {
  if (c->op == BLE_GATT_ACCESS_OP_WRITE_CHR) return 0;   // mode du protocole, mise en veille : rien a faire
  int rc;
  if (arg) {
    const Fixed* f = (const Fixed*)arg;
    rc = os_mbuf_append(c->om, f->data, f->len);
  } else {
    PadReport r = snapshot();
    rc = os_mbuf_append(c->om, &r, sizeof r);
  }
  return rc ? BLE_ATT_ERR_INSUFFICIENT_RES : 0;
}

static ble_gatt_dsc_def reportDsc[2];
static ble_gatt_chr_def hidChr[6], batChr[2], devChr[3];
static ble_gatt_svc_def services[4];

static const ble_uuid16_t U_HID = BLE_UUID16_INIT(0x1812), U_BAT = BLE_UUID16_INIT(0x180F), U_DEV = BLE_UUID16_INIT(0x180A),
                          U_INFO = BLE_UUID16_INIT(0x2A4A), U_MAP = BLE_UUID16_INIT(0x2A4B), U_CTRL = BLE_UUID16_INIT(0x2A4C),
                          U_REPORT = BLE_UUID16_INIT(0x2A4D), U_PROTO = BLE_UUID16_INIT(0x2A4E), U_REF = BLE_UUID16_INIT(0x2908),
                          U_LEVEL = BLE_UUID16_INIT(0x2A19), U_MAKER = BLE_UUID16_INIT(0x2A29), U_PNP = BLE_UUID16_INIT(0x2A50);

static void chr(ble_gatt_chr_def& c, const ble_uuid16_t& u, uint32_t flags, const Fixed* f, uint16_t* handle = nullptr) {
  c.uuid = &u.u;
  c.access_cb = onRead;
  c.arg = (void*)f;
  c.flags = flags;
  c.val_handle = handle;
}

static void buildServices() {
  const uint32_t ENC = BLE_GATT_CHR_F_READ | BLE_GATT_CHR_F_READ_ENC;   // lire demande l'appairage : c'est ce qui le declenche
  reportDsc[0].uuid = &U_REF.u;
  reportDsc[0].att_flags = BLE_ATT_F_READ | BLE_ATT_F_READ_ENC;
  reportDsc[0].access_cb = onRead;
  reportDsc[0].arg = (void*)&F_REF;
  chr(hidChr[0], U_INFO, ENC, &F_INFO);
  chr(hidChr[1], U_MAP, ENC, &F_MAP);
  chr(hidChr[2], U_CTRL, BLE_GATT_CHR_F_WRITE_NO_RSP, &F_INFO);
  chr(hidChr[3], U_REPORT, ENC | BLE_GATT_CHR_F_NOTIFY, nullptr, &reportHandle);
  hidChr[3].descriptors = reportDsc;
  chr(hidChr[4], U_PROTO, ENC | BLE_GATT_CHR_F_WRITE_NO_RSP, &F_PROTO);
  chr(batChr[0], U_LEVEL, BLE_GATT_CHR_F_READ | BLE_GATT_CHR_F_NOTIFY, &F_BAT, &batteryHandle);
  chr(devChr[0], U_MAKER, BLE_GATT_CHR_F_READ, &F_MAKER);
  chr(devChr[1], U_PNP, BLE_GATT_CHR_F_READ, &F_PNP);
  const ble_uuid16_t* u[3] = {&U_HID, &U_BAT, &U_DEV};
  const ble_gatt_chr_def* c[3] = {hidChr, batChr, devChr};
  for (int i = 0; i < 3; i++) {
    services[i].type = BLE_GATT_SVC_TYPE_PRIMARY;
    services[i].uuid = &u[i]->u;
    services[i].characteristics = c[i];
  }
}

// ---------------------------------------------------------------- connexion
static void advertise();

static int onGap(ble_gap_event* e, void*) {
  switch (e->type) {
    case BLE_GAP_EVENT_CONNECT:
      if (e->connect.status == 0) conn = e->connect.conn_handle;
      else advertise();
      return 0;
    case BLE_GAP_EVENT_DISCONNECT:
      conn = BLE_HS_CONN_HANDLE_NONE;
      ready = false;
      advertise();
      return 0;
    case BLE_GAP_EVENT_ADV_COMPLETE:
      advertise();
      return 0;
    case BLE_GAP_EVENT_ENC_CHANGE:
      if (e->enc_change.status == 0) {   // rapports rapides : toutes les 7,5 a 15 ms
        ble_gap_upd_params p = {};
        p.itvl_min = 6;
        p.itvl_max = 12;
        p.latency = 0;
        p.supervision_timeout = 300;
        ble_gap_update_params(e->enc_change.conn_handle, &p);
      }
      return 0;
    case BLE_GAP_EVENT_SUBSCRIBE:
      if (e->subscribe.attr_handle == reportHandle) {
        ready = e->subscribe.cur_notify;
        resend = true;
      }
      return 0;
    case BLE_GAP_EVENT_REPEAT_PAIRING: {   // l'appareil nous a oublies : on l'oublie aussi, et on recommence
      ble_gap_conn_desc d;
      if (ble_gap_conn_find(e->repeat_pairing.conn_handle, &d) == 0) ble_store_util_delete_peer(&d.peer_id_addr);
      return BLE_GAP_REPEAT_PAIRING_RETRY;
    }
  }
  return 0;
}

static void advertise() {
  ble_hs_adv_fields f = {};
  f.flags = BLE_HS_ADV_F_DISC_GEN | BLE_HS_ADV_F_BREDR_UNSUP;
  f.appearance = 0x03C4;   // manette
  f.appearance_is_present = 1;
  static const ble_uuid16_t hid = BLE_UUID16_INIT(0x1812);
  f.uuids16 = &hid;
  f.num_uuids16 = 1;
  f.uuids16_is_complete = 1;
  const char* name = ble_svc_gap_device_name();
  f.name = (const uint8_t*)name;
  f.name_len = strlen(name);
  f.name_is_complete = 1;
  int rc = ble_gap_adv_set_fields(&f);
  ble_gap_adv_params p = {};
  p.conn_mode = BLE_GAP_CONN_MODE_UND;
  p.disc_mode = BLE_GAP_DISC_MODE_GEN;
  p.itvl_min = 48;   // 30 a 50 ms
  p.itvl_max = 80;
  if (!rc) rc = ble_gap_adv_start(addrType, nullptr, BLE_HS_FOREVER, &p, onGap, nullptr);
  if (rc && rc != BLE_HS_EALREADY) printf("manette : annonce refusee (%d)\n", rc);
}

static void onSync() {
  if (ble_hs_util_ensure_addr(0) || ble_hs_id_infer_auto(0, &addrType)) {
    printf("manette : pas d'adresse Bluetooth\n");
    return;
  }
  advertise();
}

static void hostTask(void*) {
  nimble_port_run();
  nimble_port_freertos_deinit();
}

// ---------------------------------------------------------------- boutons
static void padTask(void*) {
  static PadLogic pad;
  TickType_t t = xTaskGetTickCount();
  bool pending = false;
  for (uint32_t n = 0;; n++) {
    vTaskDelayUntil(&t, pdMS_TO_TICKS(4));
    if (n % 15000 == 0) {   // une fois par minute
      battery[0] = (uint8_t)readBattery();
      if (n) ble_gatts_chr_updated(batteryHandle);
    }
    if (pad.update(readButtons(), 4)) {
      portENTER_CRITICAL(&lock);
      current = pad.report();
      portEXIT_CRITICAL(&lock);
      pending = true;
    }
    heldNow = pad.held();
    menuNow = pad.menuPercent();
    if (resend) { resend = false; pending = true; }
    if (!pending || !ready || conn == BLE_HS_CONN_HANDLE_NONE) continue;
    // file pleine : on garde l'etat le plus recent pour le tour suivant, aucun relachement n'est perdu
    PadReport r = pad.report();
    os_mbuf* om = ble_hs_mbuf_from_flat(&r, sizeof r);
    if (om && ble_gatts_notify_custom(conn, reportHandle, om) == 0) pending = false;
  }
}

void btRelease() { esp_bt_controller_mem_release(ESP_BT_MODE_BTDM); }

bool btPadStart(const char* name, uint16_t (*read)(), int (*charge)()) {
  readButtons = read;
  readBattery = charge;
  esp_bt_controller_mem_release(ESP_BT_MODE_CLASSIC_BT);
  if (nimble_port_init() != ESP_OK) return false;
  ble_hs_cfg.sync_cb = onSync;
  ble_hs_cfg.store_status_cb = ble_store_util_status_rr;   // carnet plein : le plus ancien appareil laisse sa place
  ble_hs_cfg.sm_io_cap = BLE_HS_IO_NO_INPUT_OUTPUT;
  ble_hs_cfg.sm_bonding = 1;
  ble_hs_cfg.sm_mitm = 0;
  ble_hs_cfg.sm_sc = 1;
  ble_hs_cfg.sm_our_key_dist = BLE_SM_PAIR_KEY_DIST_ENC | BLE_SM_PAIR_KEY_DIST_ID;
  ble_hs_cfg.sm_their_key_dist = BLE_SM_PAIR_KEY_DIST_ENC | BLE_SM_PAIR_KEY_DIST_ID;
  ble_svc_gap_init();
  ble_svc_gatt_init();
  buildServices();
  if (ble_gatts_count_cfg(services) || ble_gatts_add_svcs(services)) return false;
  ble_svc_gap_device_name_set(name);
  ble_svc_gap_device_appearance_set(0x03C4);
  ble_store_config_init();
  nimble_port_freertos_init(hostTask);
  // l'autre coeur : dessiner l'ecran ne retarde jamais un bouton
  return xTaskCreatePinnedToCore(padTask, "manette", 4096, nullptr, 10, nullptr, 1) == pdPASS;
}

BtPadState btPadState() { return {ready, heldNow, menuNow}; }
