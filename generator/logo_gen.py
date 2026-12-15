import os
import random
from PIL import Image, ImageDraw

def gerar_escudos_webp(pasta_destino, total_clubes):
    os.makedirs(pasta_destino, exist_ok=True)
    paleta = [(220, 38, 38), (37, 99, 235), (22, 163, 74), (234, 179, 8), (15, 23, 42), (147, 51, 234), (249, 115, 22)]
    for cid in range(1, total_clubes + 1):
        img = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        cor1 = random.choice(paleta)
        cor2 = (255, 255, 255) if cor1 != (234, 179, 8) else (15, 23, 42)
        draw.ellipse([12, 12, 116, 116], fill=cor1, outline=cor2, width=8)
        draw.rectangle([52, 20, 76, 108], fill=cor2)
        img.save(os.path.join(pasta_destino, f"{cid}.webp"), "WEBP")
    print(f"[LOGOS OK] {total_clubes} escudos .webp gerados em {pasta_destino}")
