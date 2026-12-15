import csv
import json
import os
import random
import shutil
import zipfile
from validator import validar_csv

CONFIG_PATH = "config.json"
OUTPUT_DIR = "output"
BUILD_DIR = "build_temp"

NOMES_BASE = ["Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira", "Lima", "Gomes", "Costa", "Ribeiro", "Martins", "Carvalho", "Almeida"]
PRENOMES_BASE = ["Lucas", "Gabriel", "Matheus", "Pedro", "Guilherme", "Gustavo", "Rafael", "Felipe", "Bruno", "Eduardo", "Thiago", "Leonardo", "Vinicius", "Caio", "Henrique"]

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

def gerar_jogadores(cfg):
    regras = cfg["generation_rules"]
    schema = cfg["schema_mapping"]
    caminho_csv = os.path.join(BUILD_DIR, schema["players_file"])

    total = regras["total_players"]
    min_ovr = regras["min_overall"]
    max_ovr = regras["max_overall"]
    min_age = regras["min_age"]
    max_age = regras["max_age"]
    nac = regras["default_nationality"]

    with open(caminho_csv, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(schema["columns"])

        for pid in range(1, total + 1):
            nome = f"{random.choice(PRENOMES_BASE)} {random.choice(NOMES_BASE)}"
            idade = random.randint(min_age, max_age)
            ovr = random.randint(min_ovr, max_ovr)
            pot = min(99, ovr + random.randint(0, max(1, (30 - idade) // 2)))
            club_id = (pid % 200) + 1
            writer.writerow([pid, nome, nac, idade, ovr, pot, club_id])

    return caminho_csv, schema["columns"]

def empacotar_zip(nome_base):
    caminho_zip = os.path.join(OUTPUT_DIR, f"{nome_base}.zip")
    with zipfile.ZipFile(caminho_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for raiz, _, arquivos in os.walk(BUILD_DIR):
            for arquivo in arquivos:
                completo = os.path.join(raiz, arquivo)
                relativo = os.path.relpath(completo, BUILD_DIR)
                zf.write(completo, relativo)
    print(f"[BUILD OK] Pacote final salvo em: {caminho_zip}")

if __name__ == "__main__":
    cfg = carregar_config()
    limpar_e_preparar()
    csv_gerado, colunas = gerar_jogadores(cfg)
    validar_csv(csv_gerado, colunas)
    empacotar_zip(cfg["datapack_name"])
