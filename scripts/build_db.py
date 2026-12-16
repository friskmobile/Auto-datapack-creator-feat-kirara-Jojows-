#!/usr/bin/env python3
"""
Converte datasets brutos por ano em base/db/<ano>.json (ou shards _pN.json),
calibrados para a régua do World Soccer Champs.

Uso:
  python3 scripts/build_db.py --src dados_brutos --out base/db
"""
import argparse, csv, json, re, unicodedata
from pathlib import Path

POS_MAP = {
    "GK": "GL",
    "CB": "ZAG", "LB": "LE", "RB": "LD", "LWB": "LE", "RWB": "LD",
    "CDM": "VOL", "CM": "CM", "CAM": "CM",
    "LM": "PE", "RM": "PD", "LW": "PE", "RW": "PD",
    "CF": "ATA", "ST": "ATA", "LF": "ATA", "RF": "ATA", "SS": "ATA",
}

TOP94 = {"lionel messi", "cristiano ronaldo", "ronaldinho", "ronaldinho gaucho"}
TOP93 = {"thierry henry"}
SHARD_MAX = 2000  # jogadores por arquivo (~250 KB)


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", s.lower()).strip()


def escala_wsc(raw):
    v = 63 + (raw - 50) * (92 - 63) / (92 - 50)
    return int(round(max(63, min(92, v))))


def calibrar(raw_ov, raw_pot, nome, idade):
    n = norm(nome)
    ov = escala_wsc(raw_ov)
    pot = min(92, max(ov, escala_wsc(raw_pot)))

    if n in TOP94:
        ov, pot = 94, 94
    elif n in TOP93:
        ov, pot = 93, 93

    if idade <= 20 and n not in TOP94 | TOP93 and ov > 74:
        ov = 74
    if pot < ov:
        pot = ov
    return ov, pot


def converter_ano(path: Path):
    jogadores = []
    with path.open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            pos = POS_MAP.get((row.get("Position") or "").split(",")[0].strip().upper())
            if not pos:
                continue
            try:
                idade = int(float(row["Age"]))
                raw_ov = int(float(row["Overall"]))
                raw_pot = int(float(row["Potential"]))
            except (KeyError, ValueError):
                continue

            ov, pot = calibrar(raw_ov, raw_pot, row["Name"], idade)
            jogadores.append({
                "name": row["Name"].strip(),
                "nationality": (row.get("Nationality") or "").strip(),
                "age": idade,
                "position": pos,
                "overall": ov,
                "potential": pot,
                "club": (row.get("Club") or "").strip(),
            })
    return jogadores


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default="dados_brutos")
    ap.add_argument("--out", default="base/db")
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    index = {}

    for csv_path in sorted(Path(args.src).glob("*.csv")):
        m = re.match(r"(20[1-2]\d)", csv_path.stem)
        if not m or not (2010 <= int(m.group(1)) <= 2022):
            continue
        ano = m.group(1)
        jogadores = converter_ano(csv_path)

        shards = []
        for i in range(0, len(jogadores), SHARD_MAX):
            parte = i // SHARD_MAX + 1
            nome = f"{ano}.json" if len(jogadores) <= SHARD_MAX else f"{ano}_p{parte}.json"
            (out / nome).write_text(
                json.dumps(jogadores[i:i + SHARD_MAX], ensure_ascii=False, separators=(",", ":")),
                encoding="utf-8",
            )
            shards.append(nome)

        index[ano] = shards
        print(f"{ano}: {len(jogadores)} jogadores em {len(shards)} shard(s)")

    (out / "index.json").write_text(json.dumps(index, indent=2), encoding="utf-8")
    print("index.json gerado.")


if __name__ == "__main__":
    main()
