// CRC32 (convention zlib), MD5 (table de partitions) et SHA-256 (telechargements). Portable, sans dependance.
#pragma once
#include <stddef.h>
#include <stdint.h>

#include <string>

uint32_t crc32z(uint32_t crc, const void* data, size_t len);
void md5(const void* data, size_t len, uint8_t out[16]);

class Sha256 {
 public:
  Sha256();
  void add(const void* data, size_t len);
  std::string hex();   // a n'appeler qu'une fois, a la fin

 private:
  void block(const uint8_t* p);
  uint32_t h_[8];
  uint8_t buf_[64];
  uint64_t len_ = 0;
};
