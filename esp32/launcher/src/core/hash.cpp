#include "hash.h"

#include <math.h>
#include <string.h>

uint32_t crc32z(uint32_t crc, const void* data, size_t len) {
  static uint32_t table[256];
  if (!table[1])
    for (uint32_t i = 0; i < 256; i++) {
      uint32_t c = i;
      for (int k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320u ^ (c >> 1) : c >> 1;
      table[i] = c;
    }
  const uint8_t* p = (const uint8_t*)data;
  crc = ~crc;
  while (len--) crc = table[(crc ^ *p++) & 255] ^ (crc >> 8);
  return ~crc;
}

void md5(const void* data, size_t len, uint8_t out[16]) {
  static const uint8_t R[16] = {7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21};
  uint32_t K[64], h[4] = {0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476};
  for (int i = 0; i < 64; i++) K[i] = (uint32_t)(int64_t)floor(fabs(sin(i + 1.0)) * 4294967296.0);
  std::string m((const char*)data, len);
  m += (char)0x80;
  while (m.size() % 64 != 56) m += (char)0;
  uint64_t bits = (uint64_t)len * 8;
  for (int i = 0; i < 8; i++) m += (char)(bits >> (8 * i));
  for (size_t o = 0; o < m.size(); o += 64) {
    uint32_t w[16], a = h[0], b = h[1], c = h[2], d = h[3];
    memcpy(w, m.data() + o, 64);
    for (int i = 0; i < 64; i++) {
      uint32_t f;
      int g;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      f += a + K[i] + w[g];
      int r = R[(i / 16) * 4 + i % 4];
      a = d; d = c; c = b;
      b += (f << r) | (f >> (32 - r));
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d;
  }
  memcpy(out, h, 16);
}

static const uint32_t K2[64] = {
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
    0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
    0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
    0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2};

Sha256::Sha256() {
  static const uint32_t H[8] = {0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19};
  memcpy(h_, H, sizeof h_);
}

static inline uint32_t ror(uint32_t v, int n) { return (v >> n) | (v << (32 - n)); }

void Sha256::block(const uint8_t* p) {
  uint32_t w[64], s[8];
  for (int i = 0; i < 16; i++) w[i] = (uint32_t)p[i * 4] << 24 | p[i * 4 + 1] << 16 | p[i * 4 + 2] << 8 | p[i * 4 + 3];
  for (int i = 16; i < 64; i++)
    w[i] = w[i - 16] + (ror(w[i - 15], 7) ^ ror(w[i - 15], 18) ^ (w[i - 15] >> 3)) + w[i - 7] +
           (ror(w[i - 2], 17) ^ ror(w[i - 2], 19) ^ (w[i - 2] >> 10));
  memcpy(s, h_, sizeof s);
  for (int i = 0; i < 64; i++) {
    uint32_t a = s[7] + (ror(s[4], 6) ^ ror(s[4], 11) ^ ror(s[4], 25)) + ((s[4] & s[5]) ^ (~s[4] & s[6])) + K2[i] + w[i];
    uint32_t b = (ror(s[0], 2) ^ ror(s[0], 13) ^ ror(s[0], 22)) + ((s[0] & s[1]) ^ (s[0] & s[2]) ^ (s[1] & s[2]));
    for (int k = 7; k > 0; k--) s[k] = s[k - 1];
    s[4] += a;
    s[0] = a + b;
  }
  for (int i = 0; i < 8; i++) h_[i] += s[i];
}

void Sha256::add(const void* data, size_t len) {
  const uint8_t* p = (const uint8_t*)data;
  size_t fill = len_ % 64;
  len_ += len;
  if (fill) {
    size_t n = 64 - fill < len ? 64 - fill : len;
    memcpy(buf_ + fill, p, n);
    p += n;
    len -= n;
    if (fill + n < 64) return;
    block(buf_);
  }
  for (; len >= 64; p += 64, len -= 64) block(p);
  memcpy(buf_, p, len);
}

std::string Sha256::hex() {
  uint64_t bits = len_ * 8;
  uint8_t pad[72] = {0x80};
  size_t n = (len_ % 64 < 56 ? 56 : 120) - len_ % 64;
  for (int i = 0; i < 8; i++) pad[n + i] = (uint8_t)(bits >> (56 - 8 * i));
  add(pad, n + 8);
  std::string s;
  for (uint32_t v : h_)
    for (int k = 28; k >= 0; k -= 4) s += "0123456789abcdef"[(v >> k) & 15];
  return s;
}
