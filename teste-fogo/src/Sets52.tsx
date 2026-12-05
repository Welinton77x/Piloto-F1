import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {Olhinhos} from "./Sets46";

/* ---------- humor do despertador (por cima do AlarmClock sem pernas) ---------- */
export const HumorRelogio: React.FC<{p: V3; s?: number; t?: number; angry?: number; cry?: number; love?: number}> = ({p, s = 1, t = 0, angry = 0, cry = 0, love = 0}) => (
  <group position={p} scale={s}>
    <group position={[0, 0.2, 0.075]}>
      {angry > 0 &&
        [-1, 1].map((sd) => (
          <mesh key={sd} position={[0.05 * sd, 0.065, 0.005]} rotation={[0, 0, sd * 0.5 * angry]} material={sm("#101018", 0.4)}>
            <boxGeometry args={[0.05, 0.012, 0.006]} />
          </mesh>
        ))}
      {cry > 0 &&
        [-1, 1].flatMap((sd) =>
          [0, 1, 2].map((i) => {
            const k = (t * 1.5 + i / 3) % 1;
            return (
              <mesh key={sd + "c" + i} position={[0.06 * sd, -0.01 - k * 0.25, 0.01]} scale={0.014} material={sm("#6ac8ff", 0.1, {emissive: "#3a9aff", emissiveIntensity: 0.6})}>
                <sphereGeometry args={[1, 8, 6]} />
              </mesh>
            );
          }),
        )}
      {love > 0 &&
        [0, 1, 2].map((i) => {
          const k = (t * 0.6 + i / 3) % 1;
          return (
            <group key={"h" + i} position={[Math.sin(i * 2 + t) * 0.15, 0.15 + k * 0.4, 0]} scale={0.04 * (1 - k * 0.3)}>
              {[-1, 1].map((sd) => (
                <mesh key={sd} position={[0.5 * sd, 0.3, 0]} material={sm("#ff3a6a", 0.3, {emissive: "#ff3a6a", emissiveIntensity: 0.8})}>
                  <sphereGeometry args={[0.6, 10, 8]} />
                </mesh>
              ))}
              <mesh rotation={[0, 0, Math.PI]} position={[0, -0.3, 0]} material={sm("#ff3a6a", 0.3, {emissive: "#ff3a6a", emissiveIntensity: 0.8})}>
                <coneGeometry args={[1.05, 1.3, 16]} />
              </mesh>
            </group>
          );
        })}
    </group>
  </group>
);

/* ---------- ampulheta terapeuta (óculos, sempre atrasada) ---------- */
export const Ampulheta: React.FC<{p: V3; r?: V3; s?: number; t?: number; blink?: number; talk?: number}> = ({p, r = [0, 0, 0], s = 1, t = 0, blink = 0, talk = 0}) => {
  const wood = sm("#8a5a2a", 0.6);
  const glass = sm("#cfeaff", 0.1, {transparent: true, opacity: 0.45});
  const sand = sm("#e8c070", 0.8);
  return (
    <group position={p} rotation={r} scale={s}>
      {[0.02, 1.08].map((y) => (
        <mesh key={y} position={[0, y, 0]} geometry={rbox(0.62, 0.06, 0.62, 0.02)} material={wood} castShadow />
      ))}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <mesh key={i} position={[0.26 * x, 0.55, 0.26 * z]} material={wood}>
          <cylinderGeometry args={[0.02, 0.02, 1.05, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, 0]} material={glass}>
        <coneGeometry args={[0.24, 0.5, 20, 1, true]} />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI, 0, 0]} material={glass}>
        <coneGeometry args={[0.24, 0.5, 20, 1, true]} />
      </mesh>
      <mesh position={[0, 0.17, 0]} material={sand}>
        <coneGeometry args={[0.18, 0.22, 16]} />
      </mesh>
      <mesh position={[0, 0.55, 0]} material={sand}>
        <cylinderGeometry args={[0.008, 0.008, 0.5, 6]} />
      </mesh>
      <Olhinhos p={[0, 0.82, 0.13]} s={1.1} blink={blink} />
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[0.07 * sd, 0.82, 0.16]} material={sm("#14141a", 0.3)}>
          <torusGeometry args={[0.055, 0.01, 6, 14]} />
        </mesh>
      ))}
      <mesh position={[0, 0.7, 0.15]} scale={[0.04, 0.01 + 0.025 * talk * Math.abs(Math.sin(t * 12)), 0.01]} material={sm("#3a1510", 0.5)}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  );
};

/* ---------- pilha, biscoito e controle remoto ---------- */
export const Pilha: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh material={sm("#1a1a22", 0.4)}>
      <cylinderGeometry args={[0.05, 0.05, 0.18, 14]} />
    </mesh>
    <mesh position={[0, 0.05, 0]} material={sm("#ffb020", 0.4, {metalness: 0.4})}>
      <cylinderGeometry args={[0.051, 0.051, 0.08, 14]} />
    </mesh>
    <mesh position={[0, 0.1, 0]} material={sm("#cfd4da", 0.3, {metalness: 0.7})}>
      <cylinderGeometry args={[0.018, 0.018, 0.02, 10]} />
    </mesh>
  </group>
);
export const Biscoito: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={sm("#c88a3a", 0.8)}>
      <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[Math.cos(i * 1.6) * 0.04, Math.sin(i * 1.6) * 0.04, 0.012]} material={sm("#3a1a0a", 0.6)}>
        <sphereGeometry args={[0.01, 6, 4]} />
      </mesh>
    ))}
  </group>
);
export const Controle: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={rbox(0.08, 0.3, 0.03, 0.015)} material={sm("#1a1a22", 0.4)} />
    <mesh position={[0, 0.1, 0.017]} material={sm("#e8262d", 0.4)}>
      <cylinderGeometry args={[0.015, 0.015, 0.005, 10]} />
    </mesh>
    {Array.from({length: 6}, (_, i) => (
      <mesh key={i} position={[-0.015 + (i % 2) * 0.03, 0.03 - Math.floor(i / 2) * 0.04, 0.017]} geometry={rbox(0.02, 0.02, 0.006, 0.004)} material={sm("#cfd4da", 0.4)} />
    ))}
  </group>
);
