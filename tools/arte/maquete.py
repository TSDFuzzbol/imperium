"""Maquete do castelo de Valtheris em voxels isométricos (13/12/2026, PROPOSTA).
Pedido do Tales: "construir um castelo mais crível, tipo uma maquete", inteiro na tela, sem arrastar.
Cada bloco é um cubinho de 4x2 px no topo e 2 px de altura; a luz vem de cima e da esquerda.
Uso: python3 tools/arte/maquete.py
Gera assets/castelo/maquete.png, assets/castelo/brilho-<sala>.png e src/ui/castelo-mapa.ts (portas, rótulos, mapa de toque)."""
import json
from PIL import Image

N = 60          # lado do tabuleiro em blocos
G = 3           # altura do chão (o tabuleiro de madeira fica embaixo)
vox = {}        # (x, y, z) -> (material, sala)


def h(*a):  # hash determinístico pequeno, para variar a cor de cada pedra
    v = 2166136261
    for n in a:
        v = ((v ^ (n & 0xffff)) * 16777619) & 0xffffffff
    return v


def put(x, y, z, m, sala=None):
    vox[(x, y, z)] = (m, sala)


def box(x0, y0, z0, x1, y1, z1, m, sala=None):
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            for z in range(z0, z1 + 1):
                put(x, y, z, m, sala)


def ameias(x0, y0, x1, y1, z, m='pedra', sala=None):
    """Ameias na borda de um retângulo, uma sim, uma não."""
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            borda = x in (x0, x1) or y in (y0, y1)
            if borda and (x + y) % 2 == 0:
                put(x, y, z, m, sala)


def telhado_piramide(x0, y0, x1, y1, z, m, sala):
    k = 0
    while x0 + k <= x1 - k and y0 + k <= y1 - k:
        box(x0 + k, y0 + k, z + k, x1 - k, y1 - k, z + k, m, sala)
        k += 1
    return z + k


def telhado_duas_aguas(x0, y0, x1, y1, z, m, sala):
    """Cumeeira no sentido de x: o telhado sobe pelos lados de y."""
    k = 0
    while y0 + k <= y1 - k:
        box(x0, y0 + k, z + k, x1, y1 - k, z + k, m, sala)
        # oitão: a parede de pedra fecha as pontas do telhado
        for y in range(y0 + k + 1, y1 - k):
            put(x0, y, z + k, 'pedra', sala)
            put(x1, y, z + k, 'pedra', sala)
        k += 1


def janelas(x0, y0, x1, y1, zs, sala, passo=3):
    """Janelas acesas nas quatro faces (2 blocos de altura)."""
    for z in zs:
        for x in range(x0 + 1, x1, passo):
            for zz in (z, z + 1):
                put(x, y1, zz, 'janela', sala)
                put(x, y0, zz, 'janela', sala)
        for y in range(y0 + 1, y1, passo):
            for zz in (z, z + 1):
                put(x1, y, zz, 'janela', sala)
                put(x0, y, zz, 'janela', sala)


def bandeira(x, y, z, sala):
    for k in range(4):
        put(x, y, z + k, 'mastro', sala)
    put(x + 1, y, z + 3, 'flamula', sala)
    put(x + 2, y, z + 3, 'flamula', sala)
    put(x + 1, y, z + 2, 'flamula_ouro', sala)


def arvore(x, y, alt=3, r=2):
    for z in range(G, G + alt):
        put(x, y, z, 'tronco')
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            for dz in range(-r, r + 1):
                if dx * dx + dy * dy + dz * dz <= r * r + 1:
                    put(x + dx, y + dy, G + alt + r + dz, 'folha')


def torre(x0, y0, lado, alt, sala, telhado='ardosia'):
    x1, y1 = x0 + lado - 1, y0 + lado - 1
    box(x0, y0, G, x1, y1, G + alt - 1, 'pedra', sala)
    # cornija: a parte de cima sai um bloco para fora, como nas torres de verdade
    box(x0 - 1, y0 - 1, G + alt, x1 + 1, y1 + 1, G + alt, 'pedra', sala)
    ameias(x0 - 1, y0 - 1, x1 + 1, y1 + 1, G + alt + 1, 'pedra', sala)
    topo = telhado_piramide(x0, y0, x1, y1, G + alt + 1, telhado, sala)
    janelas(x0, y0, x1, y1, range(G + 4, G + alt - 3, 5), sala)
    return topo


# ---------- tabuleiro, grama e fosso ----------
box(0, 0, -1, N - 1, N - 1, G - 2, 'madeira')
for x in range(N):
    put(x, N - 1, -1, 'friso'); put(N - 1, x, -1, 'friso')
for x in range(N):
    for y in range(N):
        put(x, y, G - 1, 'grama')
for x in range(2, N - 2):
    for y in range(2, N - 2):
        dentro = 6 <= x <= N - 7 and 6 <= y <= N - 7
        if not dentro and (x <= 4 or y <= 4 or x >= N - 5 or y >= N - 5) and min(x, y) >= 2:
            put(x, y, G - 1, 'agua')
# pátio de pedra
for x in range(8, N - 8):
    for y in range(8, N - 8):
        put(x, y, G - 1, 'calcada')

# ---------- muralha ----------
A, B = 6, N - 7            # canto de dentro da muralha
ALT = 9
FR = 5  # as muralhas da frente são mais baixas, para a maquete mostrar o pátio
for (x0, y0, x1, y1, a) in [(A, A, B, A + 1, ALT), (A, B - 1, B, B, FR), (A, A, A + 1, B, ALT), (B - 1, A, B, B, FR)]:
    box(x0, y0, G, x1, y1, G + a - 1, 'pedra', 'muro')
for x in range(A, B + 1):
    for y in range(A, B + 1):
        if (x + y) % 2 == 0 and (x in (A, B) or y in (A, B)):
            put(x, y, G + (FR if (x == B or y == B) else ALT), 'pedra', 'muro')

# ---------- portão (na frente, muralha de y = B) ----------
gx = 30
for tx in (gx - 5, gx + 3):  # duas torrinhas de cada lado do portão
    box(tx, B - 2, G, tx + 2, B + 2, G + 9, 'pedra', 'muro')
    ameias(tx - 1, B - 3, tx + 3, B + 3, G + 11, 'pedra', 'muro')
    box(tx - 1, B - 3, G + 10, tx + 3, B + 3, G + 10, 'pedra', 'muro')
box(gx - 2, B - 2, G + 5, gx + 2, B + 2, G + 7, 'pedra', 'muro')
ameias(gx - 2, B - 2, gx + 2, B + 2, G + 8, 'pedra', 'muro')
box(gx - 2, B - 2, G, gx + 2, B + 2, G + 4, 'ar')         # a passagem
box(gx - 1, B + 2, G, gx + 1, B + 2, G + 4, 'portao')      # o portão de madeira, na face de fora

box(gx - 1, B + 3, G - 1, gx + 1, N - 2, G - 1, 'ponte')   # ponte sobre o fosso
# torre do canto da frente
box(B - 3, B - 3, G, B + 1, B + 1, G + 8, 'pedra', 'muro')
box(B - 4, B - 4, G + 9, B + 2, B + 2, G + 9, 'pedra', 'muro')
ameias(B - 4, B - 4, B + 2, B + 2, G + 10, 'pedra', 'muro')
for z in (G + 4,):
    put(B + 1, B - 1, z, 'janela', 'muro'); put(B + 1, B - 1, z + 1, 'janela', 'muro')
    put(B - 1, B + 1, z, 'janela', 'muro'); put(B - 1, B + 1, z + 1, 'janela', 'muro')

# ---------- salas ----------
salas = {}

# Quarto: a torre de menagem, a mais alta, no fundo
salas['quarto'] = (8, 8, 9)
topo_quarto = torre(8, 8, 9, 26, 'quarto')
bandeira(12, 12, topo_quarto, 'quarto')
box(13, 16, G, 14, 16, G + 3, 'porta', 'quarto')

# Sala do trono: o salão grande, de telhado de duas águas, ao lado da torre
box(18, 9, G, 38, 18, G + 11, 'pedra', 'trono')
telhado_duas_aguas(18, 9, 38, 18, G + 12, 'telha', 'trono')
for x in range(20, 37, 3):  # janelões altos
    for z in range(G + 4, G + 9):
        put(x, 18, z, 'janela', 'trono')
        put(x, 9, z, 'janela', 'trono')
box(27, 18, G, 29, 18, G + 4, 'porta', 'trono')
for z in range(G + 6, G + 10):  # estandartes azuis na fachada
    put(24, 19, z, 'estandarte', 'trono')
    put(33, 19, z, 'estandarte', 'trono')

# Sala de guerra: torre do canto direito
salas['guerra'] = (42, 8, 8)
topo_guerra = torre(42, 8, 8, 18, 'guerra')
bandeira(45, 11, topo_guerra, 'guerra')
box(45, 15, G, 46, 15, G + 3, 'porta', 'guerra')

# Biblioteca: torre do canto esquerdo
salas['biblioteca'] = (8, 42, 8)
topo_bib = torre(8, 42, 8, 17, 'biblioteca')
box(15, 44, G, 15, 45, G + 3, 'porta', 'biblioteca')

# Gabinete: ala da esquerda, encostada na muralha
box(8, 20, G, 16, 37, G + 9, 'pedra', 'gabinete')
telhado_duas_aguas(8, 20, 16, 37, G + 10, 'ardosia', 'gabinete') if False else None
# telhado com a cumeeira no sentido de y
k = 0
while 8 + k <= 16 - k:
    box(8 + k, 20, G + 10 + k, 16 - k, 37, G + 10 + k, 'ardosia', 'gabinete')
    for x in range(8 + k + 1, 16 - k):
        put(x, 20, G + 10 + k, 'pedra', 'gabinete')
        put(x, 37, G + 10 + k, 'pedra', 'gabinete')
    k += 1
janelas(8, 20, 16, 37, [G + 4], 'gabinete', 4)
box(16, 27, G, 16, 29, G + 3, 'porta', 'gabinete')
for y in (23, 33):
    for z in range(G + 2, G + 8):
        put(17, y, z, 'janela', 'gabinete') if z in (G + 4, G + 5) else None

# Tesouraria: casa forte, baixa e grossa, na direita
box(42, 24, G, 51, 35, G + 7, 'pedra_escura', 'tesouraria')
telhado_piramide(42, 24, 51, 35, G + 8, 'chumbo', 'tesouraria')
box(45, 35, G, 47, 35, G + 3, 'ferro', 'tesouraria')
for x in (43, 50):
    put(x, 35, G + 5, 'grade', 'tesouraria')

# Cozinha: casa de madeira e pedra, perto do portão, com chaminé
box(18, 40, G, 26, 50, G + 6, 'reboco', 'cozinha')
k = 0
while 40 + k <= 50 - k:
    box(18, 40 + k, G + 7 + k, 26, 50 - k, G + 7 + k, 'palha', 'cozinha')
    k += 1
box(19, 44, G + 7, 20, 45, G + 14, 'pedra', 'cozinha')   # chaminé
box(26, 44, G, 26, 46, G + 3, 'porta', 'cozinha')
for y in (41, 48):
    put(26, y, G + 3, 'janela', 'cozinha'); put(26, y, G + 4, 'janela', 'cozinha')

# ---------- pátio: poço, árvore, carroça ----------
for x in range(31, 35):
    for y in range(28, 32):
        if x in (31, 34) or y in (28, 31):
            put(x, y, G, 'pedra'); put(x, y, G + 1, 'pedra')
        else:
            put(x, y, G, 'agua')
box(31, 28, G + 4, 34, 31, G + 4, 'telha')
put(31, 28, G + 2, 'tronco'); put(31, 28, G + 3, 'tronco'); put(34, 31, G + 2, 'tronco'); put(34, 31, G + 3, 'tronco')
arvore(37, 21, 2, 2)
arvore(38, 40, 2, 2)
# lá fora: árvores na grama do tabuleiro
for (x, y) in [(2, 30), (57, 14), (57, 44), (16, 57), (44, 57), (1, 50)]:
    if 0 < x < N - 1 and 0 < y < N - 1:
        arvore(x, y, 2, 1)

# ---------- cores ----------
COR = {
    'friso': ((150, 110, 60), (178, 132, 70), (140, 100, 54)),
    'madeira': ((120, 82, 50), (92, 62, 38), (70, 46, 28)),
    'grama': ((86, 118, 62), (66, 92, 48), (52, 74, 38)),
    'agua': ((54, 92, 140), (42, 74, 116), (34, 60, 96)),
    'calcada': ((128, 120, 108), (104, 96, 86), (84, 78, 70)),
    'pedra': ((176, 166, 148), (140, 130, 114), (104, 96, 84)),
    'pedra_escura': ((134, 126, 116), (106, 98, 90), (80, 74, 68)),
    'ardosia': ((72, 88, 128), (54, 66, 98), (40, 50, 76)),
    'telha': ((168, 80, 56), (132, 60, 42), (100, 44, 32)),
    'chumbo': ((106, 110, 120), (82, 86, 96), (64, 66, 76)),
    'palha': ((196, 160, 90), (160, 126, 66), (126, 98, 50)),
    'reboco': ((212, 196, 166), (176, 160, 132), (140, 126, 104)),
    'janela': ((250, 210, 110), (246, 196, 90), (226, 170, 70)),
    'porta': ((96, 60, 34), (78, 48, 26), (60, 36, 20)),
    'portao': ((112, 72, 40), (90, 56, 30), (70, 42, 22)),
    'ponte': ((140, 100, 62), (110, 78, 46), (86, 60, 36)),
    'ferro': ((70, 72, 80), (54, 56, 64), (40, 42, 48)),
    'grade': ((40, 40, 46), (30, 30, 36), (22, 22, 26)),
    'estandarte': ((46, 62, 130), (36, 50, 110), (28, 38, 88)),
    'mastro': ((90, 70, 50), (70, 54, 38), (54, 40, 28)),
    'flamula': ((52, 72, 150), (40, 58, 126), (32, 46, 100)),
    'flamula_ouro': ((236, 190, 80), (210, 164, 60), (180, 138, 46)),
    'tronco': ((104, 72, 46), (82, 56, 36), (64, 42, 26)),
    'folha': ((72, 120, 60), (56, 96, 46), (42, 74, 36)),
}
LISO = {'janela', 'agua', 'estandarte', 'flamula', 'flamula_ouro'}


def cor(m, face, x, y, z):
    c = COR[m][face]
    if m in LISO:
        if m == 'agua' and h(x, y, 7) % 9 == 0:
            return (120, 160, 200)
        return c
    j = (h(x, y, z) % 13) - 6
    if m in ('pedra', 'pedra_escura') and face > 0 and (z + (x + y) // 2 * 0) % 2 == 0 and (x + y + z) % 4 == 0:
        j -= 10  # junta de pedra
    return tuple(max(0, min(255, v + j)) for v in c)


# ---------- desenho ----------
ZMAX = max(z for (_, _, z) in vox)
W = (N + N) * 2 + 2
OX = N * 2 - 1
OY = ZMAX * 2 + 4
H = OY + (N + N) + 6
img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
dono = [[None] * W for _ in range(H)]
px = img.load()


def pinta(x, y, c, sala):
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = c + (255,)
        dono[y][x] = sala


ordem = sorted((k for k, v in vox.items() if v[0] != 'ar'), key=lambda k: (k[0] + k[1], k[2], k[0]))
for (x, y, z) in ordem:
    m, sala = vox[(x, y, z)]
    sx = OX + (x - y) * 2
    sy = OY + (x + y) - z * 2
    # só desenha as faces que ninguém cobre
    if (x, y, z + 1) not in vox or vox[(x, y, z + 1)][0] == 'ar':
        c = cor(m, 0, x, y, z)
        pinta(sx + 1, sy, c, sala); pinta(sx + 2, sy, c, sala)
        for i in range(4):
            pinta(sx + i, sy + 1, c, sala)
    cy = cor(m, 1, x, y, z)
    cx = cor(m, 2, x, y, z)
    for r in (2, 3):
        pinta(sx, sy + r, cy, sala); pinta(sx + 1, sy + r, cy, sala)
        pinta(sx + 2, sy + r, cx, sala); pinta(sx + 3, sy + r, cx, sala)

# contorno escuro em volta da maquete inteira (pixel art lê melhor assim)
alfa = [[px[x, y][3] > 0 for x in range(W)] for y in range(H)]
for y in range(H):
    for x in range(W):
        if not alfa[y][x] and any(0 <= x + dx < W and 0 <= y + dy < H and alfa[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            px[x, y] = (20, 14, 10, 255)
bb = img.getbbox()
img = img.crop(bb)
W, H = img.size
dono = [row[bb[0]:bb[2]] for row in dono[bb[1]:bb[3]]]


def tela(x, y, z):
    """Ponto da tela (já recortada) do centro do topo do bloco."""
    return (OX + (x - y) * 2 + 2 - bb[0], OY + (x + y) - z * 2 + 1 - bb[1])


SALAS = ['trono', 'gabinete', 'guerra', 'tesouraria', 'biblioteca', 'quarto', 'cozinha']
# porta de cada sala: o bloco do chão logo em frente, no pátio
PORTA = {'trono': (28, 20), 'gabinete': (18, 28), 'guerra': (45, 17), 'tesouraria': (46, 37),
         'biblioteca': (17, 45), 'quarto': (14, 18), 'cozinha': (28, 45)}
PATIO = [(28, 26), (33, 25), (25, 36), (36, 35), (30, 40)]
img.save('assets/castelo/maquete.png', optimize=True)

meta = {'w': W, 'h': H, 'portas': {}, 'rotulos': {}, 'patio': [tela(x, y, G) for x, y in PATIO], 'fumo': tela(19, 44, G + 15)}
for s_ in SALAS:
    meta['portas'][s_] = tela(*PORTA[s_], G)
    pts = [(x, y) for y in range(H) for x in range(W) if dono[y][x] == s_]
    xs = sorted(p[0] for p in pts)
    top = min(p[1] for p in pts)
    meta['rotulos'][s_] = (xs[len(xs) // 2], top)
    ys = [p[1] for p in pts]
    meta['caixas'] = meta.get('caixas', {}); meta['caixas'][s_] = (min(xs), top, max(xs), max(ys))
    # brilho da sala escolhida: contorno dourado em volta dos pixels dela
    br = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    q = br.load()
    st = set(pts)
    for (x, y) in pts:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in st and 0 <= x + dx < W and 0 <= y + dy < H:
                q[x + dx, y + dy] = (255, 214, 110, 255)
        q[x, y] = (255, 214, 110, 70) if q[x, y][3] == 0 else q[x, y]
    br.save(f'assets/castelo/brilho-{s_}.png', optimize=True)
# mapa de toque: cada 2x2 pixels guarda a sala que está por cima (0 = nada), em linhas codificadas por trechos
COD = {None: '0', 'muro': '0'}
COD.update({s_: str(i + 1) for i, s_ in enumerate(SALAS)})
linhas = []
for y in range(0, H, 2):
    lin, ant, n = [], None, 0
    for x in range(0, W, 2):
        c = COD.get(dono[y][x], '0')
        if c == ant:
            n += 1
        else:
            if ant is not None:
                lin.append(f'{ant}{n}')
            ant, n = c, 1
    lin.append(f'{ant}{n}')
    linhas.append('.'.join(lin))
with open('src/ui/castelo-mapa.ts', 'w') as f:
    f.write('// Gerado por tools/arte/maquete.py: não edite à mão.\n')
    f.write(f'export const MAQUETE = {json.dumps(meta)} as const;\n')
    f.write(f'export const SALAS_DO_MAPA = {json.dumps(SALAS)} as const;\n')
    f.write('/** Mapa de toque: uma linha a cada 2 px, trechos "<sala><quantos>" separados por ponto (sala 0 = nenhuma). */\n')
    f.write(f'export const TOQUE = {json.dumps("|".join(linhas))};\n')
print(W, H, json.dumps(meta))
