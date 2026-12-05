import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {signTex} from "./Sets33";
import {Olhinhos} from "./Sets46";

/* ---------- número 7 vivo ---------- */
export const Numero7: React.FC<{p: V3; r?: V3; s?: number; t?: number; blink?: number; walk?: number; happy?: number}> = ({p, r = [0, 0, 0], s = 1, t = 0, blink = 0, walk = 0, happy = 0}) => {
  const m = sm("#e8262d", 0.4);
  return (
    <group position={[p[0], p[1] + Math.abs(Math.sin(t * 8)) * 0.06 * walk, p[2]]} rotation={r} scale={s}>
      <mesh position={[0, 1.05, 0]} geometry={rbox(0.5, 0.14, 0.12, 0.04)} material={m} castShadow />
      <mesh position={[0.08, 0.62, 0]} rotation={[0, 0, -0.42]} geometry={rbox(0.14, 0.85, 0.12, 0.04)} material={m} castShadow />
      <Olhinhos p={[-0.05, 1.05, 0.07]} s={0.9} blink={blink} />
      <mesh position={[-0.05, 0.98, 0.07]} scale={[0.04, 0.01 + 0.02 * happy, 0.01]} material={sm("#3a1510", 0.5)}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[-0.05 + 0.06 * sd, 0.1, 0]} rotation={[Math.sin(t * 8 + (sd > 0 ? 0 : Math.PI)) * 0.5 * walk, 0, 0]} material={sm("#1a1a22", 0.5)}>
          <capsuleGeometry args={[0.02, 0.2, 4, 6]} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => (
        <mesh key={"a" + sd} position={[0.12 * sd + 0.05, 0.65, 0]} rotation={[0, 0, sd * (0.8 + happy * 1.2)]} material={sm("#1a1a22", 0.5)}>
          <capsuleGeometry args={[0.015, 0.2, 4, 6]} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- calculadora gigante ---------- */
export const Calculadora: React.FC<{p: V3; r?: V3; s?: number; text?: string; k?: string; press?: number}> = ({p, r = [0, 0, 0], s = 1, text = "7", k = "calc-7", press = -1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0, 0]} geometry={rbox(0.9, 1.3, 0.14, 0.08)} material={sm("#3a3f4a", 0.4)} castShadow />
    <mesh position={[0, 0.42, 0.072]}>
      <planeGeometry args={[0.74, 0.3]} />
      <meshBasicMaterial map={signTex(k, text, "#b8d8a0", "#1a2a1a", 512, 200, 120)} toneMapped={false} />
    </mesh>
    {Array.from({length: 12}, (_, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const pressed = press === i;
      return (
        <mesh key={i} position={[-0.25 + col * 0.25, 0.08 - row * 0.2, 0.08 - (pressed ? 0.03 : 0)]} geometry={rbox(0.19, 0.14, 0.05, 0.03)} material={sm(i === 11 ? "#ff8a1f" : "#e8eaee", 0.4)} />
      );
    })}
  </group>
);

/* ---------- lousa ---------- */
export const Lousa: React.FC<{p: V3; s?: number; text?: string; k?: string}> = ({p, s = 1, text = "", k = "lousa"}) => (
  <group position={p} scale={s}>
    <mesh geometry={rbox(2.2, 1.1, 0.06, 0.03)} material={sm("#8a5a2a", 0.6)} />
    <mesh position={[0, 0, 0.032]}>
      <planeGeometry args={[2.05, 0.95]} />
      <meshBasicMaterial map={signTex(k, text, "#1f4a32", "#f4f4ea", 1024, 470, 84)} toneMapped={false} />
    </mesh>
  </group>
);

/* ---------- estrelinha de verdade ---------- */
export const Estrela: React.FC<{p: V3; s?: number; t?: number}> = ({p, s = 1, t = 0}) => (
  <group position={p} scale={s} rotation={[0, t * 2, 0]}>
    {Array.from({length: 5}, (_, i) => (
      <mesh key={i} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[0, 0, 0]} material={sm("#ffd21f", 0.3, {emissive: "#ffb000", emissiveIntensity: 1.2})}>
        <coneGeometry args={[0.09, 0.32, 4]} />
      </mesh>
    ))}
    <pointLight intensity={3} distance={2} color="#ffd060" />
  </group>
);

/* ---------- giz ---------- */
export const Giz: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
  <mesh position={p} rotation={r} scale={s} material={sm("#ffffff", 0.9)}>
    <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
  </mesh>
);
