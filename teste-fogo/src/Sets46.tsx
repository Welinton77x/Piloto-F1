import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";

const eyeM = () => sm("#101018", 0.3);
export const Olhinhos: React.FC<{p: V3; s?: number; blink?: number; angry?: number; white?: boolean}> = ({p, s = 1, blink = 0, angry = 0, white = true}) => (
  <group position={p} scale={s}>
    {[-1, 1].map((sd) => (
      <group key={sd}>
        {white && (
          <mesh position={[0.06 * sd, 0, 0]} scale={[0.045, 0.05 * Math.max(0.1, 1 - blink), 0.02]} material={sm("#ffffff", 0.3)}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        )}
        <mesh position={[0.06 * sd, 0, 0.015]} scale={[0.022, 0.03 * Math.max(0.1, 1 - blink), 0.012]} material={eyeM()}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
        {angry > 0 && (
          <mesh position={[0.06 * sd, 0.065, 0.02]} rotation={[0, 0, sd * 0.5 * angry]} material={eyeM()}>
            <boxGeometry args={[0.07, 0.014, 0.01]} />
          </mesh>
        )}
      </group>
    ))}
  </group>
);

/* ---------- ponteiro dos minutos (jogador de sinuca) ---------- */
export const Ponteiro: React.FC<{p: V3; r?: V3; s?: number; t?: number; blink?: number; hat?: boolean; walk?: number; cue?: boolean}> = ({p, r = [0, 0, 0], s = 1, t = 0, blink = 0, hat = true, walk = 0, cue = false}) => {
  const black = sm("#1a1a22", 0.35, {metalness: 0.3});
  const bob = Math.abs(Math.sin(t * 8)) * 0.05 * walk;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={r} scale={s}>
      {/* corpo: haste + ponta de seta */}
      <mesh position={[0, 0.75, 0]} geometry={rbox(0.12, 1.1, 0.06, 0.03)} material={black} castShadow />
      <mesh position={[0, 1.42, 0]} material={black} castShadow>
        <coneGeometry args={[0.16, 0.3, 4]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} material={sm("#d9b040", 0.3, {metalness: 0.6})}>
        <cylinderGeometry args={[0.08, 0.08, 0.08, 16]} />
      </mesh>
      <Olhinhos p={[0, 1.05, 0.04]} s={1.1} blink={blink} />
      <mesh position={[0, 0.93, 0.04]} scale={[0.04, 0.012, 0.01]} material={sm("#ffffff", 0.4)}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      {hat && (
        <group position={[0, 1.58, 0]} rotation={[0, 0, 0.15]}>
          <mesh material={sm("#3a2a1a", 0.6)}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 16]} />
          </mesh>
          <mesh position={[0, 0.07, 0]} material={sm("#3a2a1a", 0.6)}>
            <cylinderGeometry args={[0.11, 0.12, 0.14, 16]} />
          </mesh>
        </group>
      )}
      {/* bracinhos e perninhas */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[0.12 * sd, 0.75, 0]} rotation={[0, 0, sd * 0.6]} material={black}>
          <capsuleGeometry args={[0.018, 0.25, 4, 6]} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => (
        <mesh key={"l" + sd} position={[0.05 * sd, 0.1, 0]} rotation={[Math.sin(t * 8 + (sd > 0 ? 0 : Math.PI)) * 0.5 * walk, 0, 0]} material={black}>
          <capsuleGeometry args={[0.02, 0.16, 4, 6]} />
        </mesh>
      ))}
      {cue && (
        <mesh position={[0.25, 0.8, 0.1]} rotation={[0.2, 0, -0.5]} material={sm("#c8a060", 0.5)}>
          <cylinderGeometry args={[0.012, 0.02, 1.2, 8]} />
        </mesh>
      )}
    </group>
  );
};

/* ---------- mesa de sinuca ---------- */
const BALL_COLS = ["#ffd21f", "#2e6fd8", "#e8262d", "#8a3ab8", "#ff8a1f", "#2ecc40", "#8a2020", "#101018"];
export const MesaSinuca: React.FC<{p: V3; s?: number; k?: number}> = ({p, s = 1, k = 0}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.72, 0]} geometry={rbox(2.0, 0.12, 1.1, 0.04)} material={sm("#6a3a1a", 0.5)} castShadow receiveShadow />
    <mesh position={[0, 0.785, 0]} rotation={[-Math.PI / 2, 0, 0]} material={sm("#1a8a4a", 0.9)}>
      <planeGeometry args={[1.8, 0.9]} />
    </mesh>
    {[[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]].map(([x, z], i) => (
      <group key={i}>
        <mesh position={[x * 0.95, 0.35, z * 0.85]} material={sm("#4a2a10", 0.6)}>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
        </mesh>
        <mesh position={[x, 0.79, z]} rotation={[-Math.PI / 2, 0, 0]} material={sm("#050505", 0.9)}>
          <circleGeometry args={[0.06, 12]} />
        </mesh>
      </group>
    ))}
    {/* bolas: triângulo; com k → vão pras caçapas */}
    {BALL_COLS.map((c, i) => {
      const row = i < 1 ? 0 : i < 3 ? 1 : i < 6 ? 2 : 3;
      const col = i < 1 ? 0 : i < 3 ? i - 1 : i < 6 ? i - 3 : i - 6;
      const x0 = 0.45 + row * 0.09;
      const z0 = (col - row / 2) * 0.1;
      const pocket = [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]][i % 4];
      const kk = Math.max(0, Math.min(1, k * 1.3 - i * 0.04));
      if (kk >= 1) return null;
      return (
        <mesh key={i} position={[x0 + (pocket[0] - x0) * kk, 0.83, z0 + (pocket[1] - z0) * kk]} material={sm(c, 0.2)}>
          <sphereGeometry args={[0.045, 12, 10]} />
        </mesh>
      );
    })}
    {/* lâmpada pendurada */}
    <mesh position={[0, 2.2, 0]} material={sm("#1a3a2a", 0.5)}>
      <coneGeometry args={[0.35, 0.25, 16, 1, true]} />
    </mesh>
    <pointLight position={[0, 2.0, 0]} intensity={10} distance={4} color="#fff0c0" castShadow />
  </group>
);

/* ---------- almôndega (bola branca / chefe) ---------- */
export const Almondega: React.FC<{p: V3; s?: number; face?: number; tie?: boolean; t?: number; blink?: number; mouth?: number}> = ({p, s = 1, face = 0, tie = false, t = 0, blink = 0, mouth = 0}) => (
  <group position={p} scale={s}>
    <mesh material={sm("#8a4a2a", 0.9, {flatShading: true})} castShadow>
      <icosahedronGeometry args={[0.1, 1]} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[Math.cos(i * 1.3) * 0.08, Math.sin(i * 2.1) * 0.07, Math.sin(i * 1.3) * 0.08]} material={sm("#3aa84a", 0.7)}>
        <boxGeometry args={[0.02, 0.005, 0.02]} />
      </mesh>
    ))}
    {face > 0 && (
      <>
        <Olhinhos p={[0, 0.03, 0.09]} s={0.6} blink={blink} angry={1} />
        <mesh position={[0, -0.035, 0.095]} scale={[0.025, 0.006 + 0.015 * mouth, 0.008]} material={sm("#3a1510", 0.5)}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      </>
    )}
    {tie && (
      <mesh position={[0, -0.09, 0.07]} rotation={[0.3, 0, Math.PI]} material={sm("#1a3a8a", 0.5)}>
        <coneGeometry args={[0.02, 0.07, 4]} />
      </mesh>
    )}
  </group>
);

/* ---------- ventilador de teto (jogador) ---------- */
export const VentTeto: React.FC<{p: V3; s?: number; t?: number; spin?: number; blink?: number}> = ({p, s = 1, t = 0, spin = 1, blink = 0}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.6, 0]} material={sm("#d9d9d9", 0.4)}>
      <cylinderGeometry args={[0.02, 0.02, 1.2, 8]} />
    </mesh>
    <group position={[0, 1.25, 0]}>
      <mesh material={sm("#f2f2f2", 0.4)}>
        <cylinderGeometry args={[0.12, 0.1, 0.12, 16]} />
      </mesh>
      <Olhinhos p={[0, 0, 0.11]} s={0.8} blink={blink} />
      <group rotation={[0, t * 12 * spin, 0]} position={[0, 0.08, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.35, 0, Math.sin((i * Math.PI) / 2) * 0.35]} rotation={[0, -(i * Math.PI) / 2, 0]} geometry={rbox(0.6, 0.02, 0.12, 0.01)} material={sm("#a0703a", 0.5)} />
        ))}
      </group>
    </group>
    <mesh position={[0, 0.02, 0]} material={sm("#d9d9d9", 0.4)}>
      <cylinderGeometry args={[0.2, 0.22, 0.04, 16]} />
    </mesh>
  </group>
);

/* ---------- vassoura com olhos ---------- */
export const VassouraViva: React.FC<{p: V3; r?: V3; s?: number; blink?: number}> = ({p, r = [0, 0, 0], s = 1, blink = 0}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0.85, 0]} material={sm("#c8a060", 0.5)}>
      <cylinderGeometry args={[0.025, 0.025, 1.3, 8]} />
    </mesh>
    <mesh position={[0, 0.15, 0]} scale={[1, 1, 0.45]} material={sm("#e8c860", 0.8)}>
      <coneGeometry args={[0.2, 0.32, 10]} />
    </mesh>
    <mesh position={[0, 0.33, 0]} material={sm("#e8262d", 0.5)}>
      <cylinderGeometry args={[0.06, 0.06, 0.05, 10]} />
    </mesh>
    <Olhinhos p={[0, 0.2, 0.1]} s={0.9} blink={blink} />
  </group>
);

/* ---------- folhas de calendário voando (tempo voltando) ---------- */
export const FolhasCalendario: React.FC<{c: V3; t: number; n?: number}> = ({c, t, n = 18}) => (
  <group position={c}>
    {Array.from({length: n}, (_, i) => {
      const k = (t * 0.7 + i / n) % 1;
      const a = i * 2.4 + t * 2;
      return (
        <group key={i} position={[Math.cos(a) * (0.4 + k * 1.4), 3 - k * 3.2, Math.sin(a) * 0.6]} rotation={[t * 3 + i, i, t * 2]}>
          <mesh material={sm("#ffffff", 0.7, {side: 2})}>
            <planeGeometry args={[0.22, 0.26]} />
          </mesh>
          <mesh position={[0, 0.1, 0.001]} material={sm("#e8262d", 0.6, {side: 2})}>
            <planeGeometry args={[0.22, 0.06]} />
          </mesh>
        </group>
      );
    })}
  </group>
);

/* ---------- espiral do tempo ---------- */
export const Espiral: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => (
  <group position={p} scale={s} rotation={[0, 0, -t * 3]}>
    {Array.from({length: 40}, (_, i) => {
      const a = i * 0.45;
      const r = 0.05 + i * 0.04;
      return (
        <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} material={sm(i % 2 ? "#7a4aff" : "#4ad8ff", 0.3, {emissive: i % 2 ? "#7a4aff" : "#4ad8ff", emissiveIntensity: 1})}>
          <sphereGeometry args={[0.04 + i * 0.002, 8, 6]} />
        </mesh>
      );
    })}
  </group>
);

/* ---------- berço ---------- */
export const Berco: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.5, 0]} geometry={rbox(1.0, 0.08, 0.6, 0.03)} material={sm("#ffffff", 0.5)} />
    <mesh position={[0, 0.56, 0]} geometry={rbox(0.92, 0.08, 0.52, 0.04)} material={sm("#bfe0ff", 0.8)} />
    {Array.from({length: 9}, (_, i) => (
      <group key={i}>
        <mesh position={[-0.45 + i * 0.1125, 0.65, 0.28]} material={sm("#ffffff", 0.5)}>
          <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
        </mesh>
        <mesh position={[-0.45 + i * 0.1125, 0.65, -0.28]} material={sm("#ffffff", 0.5)}>
          <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
        </mesh>
      </group>
    ))}
    {[[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]].map(([x, z], i) => (
      <mesh key={"p" + i} position={[x, 0.4, z]} material={sm("#ffffff", 0.5)}>
        <boxGeometry args={[0.05, 0.8, 0.05]} />
      </mesh>
    ))}
  </group>
);
