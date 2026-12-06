"""Efeitos novos do casamento (sintetizados, sem direitos de terceiros)."""
import numpy as np
from make_sfx import save, t, lowpass, SR

rng = np.random.default_rng(55)
# órgão: acorde de igreja (dó maior com oitavas), ataque suave
tt = t(3.2)
y = np.zeros(len(tt))
for f in [130.8, 196.0, 261.6, 329.6, 392.0, 523.3]:
    y += sum((0.55 ** h) * np.sin(2 * np.pi * f * (h + 1) * tt) for h in range(5))
save("orgao", y * np.minimum(1, tt / 0.25) * np.minimum(1, (3.2 - tt) / 0.8))
# sino: badaladas (parciais inarmônicas)
out = np.zeros(int(SR * 3.0))
for k in range(2):
    tt = t(2.2)
    b = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, a, d in [(220, 1, 1.2), (440, 0.6, 1.6), (523, 0.5, 2.0), (659, 0.4, 2.4), (880, 0.3, 3.0)])
    s = int(k * 0.9 * SR)
    out[s:s + len(b)] += b[: len(out) - s]
save("sino", out)
# pipoca: estalinhos aleatórios
x = np.zeros(int(SR * 3.5))
for k in range(120):
    s = int(rng.uniform(0, 3.4) * SR)
    L = int(0.02 * SR)
    seg = rng.standard_normal(L) * np.exp(-np.arange(L) / (0.003 * SR))
    x[s:s + L] += seg[: len(x) - s] * rng.uniform(0.3, 1)
save("pipoca", x - lowpass(x, 0.2))
# canhão: estrondo grave + chiado
tt = t(1.8)
n = rng.standard_normal(len(tt))
boom = np.sin(2 * np.pi * (60 - 25 * tt) * tt) * np.exp(-tt * 3) * 2 + lowpass(n, 0.05) * np.exp(-tt * 2.5) * 3
save("canhao", boom)
print("ok")
