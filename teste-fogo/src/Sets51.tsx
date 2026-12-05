import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {Olhinhos} from "./Sets46";

/* ---------- cartola gigante ---------- */
export const Cartola: React.FC<{p: V3; r?: V3; s?: number; shake?: number; t?: number}> = ({p, r = [0, 0, 0], s = 1, shake = 0, t = 0}) => (
  <group position={p} rotation={[r[0], r[1], r[2] + Math.sin(t * 30) * 0.05 * shake]} scale={s}>
    <mesh position={[0, 0.02, 0]} material={sm("#14141a", 0.4)} castShadow>
      <cylinderGeometry args={[0.55, 0.55, 0.04, 28]} />
    </mesh>
    <mesh position={[0, 0.4, 0]} material={sm("#14141a", 0.4)} castShadow>
      <cylinderGeometry args={[0.34, 0.32, 0.76, 28]} />
    </mesh>
    <mesh position={[0, 0.12, 0]} material={sm("#c8262d", 0.5)}>
      <cylinderGeometry args={[0.335, 0.335, 0.1, 28]} />
    </mesh>
    {/* boca da cartola virada pra cima */}
    <mesh position={[0, 0.785, 0]} rotation={[-Math.PI / 2, 0, 0]} material={sm("#050508", 0.9)}>
      <circleGeometry args={[0.31, 24]} />
    </mesh>
  </group>
);

/* ---------- coelho mágico ---------- */
export const Coelho: React.FC<{p: V3; rotY?: number; s?: number; t?: number; blink?: number; out?: number; talk?: number; wand?: boolean; ears?: boolean}> = ({p, rotY = 0, s = 1, t = 0, blink = 0, out = 1, talk = 0, wand = false, ears = true}) => {
  const w = sm("#f4f4f2", 0.8);
  const pink = sm("#ffb6c8", 0.7);
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      {/* corpo (só aparece quando sai) */}
      {out > 0.5 && (
        <mesh position={[0, 0.3, 0]} scale={[0.22, 0.28, 0.2]} material={w} castShadow>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      )}
      <group position={[0, out > 0.5 ? 0.68 : 0, 0]}>
        {out > 0.2 && (
          <>
            <mesh scale={[0.2, 0.18, 0.18]} material={w} castShadow>
              <sphereGeometry args={[1, 14, 10]} />
            </mesh>
            <Olhinhos p={[0, 0.03, 0.16]} s={0.7} blink={blink} />
            <mesh position={[0, -0.04, 0.18]} scale={[0.025, 0.018, 0.015]} material={pink}>
              <sphereGeometry args={[1, 8, 6]} />
            </mesh>
            <mesh position={[0, -0.08, 0.17]} scale={[0.03, 0.008 + 0.02 * talk * Math.abs(Math.sin(t * 12)), 0.01]} material={sm("#3a1510", 0.5)}>
              <sphereGeometry args={[1, 8, 6]} />
            </mesh>
          </>
        )}
        {ears &&
          [-1, 1].map((sd) => (
            <group key={sd} position={[0.07 * sd, 0.16, 0]} rotation={[0, 0, sd * -0.15 + Math.sin(t * 4 + sd) * 0.08]}>
              <mesh position={[0, 0.17, 0]} scale={[0.05, 0.2, 0.03]} material={w}>
                <sphereGeometry args={[1, 10, 8]} />
              </mesh>
              <mesh position={[0, 0.17, 0.02]} scale={[0.028, 0.15, 0.015]} material={pink}>
                <sphereGeometry args={[1, 8, 6]} />
              </mesh>
            </group>
          ))}
      </group>
      {wand && out > 0.5 && (
        <group position={[0.22, 0.45, 0.1]} rotation={[0, 0, -0.6 + Math.sin(t * 6) * 0.2]}>
          <mesh position={[0, 0.15, 0]} material={sm("#14141a", 0.4)}>
            <cylinderGeometry args={[0.012, 0.012, 0.3, 8]} />
          </mesh>
          <mesh position={[0, 0.3, 0]} material={sm("#ffffff", 0.4)}>
            <cylinderGeometry args={[0.013, 0.013, 0.05, 8]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ---------- caixa eletrônico de óculos ---------- */
export const CaixaEletronico: React.FC<{p: V3; rotY?: number; s?: number; t?: number; blink?: number; stamp?: number}> = ({p, rotY = 0, s = 1, t = 0, blink = 0, stamp = 0}) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh position={[0, 0.85, 0]} geometry={rbox(0.8, 1.7, 0.6, 0.06)} material={sm("#2e6fd8", 0.4)} castShadow />
    <mesh position={[0, 1.25, 0.305]} geometry={rbox(0.55, 0.38, 0.01, 0.02)} material={sm("#0a1a2a", 0.2, {emissive: "#3aa0ff", emissiveIntensity: 0.4})} />
    <Olhinhos p={[0, 1.28, 0.32]} s={1.4} blink={blink} />
    {/* óculos */}
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[0.085 * sd, 1.28, 0.33]} material={sm("#14141a", 0.3)}>
        <torusGeometry args={[0.075, 0.012, 6, 16]} />
      </mesh>
    ))}
    <mesh position={[0, 0.85, 0.31]} geometry={rbox(0.4, 0.05, 0.02, 0.01)} material={sm("#14141a", 0.4)} />
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[-0.12 + (i % 3) * 0.12, 0.65 - Math.floor(i / 3) * 0.09, 0.31]} geometry={rbox(0.09, 0.06, 0.02, 0.01)} material={sm("#cfd4da", 0.4)} />
    ))}
    {/* braço com carimbo */}
    <group position={[0.42, 1.0, 0.1]} rotation={[-0.4 - stamp * 0.8, 0, -0.3]}>
      <mesh position={[0, -0.18, 0]} material={sm("#9aa0aa", 0.3, {metalness: 0.5})}>
        <capsuleGeometry args={[0.03, 0.3, 4, 6]} />
      </mesh>
      <mesh position={[0, -0.38, 0]} geometry={rbox(0.14, 0.08, 0.1, 0.02)} material={sm("#e8262d", 0.5)} />
    </group>
  </group>
);

/* ---------- piano ---------- */
export const Piano: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0.6, 0]} geometry={rbox(1.2, 1.0, 0.5, 0.04)} material={sm("#14141a", 0.25)} castShadow />
    <mesh position={[0, 0.72, 0.3]} geometry={rbox(1.1, 0.06, 0.2, 0.01)} material={sm("#ffffff", 0.3)} />
    {Array.from({length: 7}, (_, i) => (
      <mesh key={i} position={[-0.45 + i * 0.15, 0.76, 0.27]} geometry={rbox(0.05, 0.03, 0.12, 0.005)} material={sm("#14141a", 0.3)} />
    ))}
    {[-0.5, 0.5].map((x) => (
      <mesh key={x} position={[x, 0.05, 0.15]} material={sm("#14141a", 0.3)}>
        <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
      </mesh>
    ))}
  </group>
);

/* ---------- moedinhas ---------- */
export const Moedas: React.FC<{p: V3; n?: number; t?: number; rain?: number}> = ({p, n = 24, t = 0, rain = 0}) => (
  <group position={p}>
    {Array.from({length: n}, (_, i) => {
      const y = rain > 0 ? 1.2 - (((t * 1.5 + i * 0.13) % 1) * 1.2) : (i % 6) * 0.012;
      return (
        <mesh key={i} position={[Math.cos(i * 2.4) * 0.15 * ((i % 4) / 4 + 0.3), y, Math.sin(i * 2.4) * 0.12 * ((i % 4) / 4 + 0.3)]} rotation={[rain ? t * 4 + i : 0, i, 0]} material={sm("#d9b040", 0.25, {metalness: 0.7})}>
          <cylinderGeometry args={[0.04, 0.04, 0.012, 14]} />
        </mesh>
      );
    })}
  </group>
);
