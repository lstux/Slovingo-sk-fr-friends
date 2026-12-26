# Simulateur PC du launcher : memes ecrans et meme installation, sur une flash de 16 Mo dans un fichier.
# Il faut libcjson-dev (sur la console, cJSON vient avec ESP-IDF).
SRC := $(wildcard ../src/core/*.cpp) sim.cpp
OUT := ../build/sim

$(OUT): $(SRC) $(wildcard ../src/core/*)
	@mkdir -p ../build
	$(CXX) -std=gnu++17 -O2 -g -fsanitize=address,undefined -Wall -Wextra -Wno-unused-parameter -I/usr/include/cjson -o $@ $(SRC) -lcjson

pad: test_pad.cpp ../src/core/pad.h
	@mkdir -p ../build
	$(CXX) -std=gnu++17 -Wall -Wextra -o ../build/test_pad test_pad.cpp && ../build/test_pad

clean:
	rm -f $(OUT)
