import csv
import json
import os
import shutil
import zipfile
from names_db import gerar_id_alfanumerico, gerar_atributos_realistas
from logo_gen import gerar_escudos_webp
from validator import validar_csv

CONFIG_PATH = "config.json"
OUTPUT_DIR = "output"
BUILD_DIR = "build_temp"

def carregar_config():
    with open(CONFIG_PATH, mode="r", encoding="utf-8") as f:
        return json.load(f)

def limpar_e_preparar():
    if os.path.exists(BUILD_DIR):
        shutil.rmtree(BUILD_DIR)
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(os.path.join(BUILD_DIR, "club_logos"), exist_ok=True)
    os.makedirs(os.path.join(BUILD_DIR, "competition_logos"), exist_ok=True)
    os.makedirs(os.path.join(BUILD_DIR, "trophy_images"), exist_ok=True)

def gerar_settings(cfg):
    with open(os.path.join(BUILD_DIR, "settings.csv"), mode="w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["DataPackID", cfg["datapack_name"].lower()])
        writer.writerow(["TemplateName", cfg["mode"]])
        writer.writerow(["DataPackAuthor", cfg["author"]])
        writer.writerow(["DataPackNotes", f"Gerado automaticamente - Modo {cfg['mode']}"])

def gerar_pacote(cfg):
    regras = cfg["generation_rules"]
    total = regras["total_players"]
    total_clubes = regras["total_clubs"]
    nacs = regras["nationalities"]
    modo = cfg["mode"]

    gerar_settings(cfg)

    if modo == "classic":
        caminho_csv = os.path.join(BUILD_DIR, "players.csv")
        ids_usados = set()
        with open(caminho_csv, mode="w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            for _ in range(total):
                pid = gerar_id_alfanumerico(ids_usados)
                nome, _, _, _, _, _ = gerar_atributos_realistas(nacs)
                writer.writerow([pid, nome])
        print(f"[CLASSIC OK] {total} jogadores gerados no formato oficial de 2 colunas.")
    else:
        schema = cfg["schema_2026_15"]
        caminho_csv = os.path.join(BUILD_DIR, schema["players_file"])
        with open(caminho_csv, mode="w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(schema["columns"])
            for pid in range(1, total + 1):
                nome, nac, idade, pos, ovr, pot = gerar_atributos_realistas(nacs)
                club_id = (pid % total_clubes) + 1
                writer.writerow([pid, nome, nac, idade, pos, ovr, pot, club_id])
        validar_csv(caminho_csv, schema["columns"])

    if regras.get("generate_webp_logos", False):
        gerar_escudos_webp(os.path.join(BUILD_DIR, "club_logos"), total_clubes)

def empacotar_zip(nome_base):
    caminho_zip = os.path.join(OUTPUT_DIR, f"{nome_base}.zip")
    with zipfile.ZipFile(caminho_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for raiz, _, arquivos in os.walk(BUILD_DIR):
            for arquivo in arquivos:
                completo = os.path.join(raiz, arquivo)
                relativo = os.path.relpath(completo, BUILD_DIR)
                zf.write(completo, relativo)
    print(f"[BUILD OK] Pacote final pronto: {caminho_zip}")

if __name__ == "__main__":
    cfg = carregar_config()
    limpar_e_preparar()
    gerar_pacote(cfg)
    empacotar_zip(cfg["datapack_name"])
