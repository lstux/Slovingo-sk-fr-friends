// Wi-Fi, https et page de reglage (ESP-IDF).
#pragma once
#include <string>

#include "core/host.h"

bool netWifi(const std::string& ssid, const std::string& pass, const std::function<bool()>& tick);
bool netHttp(const std::string& url, const Sink& sink, std::string& err);
bool netPortalStart(const std::string& ssid, const std::string& pass);
bool netPortalPoll(std::string& ssid, std::string& pass);
void netPortalStop();
