"""Efeitos novos do vídeo da academia (sintetizados, sem direitos de terceiros). Escreve public/sfx/*.wav"""
import numpy as np
from make_sfx import save, t, lowpass, SR

rng = np.random.default_rng(21)


def tone(freq, sec, harm=(1, 0.5, 0.3), decay=3.0, attack=0.01):
    tt = t(sec)
    y = sum(a * np.sin(2 * np.pi * freq * (i + 1) * tt) for i, a in enumerate(harm))
    return y * np.minimum(1, tt / attack) * np.exp(-tt * decay)


def brass(freq, sec):
    tt = t(sec)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * tt)
    ph = 2 * np.pi * np.cumsum(freq * vib) / SR
    y = sum((0.75 ** h) * np.sin((h + 1) * ph) for h in range(8))
    env = np.minimum(1, tt / 0.04) * np.minimum(1, (sec - tt) / 0.08)
    return y * env


# trombeta: fanfarra curta (sol-dó-mi-sol)
parts = [brass(392, 0.16), brass(523, 0.16), brass(659, 0.16), brass(784, 0.7)]
save("trombeta", np.concatenate(parts))
# tlec: passo de armadura (metal)
tt = t(0.35)
y = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, d in [(1870, 18), (2950, 25), (4100, 30), (620, 12)])
save("tlec", y + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 60))
# apito: trinado agudo
tt = t(0.55)
f = 2900 + 120 * np.sign(np.sin(2 * np.pi * 28 * tt))
save("apito", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.02) * np.minimum(1, (0.55 - tt) / 0.05) + 0.08 * rng.standard_normal(len(tt)))
# elevador: rangido grave descendo + estrondo
tt = t(2.4)
f = 90 - 35 * tt / 2.4
rum = lowpass(rng.standard_normal(len(tt)), 0.02) * 3
save("elevador", (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + rum) * np.minimum(1, tt / 0.1) * np.minimum(1, (2.4 - tt) / 0.4))
# bipe: três bipes subindo
save("bipe", np.concatenate([tone(f, 0.12, (1,), 4) for f in (1200, 1500, 1900)] + [np.zeros(400)]))
# vidro: estilhaços
tt = t(0.9)
x = np.zeros(len(tt))
for k in range(26):
    s = int(rng.uniform(0, 0.55) * SR)
    L = int(0.12 * SR)
    ft = rng.uniform(2500, 7000)
    seg = np.sin(2 * np.pi * ft * np.arange(L) / SR) * np.exp(-np.arange(L) / (0.02 * SR))
    x[s:s + L] += seg[: len(x) - s] * rng.uniform(0.3, 1)
n = rng.standard_normal(len(tt))
save("vidro", x + (n - lowpass(n, 0.4)) * np.exp(-tt * 9) * 1.5)
# suspiro: ruído filtrado que sobe e desce (expiração longa)
tt = t(1.6)
n = rng.standard_normal(len(tt))
env = np.sin(np.pi * tt / 1.6) ** 1.5
save("suspiro", lowpass(n, 0.05) * env * (1 + 0.3 * np.sin(2 * np.pi * 3 * tt)))
# coral: acorde "aaah" de vozes (formantes simples) — dó maior com vibrato
tt = t(3.2)
y = np.zeros(len(tt))
for i, f0 in enumerate([130.8, 164.8, 196.0, 261.6, 329.6, 392.0, 523.3]):
    vib = 1 + 0.008 * np.sin(2 * np.pi * (5 + i * 0.3) * tt + i)
    ph = 2 * np.pi * np.cumsum(f0 * vib) / SR
    voice = sum((1 / (h + 1)) * np.sin((h + 1) * ph) * (1.6 if 600 < f0 * (h + 1) < 1100 else 1) for h in range(10))
    y += voice
save("coral", y * np.minimum(1, tt / 0.25) * np.minimum(1, (3.2 - tt) / 0.6))
# aplausos: muitas palminhas
tt = t(2.2)
x = np.zeros(len(tt))
for k in range(260):
    s = int(rng.uniform(0, 1.9) * SR)
    L = int(0.012 * SR)
    x[s:s + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (0.003 * SR)) * rng.uniform(0.3, 1)
save("aplausos", (x - lowpass(x, 0.1)) * np.minimum(1, (2.2 - tt) / 0.5))
# porta: rangido + baque
tt = t(0.9)
f = 260 + 140 * np.sin(2 * np.pi * 1.3 * tt)
sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * tt)))
thud = np.zeros(len(tt))
k0 = int(0.6 * SR)
tk = np.arange(len(tt) - k0) / SR
thud[k0:] = np.sin(2 * np.pi * 70 * tk) * np.exp(-tk * 14) * 2.5
save("porta", sq * 0.4 * np.exp(-tt * 1.5) + thud)
# rolando: rolagem pesada (ronco grave com batidas)
tt = t(2.6)
rum = lowpass(rng.standard_normal(len(tt)), 0.015) * 4
beats = np.sin(2 * np.pi * 55 * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.2 * tt))
save("rolando", (rum + beats) * np.minimum(1, tt / 0.2) * np.minimum(1, (2.6 - tt) / 0.5))
print("ok")
