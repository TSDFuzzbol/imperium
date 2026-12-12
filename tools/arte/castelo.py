"""Recorta os cômodos isométricos sem o fundo azul, para montar a maquete do castelo (12/12/2026).
Uso: python3 tools/arte/castelo.py  (gera assets/castelo/*.png e imprime o tamanho de cada um)"""
from collections import deque
from PIL import Image

FONTES = {n: f'assets/salas/{n}.png' for n in ['trono', 'gabinete', 'guerra', 'tesouraria', 'biblioteca', 'quarto']}
FONTES['cozinha'] = 'assets/cenas/cozinhas.png'

for nome, src in FONTES.items():
    im = Image.open(src).convert('RGBA')
    px = im.load(); W, H = im.size; fundo = px[0, 0]
    perto = lambda c: sum(abs(c[i] - fundo[i]) for i in range(3)) < 30
    visto, fila = set(), deque([(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)])
    while fila:  # tira só o fundo ligado às bordas, nunca um azul de dentro do cômodo
        x, y = fila.popleft()
        if (x, y) in visto or not (0 <= x < W and 0 <= y < H):
            continue
        visto.add((x, y))
        if not perto(px[x, y]):
            continue
        px[x, y] = (0, 0, 0, 0)
        fila.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    im = im.crop(im.getbbox())
    im.save(f'assets/castelo/{nome}.png', optimize=True)
    print(nome, im.size)
