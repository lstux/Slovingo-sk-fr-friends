#include "data.h"
alignas(4) const uint32_t BLOB[] = {
#include "gen/blob.inc"
};
#include "gen/data.inc"
const uint8_t* STAGE_DATA = nullptr;
