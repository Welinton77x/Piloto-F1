import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {Olhinhos} from "./Sets46";

const NOO = () => sm("#f2d27a", 0.6);

/* ---------- sachê de tempero vivo ---------- */
export const SacheVivo: React.FC<{p: V3; r?: V3; s?: number; t?: number; blink?: number; talk?: number; wrapped?: number}> = ({p, r = [0, 0, 0], s = 1, t = 0, blink = 0, talk = 0, wrapped = 0}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={rbox(0.6, 0.42, 0.06, 0.03)} material={sm("#e8412c", 0.5)} castShadow />
    <mesh position={[0, -0.1, 0.032]} geometry={rbox(0.4, 0.12, 0.005, 0.01)} material={sm("#ffd21f", 0.5)} />
    <Olhinhos p={[0, 0.07, 0.04]} s={1.0} blink={blink} />
    <mesh position={[0, -0.01, 0.04]} scale={[0.04, 0.01 + 0.03 * talk * Math.abs(Math.sin(t * 12)), 0.01]} material={sm("#3a1510", 0.5)}>
      <sphereGeometry args={[1, 8, 6]} />
    </mesh>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[0.32 * sd, 0, 0]} rotation={[0, 0, sd * (0.6 + talk * 0.5 * Math.sin(t * 6 + sd))]} material={sm("#e8412c", 0.5)}>
        <capsuleGeometry args={[0.02, 0.18, 4, 6]} />
      </mesh>
    ))}
    {/* enrolado no macarrão igual múmia */}
    {wrapped > 0 &&
      Array.from({length: 9}, (_, i) => (
        <mesh key={"w" + i} position={[0, -0.2 + i * 0.05, 0]} rotation={[Math.PI / 2, 0, Math.sin(i * 2) * 0.3]} scale={[1.15, 0.5, 1]} material={NOO()}>
          <torusGeometry args={[0.3, 0.018, 6, 20]} />
        </mesh>
      ))}
  </group>
);

/* ---------- bloco de miojo ---------- */
export const MiojoBloco: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.07, 0]} geometry={rbox(0.5, 0.14, 0.35, 0.04)} material={NOO()} />
    {Array.from({length: 10}, (_, i) => (
      <mesh key={i} position={[-0.2 + (i % 5) * 0.1, 0.145, -0.08 + Math.floor(i / 5) * 0.16]} rotation={[Math.PI / 2, 0, i]} material={NOO()}>
        <torusGeometry args={[0.05, 0.012, 6, 12]} />
      </mesh>
    ))}
  </group>
);

/* ---------- tigela de miojo ---------- */
export const TigelaMiojo: React.FC<{p: V3; s?: number; t?: number}> = ({p, s = 1, t = 0}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.08, 0]} material={sm("#e8f4ff", 0.3)}>
      <cylinderGeometry args={[0.22, 0.14, 0.16, 20]} />
    </mesh>
    {Array.from({length: 8}, (_, i) => (
      <mesh key={i} position={[Math.cos(i) * 0.08, 0.17, Math.sin(i) * 0.08]} rotation={[Math.PI / 2, 0, i]} material={NOO()}>
        <torusGeometry args={[0.06, 0.012, 6, 12]} />
      </mesh>
    ))}
    {[0, 1, 2].map((i) => {
      const k = (t * 0.8 + i / 3) % 1;
      return (
        <mesh key={"v" + i} position={[Math.sin(i * 2) * 0.05, 0.22 + k * 0.35, 0]} scale={0.03 + k * 0.04} material={sm("#ffffff", 0.9, {transparent: true, opacity: 0.6 * (1 - k)})}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      );
    })}
  </group>
);

/* ---------- fio de macarrão (de a até b, ondulado) ---------- */
export const FioMacarrao: React.FC<{a: V3; b: V3; k?: number; n?: number}> = ({a, b, k = 1, n = 40}) => (
  <>
    {Array.from({length: Math.floor(n * k)}, (_, i) => {
      const u = i / n;
      return (
        <mesh key={i} position={[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * 30) * 0.03, a[2] + (b[2] - a[2]) * u + Math.cos(u * 23) * 0.05]} material={NOO()}>
          <sphereGeometry args={[0.025, 6, 4]} />
        </mesh>
      );
    })}
  </>
);

/* ---------- embrulho de miojo (anéis em volta) ---------- */
export const Embrulho: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    {Array.from({length: 7}, (_, i) => (
      <mesh key={i} position={[0, 0.15 + i * 0.07, 0]} rotation={[Math.PI / 2 + Math.sin(i) * 0.3, Math.cos(i) * 0.3, 0]} scale={[1, 1.5, 1]} material={NOO()}>
        <torusGeometry args={[0.28, 0.02, 6, 20]} />
      </mesh>
    ))}
    <mesh position={[0, 0.7, 0]} material={sm("#e8262d", 0.5)}>
      <torusGeometry args={[0.08, 0.025, 6, 12]} />
    </mesh>
  </group>
);
