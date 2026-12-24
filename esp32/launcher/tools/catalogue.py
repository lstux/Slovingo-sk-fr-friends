#!/usr/bin/env python3
"""Prepare le dossier publie sur GitHub Pages : catalogue, jeux, et ce qu'il faut pour flasher le launcher.

    python3 tools/catalogue.py --assets dossier_des_assets --out _site/games/odroid

Un jeu dont le fichier manque est laisse de cote avec un avertissement : le site se publie quand meme.
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "..", "zajko-run", "tools"))
import mkfw  # noqa: E402

LAUNCHER = [("launcher-bootloader.bin", 0x1000), ("launcher-partitions.bin", 0x8000), ("launcher-otadata.bin", 0xD000),
            ("launcher-firmware.bin", 0x10000)]


def warn(msg):
    print(f"::warning title=Catalogue ODROID-GO::{msg}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", default=os.path.join(ROOT, "catalogue.json"))
    ap.add_argument("--assets", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    jeux, ids = [], set()
    for j in json.load(open(a.source, encoding="utf-8"))["jeux"]:
        name = j["fichier"]
        assert re.fullmatch(r"[\w-][\w.-]{0,43}\.fw", name, re.A), f"nom de fichier : {name}"
        assert re.fullmatch(r"[\w-]{1,32}", j["id"], re.A) and j["id"] not in ids, f"id : {j['id']}"
        ids.add(j["id"])
        try:
            if "asset" in j:
                data = open(os.path.join(a.assets, j["asset"]), "rb").read()
                url = name
            else:
                url = j["url"]
                assert url.startswith("https://"), f"{url} : https seulement"
                data = urllib.request.urlopen(url, timeout=120).read()
        except OSError as e:
            warn(f"{j['nom']} laissé de côté : {e}")
            continue
        assert data.startswith(mkfw.HEADER), f"{name} n'est pas un .fw"
        if "asset" in j:
            open(os.path.join(a.out, name), "wb").write(data)
        e = {k: j[k] for k in ("id", "nom", "description", "version", "fichier")}
        e.update(url=url, taille=len(data), sha256=hashlib.sha256(data).hexdigest())
        if j.get("icone"):
            raw = j["id"] + ".raw"
            open(os.path.join(a.out, raw), "wb").write(mkfw.tile_bytes(os.path.join(ROOT, j["icone"])))
            e["icone"] = raw
        jeux.append(e)
    json.dump({"version": 1, "jeux": jeux}, open(os.path.join(a.out, "catalogue.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"catalogue : {len(jeux)} jeu(x)")

    # le launcher, pour la page de flash (esp-web-tools)
    version = re.search(r'LAUNCHER_VERSION=\\"([^"\\]+)', open(os.path.join(ROOT, "platformio.ini")).read()).group(1)
    if all(os.path.exists(os.path.join(a.assets, n)) for n, _ in LAUNCHER):
        for n, _ in LAUNCHER:
            shutil.copy(os.path.join(a.assets, n), a.out)
        json.dump({"name": "Zajko Launcher", "version": version, "new_install_prompt_erase": True, "new_install_improv_wait_time": 0,
                   "builds": [{"chipFamily": "ESP32", "parts": [{"path": n, "offset": o} for n, o in LAUNCHER]}]},
                  open(os.path.join(a.out, "manifest.json"), "w"), indent=1)
        print(f"launcher {version} : pret a flasher")
    else:
        warn("le launcher n'est pas encore compilé : la page de flash l'annonce")


if __name__ == "__main__":
    main()
