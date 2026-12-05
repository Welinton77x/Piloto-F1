import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {Olhinhos} from "./Sets46";

/* ---------- Crocs gigante (n = quantos furinhos ainda tem) ---------- */
const HOLES: [number, number][] = [
  [-0.12, 0.05], [0, 0.07], [0.12, 0.05], [-0.13, 0.17], [0, 0.19], [0.13, 0.17], [-0.12, 0.29], [0, 0.31], [0.12, 0.29],
  [-0.09, -0.07], [0.09, -0.07], [-0.15, -0.17], [0, -0.15], [0.15, -0.17], [-0.06, 0.4], [0.06, 0.4],
];
export const CrocsGrande: React.FC<{p: V3; r?: V3; s?: number; n?: number; color?: string}> = ({p, r = [0, 0, 0], s = 1, n = 16, color = "#ffd21f"}) => {
  const m = sm(color, 0.55);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh position={[0, 0.12, 0.05]} geometry={rbox(0.42, 0.24, 0.95, 0.16)} material={m} castShadow />
      <mesh position={[0, 0.03, 0.05]} geometry={rbox(0.44, 0.06, 0.98, 0.04)} material={m} />
      {/* abertura do pé */}
      <mesh position={[0, 0.245, -0.18]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.4, 1]} material={sm("#c8a010", 0.7)}>
        <circleGeometry args={[0.15, 18]} />
      </mesh>
      {HOLES.slice(0, Math.max(0, Math.min(16, n))).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.242, z + 0.12]} material={sm("#0c0c10", 0.6)}>
          <cylinderGeometry args={[0.03, 0.03, 0.01, 12]} />
        </mesh>
      ))}
      <mesh position={[0, 0.17, -0.38]} rotation={[0, Math.PI / 2, 0]} material={m}>
        <torusGeometry args={[0.21, 0.03, 6, 16, Math.PI]} />
      </mesh>
    </group>
  );
};

/* ---------- ET verde de pantufa ---------- */
export const ET: React.FC<{p: V3; rotY?: number; s?: number; t?: number; blink?: number; mime?: number; laugh?: number; cry?: number; faint?: number}> = ({p, rotY = 0, s = 1, t = 0, blink = 0, mime = 0, laugh = 0, cry = 0, faint = 0}) => {
  const g = sm("#6ad86a", 0.5);
  const shake = laugh ? Math.sin(t * 30) * 0.05 * laugh : 0;
  return (
    <group position={[p[0], p[1] + Math.abs(Math.sin(t * 15)) * 0.05 * laugh, p[2]]} rotation={[0, rotY, faint * -1.4 + shake]} scale={s}>
      <mesh position={[0, 0.35, 0]} scale={[0.2, 0.25, 0.18]} material={g} castShadow>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      <group position={[0, 0.78, 0]}>
        <mesh scale={[0.28, 0.24, 0.24]} material={g} castShadow>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
        {[-1, 1].map((sd) => (
          <group key={sd}>
            <mesh position={[0.11 * sd, 0.02, 0.2]} rotation={[0, 0, sd * -0.4]} scale={[0.08, 0.05 * Math.max(0.1, 1 - blink - laugh * 0.6), 0.03]} material={sm("#08080c", 0.1)}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
            <mesh position={[0.1 * sd, 0.28, 0]} rotation={[0, 0, sd * -0.3]} material={g}>
              <cylinderGeometry args={[0.01, 0.01, 0.2, 6]} />
            </mesh>
            <mesh position={[0.13 * sd, 0.38, 0]} material={sm("#ffd21f", 0.3, {emissive: "#ffd21f", emissiveIntensity: 0.8})}>
              <sphereGeometry args={[0.03, 8, 6]} />
            </mesh>
            {cry > 0 &&
              [0, 1].map((i) => {
                const k = (t * 1.6 + i / 2) % 1;
                return (
                  <mesh key={i} position={[0.12 * sd, -0.04 - k * 0.3, 0.2]} scale={0.02} material={sm("#6ac8ff", 0.1, {emissive: "#3a9aff", emissiveIntensity: 0.6})}>
                    <sphereGeometry args={[1, 8, 6]} />
                  </mesh>
                );
              })}
          </group>
        ))}
        <mesh position={[0, -0.1, 0.21]} scale={[0.06, 0.01 + 0.05 * laugh + 0.02 * cry, 0.02]} material={sm("#1a3a1a", 0.5)}>
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      </group>
      {/* braços (mímica) */}
      {[-1, 1].map((sd) => (
        <group key={"a" + sd} position={[0.18 * sd, 0.45, 0]} rotation={[mime ? -1.4 - 0.6 * Math.sin(t * 6 + sd) : laugh ? -0.4 : 0, 0, sd * (0.4 + (mime ? 0.6 * Math.sin(t * 5 + sd * 2) : 0))]}>
          <mesh position={[0, -0.13, 0]} material={g}>
            <capsuleGeometry args={[0.03, 0.2, 4, 6]} />
          </mesh>
        </group>
      ))}
      {/* pantufas */}
      {[-1, 1].map((sd) => (
        <group key={"p" + sd} position={[0.08 * sd, 0.05, 0.03]}>
          <mesh scale={[0.07, 0.05, 0.12]} material={sm("#ff9ec7", 0.9)}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
          <mesh position={[0, 0.04, 0.08]} material={sm("#ffffff", 0.9)}>
            <sphereGeometry args={[0.03, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ---------- nave em forma de chinelo ---------- */
export const NaveChinelo: React.FC<{p: V3; s?: number; t?: number; beam?: number; shake?: number}> = ({p, s = 1, t = 0, beam = 0, shake = 0}) => (
  <group position={[p[0] + Math.sin(t * 40) * 0.03 * shake, p[1], p[2]]} rotation={[0, t * 0.3, Math.sin(t * 35) * 0.04 * shake]} scale={s}>
    <mesh position={[0, 0, 0]} scale={[1, 0.18, 1.7]} material={sm("#3a86ff", 0.4)} castShadow>
      <cylinderGeometry args={[0.6, 0.6, 1, 28]} />
    </mesh>
    <mesh position={[0, 0.1, 0.3]} rotation={[Math.PI / 2, 0, 0]} material={sm("#ffffff", 0.5)}>
      <torusGeometry args={[0.35, 0.05, 8, 20, Math.PI]} />
    </mesh>
    {Array.from({length: 10}, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.6, -0.05, Math.sin(a) * 1.0]} material={sm(i % 2 ? "#ffd21f" : "#ff4a4a", 0.3, {emissive: i % 2 ? "#ffd21f" : "#ff4a4a", emissiveIntensity: 0.5 + 0.5 * Math.sin(t * 8 + i)})}>
          <sphereGeometry args={[0.05, 8, 6]} />
        </mesh>
      );
    })}
    <mesh position={[0, 0.2, 0]} material={sm("#bfe8ff", 0.1, {transparent: true, opacity: 0.6})}>
      <sphereGeometry args={[0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
    {beam > 0 && (
      <mesh position={[0, -1.3, 0]} material={sm("#fff6a0", 0.3, {transparent: true, opacity: 0.35 * beam, emissive: "#fff6a0", emissiveIntensity: 1})}>
        <cylinderGeometry args={[0.3, 0.9, 2.5, 20, 1, true]} />
      </mesh>
    )}
  </group>
);

/* ---------- travessa de pavê ---------- */
export const Pave: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0.06, 0]} geometry={rbox(0.4, 0.12, 0.28, 0.03)} material={sm("#e8f4ff", 0.1, {transparent: true, opacity: 0.6})} />
    {["#5a3018", "#ffe8a0", "#5a3018", "#fff6e0"].map((c, i) => (
      <mesh key={i} position={[0, 0.015 + i * 0.027, 0]} geometry={rbox(0.37, 0.026, 0.25, 0.01)} material={sm(c, 0.7)} />
    ))}
  </group>
);

/* ---------- ondas de sinal (antena do dedão) ---------- */
export const Sinal: React.FC<{p: V3; t: number; s?: number; color?: string}> = ({p, t, s = 1, color = "#3aff6a"}) => (
  <group position={p} scale={s}>
    {[0, 1, 2].map((i) => {
      const k = (t * 1.2 + i / 3) % 1;
      return (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} scale={0.1 + k * 0.6} material={sm(color, 0.3, {emissive: color, emissiveIntensity: 1.2, transparent: true, opacity: 1 - k})}>
          <torusGeometry args={[1, 0.06, 6, 24]} />
        </mesh>
      );
    })}
  </group>
);

/* ---------- buraco do gato oco + ondas de eco ---------- */
export const Oco: React.FC<{p: V3; s?: number; t: number}> = ({p, s = 1, t}) => (
  <group position={p} scale={s}>
    <mesh material={sm("#0c0c10", 0.9)}>
      <circleGeometry args={[0.12, 20]} />
    </mesh>
    {[0, 1, 2].map((i) => {
      const k = (t * 0.9 + i / 3) % 1;
      return (
        <mesh key={i} position={[0, 0.3 + k * 0.5, 0.05]} scale={0.2 + k * 0.5} material={sm("#ffffff", 0.3, {transparent: true, opacity: 0.6 * (1 - k), emissive: "#ffffff", emissiveIntensity: 0.5})}>
          <torusGeometry args={[0.3, 0.02, 6, 24, Math.PI]} />
        </mesh>
      );
    })}
  </group>
);

export {Olhinhos};
