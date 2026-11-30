"""Efeitos novos do vídeo do churrasco (sintetizados, sem direitos de terceiros)."""
import numpy as np
from make_sfx import save, t, lowpass, SR

rng = np.random.default_rng(33)
# fogo: rugido de labareda (ruído grave modulado)
tt = t(1.6)
n = rng.standard_normal(len(tt))
roar = lowpass(n, 0.04) * 3 + (n - lowpass(n, 0.3)) * 0.25
save("fogo", roar * (1 + 0.4 * np.sin(2 * np.pi * 9 * tt) * rng.uniform(0.5, 1)) * np.minimum(1, tt / 0.08) * np.minimum(1, (1.6 - tt) / 0.5))
# passinhos: tec-tec-tec metálico de perninhas
x = np.zeros(int(SR * 1.6))
for k in range(14):
    s = int(k * 0.11 * SR)
    L = int(0.05 * SR)
    seg = np.sin(2 * np.pi * rng.uniform(1800, 2600) * np.arange(L) / SR) * np.exp(-np.arange(L) / (0.008 * SR))
    x[s:s + L] += seg
save("passinhos", x)
# buzina: duas notas de buzina de carro (fon-fon)
def horn(sec):
    tt = t(sec)
    y = sum(np.sign(np.sin(2 * np.pi * f * tt)) * a for f, a in [(415, 1), (520, 0.8)])
    return lowpass(y, 0.25) * np.minimum(1, tt / 0.02) * np.minimum(1, (sec - tt) / 0.03)
save("buzina", np.concatenate([horn(0.18), np.zeros(int(0.08 * SR)), horn(0.32)]))
# espaco: zumbido espacial com brilho
tt = t(3.0)
y = np.sin(2 * np.pi * 110 * tt + 2 * np.sin(2 * np.pi * 0.5 * tt)) * 0.6 + np.sin(2 * np.pi * 1760 * tt) * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * tt))
save("espaco", y * np.minimum(1, tt / 0.4) * np.minimum(1, (3.0 - tt) / 0.6))
# cavaquinho: batida de samba (acordes dedilhados rápidos)
def pluck(f, sec):
    tt = t(sec)
    return sum((0.6 ** h) * np.sin(2 * np.pi * f * (h + 1) * tt) for h in range(6)) * np.exp(-tt * 9)
chords = [[587, 740, 880, 1175], [523, 659, 784, 1047], [494, 622, 740, 988], [523, 659, 784, 1047]]
out = np.zeros(int(SR * 3.6))
pat = [0, 0.19, 0.38, 0.5, 0.69, 0.88]
for b in range(4):
    for p in pat:
        s = int((b * 0.8 + p) * SR)
        chord = sum(pluck(f, 0.3) for f in chords[b])
        e = min(len(out), s + len(chord))
        out[s:e] += chord[: e - s] * (1 if p in (0, 0.5) else 0.6)
save("cavaquinho", out)
print("ok")
