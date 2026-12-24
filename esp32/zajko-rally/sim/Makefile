# Simulateur PC (meme code de jeu que la console) : make -C sim
SRC := $(wildcard ../src/game/*.cpp) sim.cpp
OUT := ../build/sim
$(OUT): $(SRC) $(wildcard ../src/game/*.h ../src/game/gen/*)
	@mkdir -p ../build
	$(CXX) -std=c++17 -O2 -Wall -Wno-misleading-indentation $(FLAGS) -o $@ $(SRC)
clean:
	rm -rf ../build
.PHONY: clean
