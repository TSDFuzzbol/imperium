"""Tira a fila pintada da sala do trono e a transforma em figuras separadas.

Lê assets/salas/trono.png (já com estandartes lisos), escreve:
- assets/salas/trono.png sem as quatro pessoas da fila (o tapete e o chão são refeitos
  por síntese de textura a partir do próprio tapete e do chão em volta);
- assets/salas/trono-fila-1..4.png: cada pessoa numa camada transparente do tamanho da cena
  (1 = a mais perto do trono).
Rodar de novo é seguro: se as figuras já foram tiradas, usa as camadas salvas.
Uso: python3 tools/arte/antessala.py
"""
import os
import numpy as np
from PIL import Image

SALA = 'assets/salas/trono.png'
# caixas das pessoas (x0, y0, x1, y1), da mais perto do trono para a mais longe; incluem a sombra
FIGURAS = [(75, 147, 94, 188), (60, 157, 77, 200), (47, 167, 63, 208), (28, 176, 49, 218)]


def refazer(img):
    """Síntese de textura pixel a pixel (Efros-Leung): cada pixel escondido recebe o centro do
    trecho 7x7 mais parecido do mesmo piso (tapete com tapete, pedra com pedra)."""
    h, w, _ = img.shape
    mask = np.zeros((h, w), bool)
    for x0, y0, x1, y1 in FIGURAS:
        mask[y0:y1 + 1, x0:x1 + 1] = True
    out = img.astype(float).copy()
    known = ~mask
    R = 3
    yy, xx = np.mgrid[0:h, 0:w]
    faixa = yy - (218 - 0.75 * (xx - 20))  # distância à borda esquerda do tapete, na vertical
    tapete = faixa >= -1
    # de onde copiar: só pixels conhecidos perto da fila, com o trecho inteiro conhecido
    janela = (xx >= 14) & (xx <= 100) & (yy >= 140) & (yy <= 242)
    ok = janela & known
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            ok &= np.roll(np.roll(known, -dy, 0), -dx, 1)
    # o tapete copia só do trecho reto (a ponta, onde ele dobra para o degrau de baixo, fica de fora)
    fontes = {True: np.argwhere(ok & tapete & (xx >= 30)), False: np.argwhere(ok & ~tapete)}
    offs = [(dy, dx) for dy in range(-R, R + 1) for dx in range(-R, R + 1)]
    while (~known).any():
        viz = np.zeros((h, w), int)
        for dy, dx in offs:
            viz += np.roll(np.roll(known, -dy, 0), -dx, 1)
        borda = np.argwhere(~known & (viz > 0))
        borda = sorted(borda.tolist(), key=lambda p: -viz[p[0], p[1]])
        for y, x in borda[: max(1, len(borda) // 3)]:
            src = fontes[bool(tapete[y, x])]
            ssd = np.zeros(len(src))
            n = 0
            for dy, dx in offs:
                ty, tx = y + dy, x + dx
                if 0 <= ty < h and 0 <= tx < w and known[ty, tx]:
                    ssd += ((out[src[:, 0] + dy, src[:, 1] + dx] - out[ty, tx]) ** 2).sum(1)
                    n += 1
            sy, sx = src[int(np.argmin(ssd))]
            out[y, x] = out[sy, sx]
            known[y, x] = True
    return out.astype(np.uint8), mask


def main():
    camadas = [f'assets/salas/trono-fila-{i}.png' for i in range(1, 5)]
    img = np.array(Image.open(SALA).convert('RGB'))
    if all(os.path.exists(c) for c in camadas):
        orig = img.copy()  # já foi feito: recompõe o original com as camadas para refazer igual
        for c in camadas:
            a = np.array(Image.open(c).convert('RGBA'))
            sel = a[..., 3] > 0
            orig[sel] = a[..., :3][sel]
        img = orig
    limpo, _ = refazer(img)
    diff = np.abs(img.astype(int) - limpo.astype(int)).sum(axis=2) > 36
    for i, (x0, y0, x1, y1) in enumerate(FIGURAS):
        a = np.zeros(img.shape[:2] + (4,), np.uint8)
        sel = np.zeros(img.shape[:2], bool)
        sel[y0:y1 + 1, x0:x1 + 1] = True
        sel &= diff
        a[sel, :3] = img[sel]
        a[sel, 3] = 255
        Image.fromarray(a, 'RGBA').save(camadas[i], optimize=True)
    Image.fromarray(limpo).save(SALA, optimize=True)


if __name__ == '__main__':
    main()
