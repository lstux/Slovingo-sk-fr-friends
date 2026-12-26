file(GLOB CORE_SRCS "${CMAKE_CURRENT_LIST_DIR}/core/*.cpp")

idf_component_register(
    SRCS "main.cpp" "net.cpp" "bt.cpp" ${CORE_SRCS}
    INCLUDE_DIRS "."
    REQUIRES driver nvs_flash esp_timer spi_flash fatfs sdmmc json esp_wifi esp_netif esp_event
             esp_http_client esp_http_server mbedtls lwip bt esp_adc)

target_compile_options(${COMPONENT_LIB} PRIVATE -std=gnu++17)
