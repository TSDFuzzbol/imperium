"""Separa o brasão da pintura dos cômodos.
Lê as salas originais em tools/arte/salas-fonte/, acha os estandartes azuis que têm um emblema dourado,
apaga o emblema (vira azul do pano) e grava a sala em assets/salas/. As caixas vão para src/data/estandartes.json,
e o jogo desenha por cima o brasão que o jogador escolheu.
Uso: python3 -I tools/arte/estandartes.py [--ver PASTA]  (--ver grava imagens com as caixas marcadas)."""
import json, sys, numpy as np
from collections import deque
from PIL import Image, ImageDraw
# Estandartes que a busca automática não pega (pequenos ou misturados com a cena): x, y, w, h.
MANUAIS = {'trono': [{'x': 96, 'y': 219, 'w': 11, 'h': 31}], 'quarto': [{'x': 123, 'y': 71, 'w': 10, 'h': 21}]}
# Panos vinho com o emblema antigo: só apagamos, sem brasão por cima.
SO_APAGAR = {'tesouraria': [{'x': 148, 'y': 117, 'w': 15, 'h': 22, 'pano': (84, 28, 32)}]}
SALAS = ['trono', 'gabinete', 'guerra', 'tesouraria', 'biblioteca', 'quarto']
AZUIS = {(13, 23, 41), (16, 25, 43), (17, 28, 51)}
OUROS = {(201, 150, 87), (179, 93, 39), (158, 96, 41), (139, 83, 43), (147, 108, 76)}

def caixas(a):
    H, W, _ = a.shape
    m = np.zeros((H, W), bool)
    for c in AZUIS: m |= np.all(a == c, axis=2)
    vis = np.zeros_like(m); out = []
    for y in range(H):
        for x in range(W):
            if not m[y, x] or vis[y, x]: continue
            q = deque([(y, x)]); vis[y, x] = True; pts = []; borda = False
            while q:
                cy, cx = q.popleft(); pts.append((cy, cx))
                if cy in (0, H - 1) or cx in (0, W - 1): borda = True
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < H and 0 <= nx < W and m[ny, nx] and not vis[ny, nx]:
                        vis[ny, nx] = True; q.append((ny, nx))
            if borda or len(pts) < 25: continue
            ys = [p[0] for p in pts]; xs = [p[1] for p in pts]
            x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
            w, h = x1 - x0 + 1, y1 - y0 + 1
            if w < 5 or h < 7 or w > 40: continue
            sub = a[y0 + 1:y1, x0 + 1:x1]
            ouro = sum(np.all(sub == c, axis=2).sum() for c in OUROS)
            if ouro < 6 or len(pts) < 60: continue
            out.append({'x': int(x0), 'y': int(y0), 'w': int(w), 'h': int(h)})
    return out

def apagar(a, c):
    """Troca o dourado de dentro do estandarte pelo azul do pano (deixa 1 px de borda)."""
    x0, y0, w, h = c['x'], c['y'], c['w'], c['h']
    pano = np.array(c.get('pano', (17, 28, 51)), np.uint8)
    # tudo o que fica no miolo vira pano liso (some até o contorno escuro do emblema antigo);
    # a borda e a ponta de baixo do estandarte ficam como estão
    a[y0 + 2:y0 + int(h * 0.74), x0 + 2:x0 + w - 2] = pano
    # na ponta de baixo, apaga só o dourado do miolo (restos do emblema), sem tocar no friso diagonal
    cx = x0 + (w - 1) / 2; yb = y0 + int(h * 0.74); alt = max(1, y0 + h - yb)
    for y in range(yb, y0 + h):
        meia = (w / 2 - 2) * (1 - (y - yb) / alt) - 1.5
        for x in range(x0 + 2, x0 + w - 2):
            if abs(x - cx) < meia and tuple(int(v) for v in a[y, x]) not in AZUIS: a[y, x] = pano

def tamanho(c):
    """Escolhe o tamanho do escudo e onde ele fica dentro do estandarte."""
    for nome, (bw, bh) in (('m', (22, 30)), ('p', (14, 20)), ('mini', (7, 10))):
        if bw <= c['w'] and bh <= c['h'] * 0.8: break
    return nome, bw, bh

if __name__ == '__main__':
    res = {}
    ver = sys.argv[sys.argv.index('--ver') + 1] if '--ver' in sys.argv else None
    for s in SALAS:
        im = Image.open(f'tools/arte/salas-fonte/{s}.png').convert('RGB')
        a = np.asarray(im).copy()
        cx = caixas(a) + MANUAIS.get(s, [])
        for c in SO_APAGAR.get(s, []): apagar(a, c)
        lista = []
        for c in cx:
            apagar(a, c)
            nome, bw, bh = tamanho(c)
            lista.append({'x': c['x'] + (c['w'] - bw) // 2, 'y': c['y'] + max(1, (c['h'] - bh) // 4), 'tam': nome})
        res[s] = lista
        out = Image.fromarray(a)
        out.save(f'assets/salas/{s}.png', optimize=True)
        if ver:
            v = out.resize((out.width * 4, out.height * 4), Image.NEAREST); d = ImageDraw.Draw(v)
            for c, l in zip(cx, lista):
                d.rectangle([c['x'] * 4, c['y'] * 4, (c['x'] + c['w']) * 4, (c['y'] + c['h']) * 4], outline=(0, 255, 255))
                d.text((l['x'] * 4 + 2, l['y'] * 4 + 2), l['tam'], fill=(255, 255, 0))
            v.save(f'{ver}/est-{s}.png')
    json.dump(res, open('src/data/estandartes.json', 'w'), indent=1)
    print(json.dumps(res))
