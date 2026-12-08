"""Cenas de fora do palácio (disfarce e viagem), em pixel art isométrica como os cômodos.
As fontes (360x640) vieram do Figma (generate_image, arquivo TrrwlOhFXcfRzazRgEEdyj, nós 10:2 a 10:6, 08/12/2026).
Reduz para 180x320 com filtro Box e remapeia para a paleta comum, sem pontilhado (ART_STYLE.md, seção 00).
O fundo é forçado para o azul-noite das salas, e o emblema genérico da carroça vira pano liso
(o jogo desenha o brasão do soberano por cima, como nos estandartes).
Uso: python3 -I tools/arte/cenas-fora.py"""
import numpy as np
from PIL import Image

PAL = Image.open('assets/salas/paleta.png')
FUNDO = tuple(np.asarray(Image.open('assets/salas/trono.png').convert('RGB'))[2, 2])

def reduzir(nome):
    im = Image.open(f'tools/arte/cenas-fonte/{nome}.png').convert('RGB').resize((180, 320), Image.BOX)
    q = im.quantize(palette=PAL.convert('P'), dither=Image.Dither.NONE).convert('RGB')
    a = np.array(q)
    # fundo: tudo que é azul-noite liso e encosta na borda vira a cor exata do fundo das salas
    src = np.asarray(im).astype(int)
    noite = (src[..., 2] > src[..., 0] + 12) & (src.sum(axis=2) < 150)
    from collections import deque
    vis = np.zeros(noite.shape, bool); dq = deque()
    for x in range(180):
        for y in (0, 319): dq.append((y, x))
    for y in range(320):
        for x in (0, 179): dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        if not (0 <= y < 320 and 0 <= x < 180) or vis[y, x] or not noite[y, x]: continue
        vis[y, x] = True
        dq.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    a[vis] = FUNDO
    return a

def pano(a, caixa, cor):
    x0, y0, x1, y1 = caixa
    a[y0:y1, x0:x1] = cor

for nome in ['taverna', 'quartel', 'cozinhas', 'estrada', 'salao']:
    a = reduzir(nome)
    if nome == 'estrada':  # emblema genérico na lona da carroça: pano liso (o brasão do soberano entra por cima, em x 46, y 122)
        pano(a, (47, 121, 53, 130), (0x25, 0x34, 0x52))
        pano(a, (47, 130, 53, 135), (0x11, 0x1c, 0x33))
    Image.fromarray(a).save(f'assets/cenas/{nome}.png', optimize=True)
    print(nome, 'ok')
