#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) a partir da saída
REAL de `./bin/ara895 demo` — placas, coberturas, biomassas e riscos
desenhados são os que o programa imprime, parseados na hora. A cena é
o laboratório de bioarte: parede de azulejos, incubadora de vidro com
prateleiras e placas de Petri coloridas, luminária de cultivo e o
caderno de bancada em prancheta. No GIF as colônias crescem dia a dia.
"""
import random
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
L, A = 820, 460
FD = "/usr/share/fonts/truetype/dejavu/"
# cor plena de cada organismo, na ordem das placas da demo
CORES = [(63, 157, 78), (217, 164, 65), (201, 123, 74),
         (106, 143, 60), (224, 207, 163)]
AGAR = (242, 234, 216)


def fonte(nome, tam):
    return ImageFont.truetype(FD + nome, tam)


SANS = lambda t: fonte("DejaVuSans.ttf", t)            # noqa: E731
SANS_B = lambda t: fonte("DejaVuSans-Bold.ttf", t)     # noqa: E731
MONO = lambda t: fonte("DejaVuSansMono.ttf", t)        # noqa: E731
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)  # noqa: E731


def ler_demo():
    saida = subprocess.run(
        [str(RAIZ / "bin" / "ara895"), "demo"],
        capture_output=True, text=True, check=True, cwd=RAIZ,
    ).stdout
    placas = []
    for pid, rotulo, cobertura, biomassa, fase, risco in re.findall(
            r"\[(P-\d+)\] (.+?) \(.+?\) — cobertura ([\d,]+)% · biomassa (\d+) mg"
            r" · fase (.+?) · risco (\d+)%", saida):
        placas.append({
            "id": pid, "rotulo": rotulo,
            "cobertura": float(cobertura.replace(",", ".")),
            "biomassa": int(biomassa), "fase": fase, "risco": int(risco),
        })
    # condições da placa selecionada (P-01), da linha de detalhe da demo
    detalhe = re.search(
        r"luz (\d+)h × (\d+) lux .*?nutrientes (\d+)% .*?(\d+)°C", saida)
    dias = re.search(r"inóculo [\d,]+% · (\d+) dia\(s\)", saida)
    resumo = re.search(r"cobertura média ([\d,]+)% · biomassa total (\d+) mg", saida)
    if len(placas) != 5 or not detalhe or not dias or not resumo:
        sys.exit("demo inesperada: não consegui parsear placas/detalhe/resumo")
    return {
        "placas": placas,
        "luz_horas": int(detalhe.group(1)), "lux": int(detalhe.group(2)),
        "nutrientes": int(detalhe.group(3)), "temperatura": int(detalhe.group(4)),
        "dias": int(dias.group(1)),
        "media": resumo.group(1), "biomassa_total": resumo.group(2),
    }


def misturar(cor, intensidade):
    return tuple(round(a + (b - a) * intensidade) for a, b in zip(AGAR, cor))


def placa_petri(d, cx, cy, raio, dados_placa, cor, progresso, selecionada=False):
    cobertura = dados_placa["cobertura"] * progresso
    intensidade = min(cobertura / 93.0, 1.0)
    d.ellipse([cx - raio, cy - raio + 6, cx + raio, cy + raio + 6],
              fill=(31, 63, 59, 70))
    borda = (217, 164, 65) if selecionada else (157, 184, 173)
    d.ellipse([cx - raio, cy - raio, cx + raio, cy + raio],
              fill=(238, 243, 238), outline=borda, width=4 if selecionada else 3)
    r_agar = raio - 7
    d.ellipse([cx - r_agar, cy - r_agar, cx + r_agar, cy + r_agar],
              fill=misturar(cor, intensidade))
    aleatorio = random.Random(dados_placa["id"])
    colonias = int(6 + cobertura * 1.5)
    for _ in range(colonias):
        angulo = aleatorio.uniform(0, 6.283)
        distancia = (aleatorio.random() ** 0.5) * r_agar * 0.84
        x = cx + distancia * __import__("math").cos(angulo)
        y = cy + distancia * __import__("math").sin(angulo)
        r = 1.6 + aleatorio.random() * raio * 0.06 * (0.4 + intensidade)
        alfa = int(90 + aleatorio.random() * 150)
        d.ellipse([x - r, y - r, x + r, y + r], fill=cor + (alfa,))
    # brilho do vidro
    d.arc([cx - raio * 0.78, cy - raio * 0.78, cx + raio * 0.78, cy + raio * 0.78],
          start=140, end=205, fill=(255, 255, 255, 200), width=5)
    # etiqueta manuscrita
    larg = raio * 1.95
    d.rounded_rectangle([cx - larg / 2, cy + raio - 22, cx + larg / 2, cy + raio + 8],
                        3, fill=(255, 253, 242), outline=(203, 191, 157))
    rotulo = dados_placa["rotulo"]
    if len(rotulo) > 18:
        rotulo = rotulo[:17] + "…"
    d.text((cx, cy + raio - 19), f"{dados_placa['id']} · {rotulo}",
           font=SANS(8.5), fill=(74, 66, 50), anchor="ma")
    d.text((cx, cy + raio - 6), f"cobertura {cobertura:.1f}%".replace(".", ","),
           font=MONO(9.5), fill=(122, 111, 82), anchor="ma")


def cena(dados, t=1.0):
    # crescimento com cara de logística: devagar, rápido, platô
    progresso = 0.04 + 0.96 * (1 - 2.718281828 ** (-3.2 * t)) / (1 - 2.718281828 ** -3.2) if t < 1 else 1.0
    img = Image.new("RGB", (L, A), (207, 227, 216))
    d = ImageDraw.Draw(img, "RGBA")
    # parede de azulejos
    for x in range(0, L, 46):
        d.line([(x, 0), (x, A)], fill=(188, 212, 198), width=2)
    for y in range(0, A, 46):
        d.line([(0, y), (L, y)], fill=(188, 212, 198), width=2)

    # placa de esmalte
    d.rounded_rectangle([28, 16, 372, 78], 6, fill=(31, 95, 91),
                        outline=(247, 242, 226), width=3)
    d.text((46, 24), "ARA 895 — Bioarte", font=SANS_B(24), fill=(247, 242, 226))
    d.text((46, 56), "LABORATÓRIO DE PLACAS · 127.0.0.1:8950",
           font=MONO(11), fill=(255, 214, 110))
    # cartaz de biossegurança
    d.rectangle([604, 14, 796, 82], fill=(0, 0, 0, 40))
    d.rectangle([600, 10, 792, 78], fill=(255, 253, 242), outline=(192, 57, 43), width=2)
    d.text((612, 16), "BIOSEGURANÇA", font=SANS_B(13), fill=(192, 57, 43))
    d.text((612, 36), "Só organismos BSL-1.", font=SANS(11.5), fill=(74, 66, 50))
    d.text((612, 53), "Nunca liberar no ambiente.", font=SANS(11.5), fill=(74, 66, 50))

    # incubadora de vidro
    d.rounded_rectangle([28, 94, 520, 404], 14, fill=(230, 240, 233),
                        outline=(127, 163, 147), width=5)
    d.text((46, 106), "INCUBADORA · “JARDIM EM PLACAS”", font=MONO(11.5),
           fill=(76, 114, 104))
    dia = round(dados["dias"] * t)
    d.rounded_rectangle([406, 102, 504, 126], 12, fill=(255, 253, 242),
                        outline=(157, 184, 173), width=2)
    d.text((455, 108), f"dia {dia} · 25 °C", font=MONO(11),
           fill=(39, 78, 74), anchor="ma")
    # luminária + halo
    d.ellipse([60, 128, 488, 300], fill=(255, 214, 110, 45))
    d.rounded_rectangle([48, 132, 500, 146], 7, fill=(138, 151, 160))
    d.rounded_rectangle([58, 136, 490, 142], 3, fill=(255, 233, 168))

    placas = dados["placas"]
    centros = [(112, 212), (248, 212), (384, 212), (112, 336), (248, 336)]
    for i, (cx, cy) in enumerate(centros):
        placa_petri(d, cx, cy, 56, placas[i], CORES[i], progresso,
                    selecionada=(i == 0))
    # prateleiras
    for y in (282, 402):
        d.line([(40, y), (508, y)], fill=(168, 195, 182), width=7)
    # frasco de meio na prateleira de baixo
    d.rectangle([396, 306, 420, 326], outline=(157, 184, 173), width=3)
    d.rounded_rectangle([382, 326, 434, 400], 8, outline=(157, 184, 173), width=3,
                        fill=(244, 250, 246))
    d.rectangle([386, 356, 430, 396], fill=(168, 198, 159))
    d.text((408, 384), "meio", font=MONO(10), fill=(76, 114, 104), anchor="ma")

    # prancheta com o caderno de bancada
    d.rounded_rectangle([544, 94, 792, 404], 10, fill=(176, 122, 69))
    for x in range(578, 792, 36):
        d.line([(x, 98), (x, 400)], fill=(165, 113, 63), width=2)
    d.rounded_rectangle([612, 84, 724, 112], 8, fill=(138, 151, 160))
    d.rectangle([558, 108, 778, 392], fill=(255, 253, 242))
    for y in range(136, 392, 28):
        d.line([(558, y), (778, y)], fill=(217, 228, 236))
    sel = placas[0]
    d.text((574, 116), f"{sel['id']} · {sel['rotulo']}", font=SANS_B(16),
           fill=(39, 78, 74))
    controles = [
        ("Luz por dia", f"{dados['luz_horas']} h", dados["luz_horas"] / 24),
        ("Luminária", f"{dados['lux']} lux", dados["lux"] / 12000),
        ("Nutrientes", f"{dados['nutrientes']}%", dados["nutrientes"] / 100),
        ("Temperatura", f"{dados['temperatura']} °C", (dados["temperatura"] - 5) / 35),
        ("Dias de cultivo", f"{dados['dias']} dias", dados["dias"] / 30),
    ]
    y = 140
    for rotulo, valor, fracao in controles:
        d.text((574, y), rotulo, font=SANS_B(12.5), fill=(39, 78, 74))
        d.text((762, y), valor, font=MONO(11.5), fill=(31, 95, 91), anchor="ra")
        d.rounded_rectangle([574, y + 19, 762, y + 25], 3, fill=(233, 226, 207))
        kx = 574 + fracao * 188
        d.ellipse([kx - 7, y + 15, kx + 7, y + 29], fill=(31, 95, 91),
                  outline=(255, 253, 242), width=2)
        y += 35
    cobertura_sel = sel["cobertura"] * progresso
    d.text((574, y + 2), f"{cobertura_sel:.1f}%".replace(".", ","),
           font=SANS_B(30), fill=(31, 95, 91))
    d.text((690, y + 6), "de cobertura", font=SANS(12.5), fill=(74, 66, 50))
    d.text((690, y + 23), f"fase {sel['fase']}", font=SANS(12.5), fill=(74, 66, 50))
    biomassa = round(sel["biomassa"] * progresso)
    d.text((574, y + 40),
           f"biomassa {biomassa} mg · risco {sel['risco']}%",
           font=MONO(11), fill=(76, 114, 104))
    # carimbo de ética
    d.rounded_rectangle([574, y + 58, 762, y + 79], 4, outline=(63, 157, 78), width=2)
    d.text((668, y + 63), "ÉTICA OK · BSL-1 · DESCARTE OK",
           font=MONO_B(9.5), fill=(46, 125, 59), anchor="ma")

    # bancada de madeira
    d.rectangle([0, 404, L, A], fill=(156, 106, 56))
    for x in range(0, L, 123):
        d.line([(x, 404), (x, A)], fill=(143, 97, 50), width=3)
    d.line([(0, 404), (L, 404)], fill=(192, 141, 82), width=4)
    d.text((28, 424), "arte viva simulada — só BSL-1, nada de liberação ambiental",
           font=MONO(11.5), fill=(247, 242, 226))
    d.text((792, 424), f"biomassa total {dados['biomassa_total']} mg",
           font=MONO(11.5), fill=(247, 242, 226), anchor="ra")
    return img


def main():
    dados = ler_demo()
    cena(dados, 1.0).save(RAIZ / "assets" / "print.png")
    quadros = [cena(dados, i / 11) for i in range(12)]
    quadros[0].save(RAIZ / "assets" / "demo.gif", save_all=True,
                    append_images=quadros[1:], duration=170, loop=0)
    print("assets/print.png e assets/demo.gif gerados (820x460, colônias crescendo em 12 quadros)")


if __name__ == "__main__":
    main()
