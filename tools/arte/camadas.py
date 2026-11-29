"""Camadas que fazem os cômodos reagirem ao reino. Cada camada é uma imagem 180x320 transparente com só
os pixels que mudam; o jogo a desenha por cima do cômodo quando a condição vale (src/ui/salas.ts).
- tesouraria-vazio-1/2/3: o ouro some dos sacos e da mesa, depois de dois baús, depois do baú grande.
Uso: python3 -I tools/arte/camadas.py"""
import numpy as np
from PIL import Image

def ouro(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    return (lum > 95) & (r > b + 70) & (g > b + 20)

def camada(a, caixas, cor):
    out = np.zeros((a.shape[0], a.shape[1], 4), np.uint8)
    m = ouro(a)
    for x0, y0, x1, y1 in caixas:
        sub = m[y0:y1, x0:x1]
        out[y0:y1, x0:x1][sub] = (*cor, 255)
    return out

def tesouraria():
    a = np.asarray(Image.open('assets/salas/tesouraria.png').convert('RGB'))
    escuro, madeira, saco = (41, 19, 13), (77, 42, 24), (54, 34, 24)
    niveis = [
        [((142, 150, 160, 166), saco), ((114, 198, 130, 213), saco), ((110, 180, 124, 194), madeira)],
        [((60, 128, 80, 144), escuro), ((16, 166, 42, 188), escuro)],
        [((84, 102, 110, 122), escuro)],
    ]
    for i, grupo in enumerate(niveis, 1):
        out = np.zeros((a.shape[0], a.shape[1], 4), np.uint8)
        for caixa, cor in grupo:
            c = camada(a, [caixa], cor); m = c[..., 3] > 0; out[m] = c[m]
        Image.fromarray(out).save(f'assets/salas/tesouraria-vazio-{i}.png', optimize=True)
        print(i, int((out[..., 3] > 0).sum()), 'pixels')

if __name__ == '__main__':
    tesouraria()
