import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {signTex} from "./Sets33";
import {Olhinhos} from "./Sets46";

/* ---------- ferro de passar ---------- */
export const Ferro: React.FC<{p?: V3; r?: V3; s?: number; t?: number; steam?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, t = 0, steam = 0}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0.03, 0]} scale={[1, 1, 1.6]} rotation={[0, Math.PI / 4, 0]} material={sm("#cfd4da", 0.2, {metalness: 0.7})}>
      <cylinderGeometry args={[0.07, 0.1, 0.05, 4]} />
    </mesh>
    <mesh position={[0, 0.08, -0.01]} geometry={rbox(0.12, 0.08, 0.22, 0.04)} material={sm("#3a86ff", 0.4)} />
    <mesh position={[0, 0.15, -0.03]} rotation={[Math.PI / 2, 0, 0]} material={sm("#1a1a22", 0.5)}>
      <torusGeometry args={[0.06, 0.015, 6, 12, Math.PI]} />
    </mesh>
    {steam > 0 &&
      [0, 1, 2].map((i) => {
        const k = (t * 1.5 + i / 3) % 1;
        return (
          <mesh key={i} position={[Math.sin(i * 2 + t) * 0.04, 0.05 + k * 0.4, 0.1]} scale={0.03 + k * 0.05} material={sm("#ffffff", 0.9, {transparent: true, opacity: (1 - k) * 0.8})}>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}
  </group>
);

/* ---------- tábua de passar ---------- */
export const Tabua: React.FC<{p: V3; r?: V3; s?: number; label?: boolean}> = ({p, r = [0, 0, 0], s = 1, label = false}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0.85, 0]} scale={[1, 1, 1]} geometry={rbox(1.3, 0.04, 0.36, 0.15)} material={sm("#7fb8e8", 0.7)} castShadow />
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[0, 0.42, 0]} rotation={[0, 0, sd * 0.45]} material={sm("#cfd4da", 0.3, {metalness: 0.6})}>
        <cylinderGeometry args={[0.015, 0.015, 0.95, 6]} />
      </mesh>
    ))}
    {label && (
      <mesh position={[0, 0.875, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.6, 0.25]} />
        <meshBasicMaterial map={signTex("tabua-1987", "1987", "#7fb8e8", "#ffffff", 256, 110, 80)} toneMapped={false} transparent />
      </mesh>
    )}
  </group>
);

/* ---------- buraco no tempo (vertical, girando) ---------- */
export const BuracoTempo: React.FC<{p: V3; s?: number; t?: number; k?: number}> = ({p, s = 1, t = 0, k = 1}) => (
  <group position={p} scale={[s * k, s * k, s]}>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[0, 0, i * 0.004]} rotation={[0, 0, t * (1.5 + i) * (i % 2 ? -1 : 1)]} material={sm(["#2a0a4a", "#6a2aff", "#ff8a1f", "#101018"][i], 0.3, {emissive: ["#2a0a4a", "#6a2aff", "#ff8a1f", "#000000"][i], emissiveIntensity: 1.2})}>
        <circleGeometry args={[0.6 - i * 0.14, 9]} />
      </mesh>
    ))}
    {/* borda queimada */}
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return (
        <mesh key={"b" + i} position={[Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.01]} rotation={[0, 0, a]} material={sm("#3a1a0a", 0.9)}>
          <coneGeometry args={[0.07, 0.16, 4]} />
        </mesh>
      );
    })}
    <pointLight position={[0, 0, 0.5]} intensity={5 * k} distance={4} color="#ff9a3a" />
  </group>
);

/* ---------- coisas da terça saindo do buraco ---------- */
export const CoisasTerca: React.FC<{c: V3; t: number; k: number}> = ({c, t, k}) => (
  <group position={c}>
    {Array.from({length: 8}, (_, i) => {
      const kk = (t * 0.5 + i / 8) % 1;
      if (k <= 0) return null;
      const x = Math.sin(i * 2.3) * kk * 1.4;
      const y = -kk * 1.2 + Math.sin(kk * Math.PI) * 0.5;
      const z = kk * 1.6;
      return (
        <group key={i} position={[x, y, z]} rotation={[kk * 4, i, kk * 3]} scale={0.6 + kk * 0.6}>
          {i % 3 === 0 ? (
            <mesh geometry={rbox(0.22, 0.1, 0.12, 0.03)} material={sm(["#e8262d", "#3a86ff", "#ffd21f"][i % 3 === 0 ? (i / 3) % 3 : 0], 0.4)} />
          ) : i % 3 === 1 ? (
            <mesh material={sm("#ffffff", 0.7, {side: 2})}>
              <planeGeometry args={[0.2, 0.24]} />
            </mesh>
          ) : (
            <mesh material={sm("#bfe0ff", 0.2, {transparent: true, opacity: 0.8})}>
              <sphereGeometry args={[0.05, 8, 6]} />
            </mesh>
          )}
        </group>
      );
    })}
  </group>
);

/* ---------- pregador presidente (faixa + bigode) ---------- */
export const Pregador: React.FC<{p: V3; rotY?: number; s?: number; t?: number; blink?: number; mouth?: number; president?: boolean}> = ({p, rotY = 0, s = 1, t = 0, blink = 0, mouth = 0, president = true}) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[0.06 * sd, 0.4, 0]} rotation={[0, 0, sd * 0.06]} geometry={rbox(0.1, 0.8, 0.12, 0.03)} material={sm("#c8a060", 0.6)} castShadow />
    ))}
    <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={sm("#9aa0aa", 0.3, {metalness: 0.7})}>
      <torusGeometry args={[0.09, 0.015, 6, 16]} />
    </mesh>
    <Olhinhos p={[0, 0.66, 0.07]} s={0.9} blink={blink} />
    <mesh position={[0, 0.58, 0.07]} scale={[0.05, 0.012 + 0.02 * mouth, 0.01]} material={sm("#3a1510", 0.5)}>
      <sphereGeometry args={[1, 8, 6]} />
    </mesh>
    {/* bigode */}
    {[-1, 1].map((sd) => (
      <mesh key={"m" + sd} position={[0.035 * sd, 0.61, 0.075]} rotation={[0, 0, sd * -0.3]} scale={[0.04, 0.012, 0.01]} material={sm("#2a1a10", 0.6)}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    ))}
    {president && (
      <mesh position={[0, 0.35, 0.068]} rotation={[0, 0, 0.6]} geometry={rbox(0.05, 0.45, 0.01, 0.005)} material={sm("#2ecc40", 0.5)} />
    )}
    {president && (
      <mesh position={[0, 0.35, 0.074]} rotation={[0, 0, 0.6]} geometry={rbox(0.02, 0.45, 0.005, 0.002)} material={sm("#ffd21f", 0.5)} />
    )}
  </group>
);

/* ---------- bandeira do país atrás da máquina ---------- */
export const Bandeira: React.FC<{p: V3; s?: number; t?: number}> = ({p, s = 1, t = 0}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.6, 0]} material={sm("#cfd4da", 0.3, {metalness: 0.6})}>
      <cylinderGeometry args={[0.015, 0.015, 1.2, 8]} />
    </mesh>
    <group position={[0.22, 1.05, 0]} rotation={[0, Math.sin(t * 3) * 0.2, 0]}>
      <mesh>
        <planeGeometry args={[0.44, 0.28]} />
        <meshBasicMaterial map={signTex("bandeira-meia", "MEIALÂNDIA", "#2e6fd8", "#ffffff", 256, 160, 34)} toneMapped={false} side={2} />
      </mesh>
    </group>
  </group>
);

/* ---------- calendário com duas terças ---------- */
export const CalendarioDuasTercas: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh geometry={rbox(1.4, 0.7, 0.04, 0.03)} material={sm("#ffffff", 0.6)} />
    <mesh position={[0, 0, 0.025]}>
      <planeGeometry args={[1.36, 0.66]} />
      <meshBasicMaterial map={signTex("duas-tercas", "SEG TER TER QUA\nQUI SEX SÁB DOM", "#ffffff", "#e8262d", 512, 250, 48)} toneMapped={false} />
    </mesh>
  </group>
);
