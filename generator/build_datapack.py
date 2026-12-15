import csv
import os
import zipfile

OUTPUT_DIR = "output"
BUILD_DIR = "build_temp"

def preparar_pastas():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(os.path.join(BUILD_DIR, "club_logos"), exist_ok=True)
    os.makedirs(os.path.join(BUILD_DIR, "competition_logos"), exist_ok=True)
    os.makedirs(os.path.join(BUILD_DIR, "trophy_images"), exist_ok=True)

def gerar_exemplo_base():
    # Estrutura base pronta para plugar as colunas exatas da 2026.15
    arquivo_csv = os.path.join(BUILD_DIR, "players_preview.csv")
    with open(arquivo_csv, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["player_id", "name", "nationality", "age", "overall", "potential", "club_id"])
        writer.writerow([1, "Jogador Teste", "Brazil", 19, 85, 92, 100])

def empacotar_zip(nome_arquivo="datapack_wsc_2026_15.zip"):
    caminho_zip = os.path.join(OUTPUT_DIR, nome_arquivo)
    with zipfile.ZipFile(caminho_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for raiz, _, arquivos in os.walk(BUILD_DIR):
            for arquivo in arquivos:
                caminho_completo = os.path.join(raiz, arquivo)
                relativo = os.path.relpath(caminho_completo, BUILD_DIR)
                zf.write(caminho_completo, relativo)
    print(f"Datapack gerado com sucesso em: {caminho_zip}")

if __name__ == "__main__":
    preparar_pastas()
    gerar_exemplo_base()
    empacotar_zip()
