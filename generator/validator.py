import csv
import os

def validar_csv(caminho_csv, colunas_esperadas):
    if not os.path.exists(caminho_csv):
        raise FileNotFoundError(f"Arquivo obrigatório ausente: {caminho_csv}")

    ids_vistos = set()
    linhas_validas = 0

    with open(caminho_csv, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        if reader.fieldnames != colunas_esperadas:
            raise ValueError(f"Cabeçalho inválido em {caminho_csv}. Esperado: {colunas_esperadas}, Encontrado: {reader.fieldnames}")

        for idx, row in enumerate(reader, start=2):
            pid = row.get("player_id", "").strip()
            if not pid or pid in ids_vistos:
                raise ValueError(f"Linha {idx}: player_id inválido ou duplicado ({pid})")
            ids_vistos.add(pid)

            ovr = int(row.get("overall", 0))
            pot = int(row.get("potential", 0))
            if not (1 <= ovr <= 99) or not (1 <= pot <= 99):
                raise ValueError(f"Linha {idx}: overall ({ovr}) ou potential ({pot}) fora do intervalo 1-99")

            linhas_validas += 1

    print(f"[VALIDADOR OK] {caminho_csv}: {linhas_validas} registros verificados sem erros.")
    return True
