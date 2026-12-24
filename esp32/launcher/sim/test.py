#!/usr/bin/env python3
"""Scenarios du launcher dans le simulateur PC : catalogue, installation, pannes.

    make -C sim && python3 sim/test.py [captures]
"""
import glob, hashlib, json, os, random, shutil, struct, subprocess, sys, tempfile, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SIM = os.path.join(ROOT, "build", "sim")
MKFW = os.path.join(ROOT, "..", "zajko-run", "tools", "mkfw.py")
TILE = os.path.join(ROOT, "..", "zajko-run", "art", "fw_tile.raw")
W = tempfile.mkdtemp(prefix="launcher_")
SHOTS = sys.argv[1] if len(sys.argv) > 1 else os.path.join(W, "captures")
SD, WEB, FLASH = (os.path.join(W, n) for n in ("sd", "web", "flash.bin"))
FWDIR = os.path.join(SD, "odroid", "firmware")
os.makedirs(FWDIR), os.makedirs(WEB)


def entry(t, s, off, size, label):
    return struct.pack("<HBBII16sI", 0x50AA, t, s, off, size, label.encode(), 0)


BASE = [(1, 2, 0x9000, 0x4000, "nvs"), (1, 0, 0xD000, 0x2000, "otadata"), (1, 1, 0xF000, 0x1000, "phy_init"), (0, 0, 0x10000, 0x1F0000, "launcher")]


def table(parts):
    b = b"".join(entry(*p) for p in parts)
    return (b + b"\xEB\xEB" + b"\xFF" * 14 + hashlib.md5(b).digest()).ljust(0xC00, b"\xFF")


def new_flash():
    f = bytearray(b"\xFF" * (16 << 20))
    f[0x8000:0x8C00] = table(BASE)
    f[0x9000:0xD000] = random.Random(1).randbytes(0x4000)       # sauvegardes
    f[0x10000:0x200000] = random.Random(2).randbytes(0x1F0000)  # le launcher
    open(FLASH, "wb").write(f)
    if os.path.exists(FLASH + ".kv"):
        os.remove(FLASH + ".kv")


def make_fw(path, seed, size=700001, desc="Jeu de test"):
    app = b"\xE9" + random.Random(seed).randbytes(size - 1)
    binp = os.path.join(W, "app.bin")
    open(binp, "wb").write(app)
    subprocess.check_call([sys.executable, MKFW, binp, "-o", path, "-d", desc, "-t", TILE], stdout=subprocess.DEVNULL)
    return app


n = 0


def run(name, *keys, opts=()):
    global n
    n += 1
    out = os.path.join(SHOTS, f"{n:02d}_{name}")
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    r = subprocess.run([SIM, "--sd", SD, "--web", WEB, "--flash", FLASH, "--out", out, *opts, *keys], capture_output=True, text=True)
    assert r.returncode == 0 and "bloque" not in r.stdout, r.stdout + r.stderr
    print(f"{name} : ok")
    return r.stdout


def flash():
    return open(FLASH, "rb").read()


def check_game(app):
    f = flash()
    assert f[0x8000:0x8C00] == table(BASE + [(0, 16, 0x200000, 0x400000, "app"), (1, 2, 0x600000, 0x10000, "nvs")]), "table"
    assert f[0x200000:0x200000 + len(app)] == app, "application"
    # otadata : exactement ce qu'ecrit ESP-IDF pour ota_0
    assert f[0xD000:0xD020] == struct.pack("<I20sII", 1, b"\xFF" * 20, 0xFFFFFFFF, 0x4743989A), "otadata"
    safe(f)


def safe(f):
    assert f[0x9000:0xD000] == random.Random(1).randbytes(0x4000), "sauvegardes touchees"
    assert f[0x10000:0x200000] == random.Random(2).randbytes(0x1F0000), "launcher touche"


shutil.copy(os.path.join(HERE, "..", "..", "zajko-run", "tools", "mkfw.py"), W)
new_flash()
run("sans_carte", "A", opts=("--sd", "/n/existe/pas"))
run("carte_vide", "D", "A", "E")

one = make_fw(os.path.join(FWDIR, "Alpha.fw"), 10)
two = make_fw(os.path.join(FWDIR, "beta.fw"), 11, 400000, "Un autre jeu")
for i in range(5):
    make_fw(os.path.join(FWDIR, f"jeu_{i}.fw"), 20 + i, 5000, f"Numero {i}")
open(os.path.join(FWDIR, "casse.fw"), "wb").write(b"n'importe quoi")
open(os.path.join(FWDIR, "._Alpha.fw"), "wb").write(b"mac")
o = run("installe", "A", "A")
assert "redemarrage" in o
check_game(one)
o = run("relance_directe", "A")           # deja en flash : rien n'est reecrit
assert "redemarrage" in o and "effaces 2\n" in o, o
o = run("autre_jeu", "D", "A", "A")
assert "redemarrage" in o
check_game(two)
o = run("menu_reprend", "M")
assert "redemarrage" in o
o = run("casse", "D", "A", "A", "R", "L", "U")
assert "redemarrage" not in o
check_game(two)

# la manette : derniere ligne, un redemarrage pour entrer, un pour sortir, et le jeu installe reste choisi nulle part
o = run("manette_choix", "U", "U", "A")
kv = open(FLASH + ".kv").read()
assert "redemarrage" in o and "mode=manette" in kv and flash()[0xD000:0xF000] == b"\xFF" * 0x2000
safe(flash())
o = run("manette", "A", "U", "R", "B", "M", "Q", opts=("--sd", "/n/existe/pas"))
assert "manette Zajko Pad" in o and "redemarrage" in o and "mode=" not in open(FLASH + ".kv").read()
o = run("manette_reprise", "M")   # MENU dans la liste : le jeu installe repart, sans reinstallation
assert "redemarrage" in o
check_game(two)

# un .fw abime : la flash n'est pas touchee
p = os.path.join(FWDIR, "Alpha.fw")
good = open(p, "rb").read()
bad = bytearray(good)
bad[300000] ^= 1
open(p, "wb").write(bad)
before = flash()
o = run("abime", "U", "A", "A", "A")
assert "redemarrage" not in o and flash() == before
open(p, "wb").write(good)


def forged(parts):
    b = b"ODROIDGO_FIRMWARE_V00_01" + b"Piege".ljust(40, b"\0") + open(TILE, "rb").read()
    for t, s, size, data, length in parts:
        b += struct.pack("<BBBB16sII", t, s, 0, 0, b"app", 0, size) + struct.pack("<I", length) + data
    return b + struct.pack("<I", zlib.crc32(b))


for name, parts in {"trop_gros": [(0, 16, 0xF00000, b"\xE9" * 10, 10)], "deborde": [(0, 16, 0x10000, b"\xE9" * 10, 0x20000)],
                    "tronque": [(0, 16, 0x20000, b"\xE9" * 10, 5000)], "sans_app": [(1, 2, 0x10000, b"", 0)],
                    "non_aligne": [(0, 16, 0x12345, b"\xE9" * 10, 10)]}.items():
    open(p, "wb").write(forged(parts))
    o = run("forge_" + name, "U", "A", "A", "A")
    assert "redemarrage" not in o and flash() == before, name
open(p, "wb").write(good)
o = run("efface", "D", "E", "B", "E", "A")
assert os.path.exists(p) and len(glob.glob(FWDIR + "/*.fw")) == 7

# catalogue
for f in glob.glob(FWDIR + "/*") + glob.glob(FWDIR + "/._*"):
    os.remove(f)
run_fw = os.path.join(WEB, "ZajkoRun.fw")
game = make_fw(run_fw, 30, 3000000, "Zajko Run")
shutil.copy(TILE, os.path.join(WEB, "run.raw"))


def catalogue(**k):
    d = open(run_fw, "rb").read()
    j = dict(id="zajko-run", nom="Zajko Run", description="Košice → Bratislava : cours, saute, plane avec Andrea.", version="1.0",
             fichier="ZajkoRun.fw", url="ZajkoRun.fw", icone="run.raw", taille=len(d), sha256=hashlib.sha256(d).hexdigest())
    j.update(k)
    piege = dict(j, id="piege", fichier="../../x.fw")
    clair = dict(j, id="clair", url="http://test/ZajkoRun.fw")
    json.dump({"version": 1, "jeux": [j, piege, clair]}, open(os.path.join(WEB, "catalogue.json"), "w"))


os.makedirs(os.path.join(SD, "odroid", "launcher"), exist_ok=True)
conf = os.path.join(SD, "odroid", "launcher.txt")
open(conf, "w").write("# reglages\r\ncatalogue = https://test/catalogue.json\r\n")
catalogue()
new_flash()
o = run("catalogue", "S", "wifi:Maison:secret", "A", "A", "A")   # telecharge, puis installe
assert "redemarrage" in o and "WIFI:T:WPA" in o, o
check_game(game)
assert "wifi=Maison" in open(FLASH + ".kv").read()
o = run("a_jour", "S", "A", "B", "B")
assert "ZajkoRun.fw" not in o
make_fw(run_fw, 31, 3000000, "Zajko Run")
catalogue(version="1.1")
v1 = open(os.path.join(FWDIR, "ZajkoRun.fw"), "rb").read()
o = run("coupure", "S", "A", "A", opts=("--coupe", "500000"))      # le reseau tombe : l'ancien jeu reste
assert open(os.path.join(FWDIR, "ZajkoRun.fw"), "rb").read() == v1
run("arret", "S", "A", "X", "A", "B")
assert open(os.path.join(FWDIR, "ZajkoRun.fw"), "rb").read() == v1
catalogue(version="1.1", sha256="0" * 64)
run("mauvaise_empreinte", "S", "A", "A", "B")
assert open(os.path.join(FWDIR, "ZajkoRun.fw"), "rb").read() == v1
assert not glob.glob(os.path.join(SD, "odroid", "launcher", "*.tmp"))
catalogue(version="1.1")
run("mise_a_jour", "S", "A", "B")
assert open(os.path.join(FWDIR, "ZajkoRun.fw"), "rb").read() == open(run_fw, "rb").read()
run("wifi_refuse", "S", "E", "wifi:Voisin:faux", "A", "B")
open(os.path.join(WEB, "catalogue.json"), "w").write("{oups")
run("catalogue_abime", "S", "B")
open(conf, "w").write("catalogue=http://test/catalogue.json\n")
o = run("catalogue_sans_https", "S", "B")
assert "http http://" not in o
print("launcher : tout est ok")
