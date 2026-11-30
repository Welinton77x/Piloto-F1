import React from "react";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {signTex} from "./Sets33";

const eyeM = () => sm("#101018", 0.3);

/* ---------- coroa ---------- */
export const Coroa: React.FC<{p?: V3; r?: V3; s?: number; color?: string}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, color = "#ffd21f"}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0.05, 0]} material={sm(color, 0.3, {metalness: 0.6})}>
      <cylinderGeometry args={[0.16, 0.15, 0.1, 16, 1, true]} />
    </mesh>
    {Array.from({length: 6}, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <group key={i}>
          <mesh position={[Math.cos(a) * 0.155, 0.15, Math.sin(a) * 0.155]} material={sm(color, 0.3, {metalness: 0.6})}>
            <coneGeometry args={[0.04, 0.12, 4]} />
          </mesh>
          <mesh position={[Math.cos(a) * 0.155, 0.22, Math.sin(a) * 0.155]} material={sm("#e8262d", 0.2)}>
            <sphereGeometry args={[0.018, 8, 6]} />
          </mesh>
        </group>
      );
    })}
  </group>
);

/* ---------- abacaxi advogado ---------- */
export const Abacaxi: React.FC<{p: V3; rotY?: number; s?: number; t?: number; blink?: number; mouth?: number; tie?: boolean; crown?: "folhas" | "velha" | "nova" | "nenhuma"; sad?: number; arm?: number}> = ({p, rotY = 0, s = 1, t = 0, blink = 0, mouth = 0, tie = true, crown = "folhas", sad = 0, arm = 0}) => {
  const body = sm("#f2b632", 0.7);
  const dark = sm("#c8861a", 0.8);
  const leaf = sm("#3aa84a", 0.6);
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      <mesh position={[0, 0.42, 0]} scale={[0.3, 0.42, 0.3]} material={body} castShadow>
        <sphereGeometry args={[1, 18, 14]} />
      </mesh>
      {/* gomos */}
      {Array.from({length: 18}, (_, i) => {
        const a = (i % 6) * (Math.PI / 3) + (Math.floor(i / 6) % 2) * 0.5;
        const y = 0.2 + Math.floor(i / 6) * 0.22;
        const rr = 0.3 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.42) / 0.42, 2)));
        return (
          <mesh key={i} position={[Math.sin(a) * rr, y, Math.cos(a) * rr]} rotation={[0, a, Math.PI / 4]} material={dark}>
            <boxGeometry args={[0.04, 0.04, 0.02]} />
          </mesh>
        );
      })}
      {/* folhas / coroa */}
      {crown === "folhas" &&
        Array.from({length: 7}, (_, i) => (
          <mesh key={i} position={[0, 0.92, 0]} rotation={[Math.sin(i * 1.7) * 0.5, i * 0.9, Math.cos(i * 1.3) * 0.5]} material={leaf}>
            <coneGeometry args={[0.04, 0.35, 4]} />
          </mesh>
        ))}
      {crown === "velha" &&
        Array.from({length: 5}, (_, i) => (
          <mesh key={i} position={[0, 0.88, 0]} rotation={[Math.sin(i * 1.7) * 1.1, i * 1.2, Math.cos(i * 1.3) * 1.1]} material={sm("#8a8a4a", 0.8)}>
            <coneGeometry args={[0.035, 0.25, 4]} />
          </mesh>
        ))}
      {crown === "nova" && <Coroa p={[0, 0.8, 0]} s={1.1} />}
      {/* rosto */}
      <group position={[0, 0.5, 0.28]}>
        {[-1, 1].map((sd) => (
          <group key={sd}>
            <mesh position={[0.08 * sd, 0.04, 0]} scale={[0.035, 0.05 * Math.max(0.1, 1 - blink), 0.02]} material={eyeM()}>
              <sphereGeometry args={[1, 8, 6]} />
            </mesh>
            <mesh position={[0.08 * sd, 0.11, 0]} rotation={[0, 0, sd * (sad ? -0.4 : 0.15)]} material={eyeM()}>
              <boxGeometry args={[0.07, 0.015, 0.01]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.06, 0]} scale={[0.05, 0.012 + 0.035 * mouth, 0.01]} material={sm("#3a1510", 0.5)}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      </group>
      {tie && (
        <group position={[0, 0.25, 0.29]}>
          <mesh position={[0, -0.07, 0]} rotation={[0, 0, Math.PI]} material={sm("#1a3a8a", 0.5)}>
            <coneGeometry args={[0.04, 0.14, 4]} />
          </mesh>
          <mesh position={[0, 0.01, 0]} material={sm("#1a3a8a", 0.5)}>
            <boxGeometry args={[0.05, 0.04, 0.02]} />
          </mesh>
        </group>
      )}
      {/* bracinhos */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[0.31 * sd, 0.42, 0.05]} rotation={[sd === 1 ? -arm * 1.4 : 0, 0, sd * (0.5 + (sd === 1 ? arm * 0.3 : 0))]} material={body}>
          <capsuleGeometry args={[0.025, 0.22, 4, 6]} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => (
        <mesh key={"l" + sd} position={[0.1 * sd, 0.02, 0]} material={body}>
          <capsuleGeometry args={[0.03, 0.08, 4, 6]} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- micro-ondas juiz ---------- */
export const MicroOndas: React.FC<{p: V3; rotY?: number; s?: number; t?: number; beep?: number; blink?: number; wig?: boolean; face?: boolean}> = ({p, rotY = 0, s = 1, t = 0, beep = 0, blink = 0, wig = true, face = true}) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh position={[0, 0.25, 0]} geometry={rbox(0.8, 0.5, 0.5, 0.04)} material={sm("#e8eaee", 0.35)} castShadow />
    <mesh position={[-0.1, 0.25, 0.255]} geometry={rbox(0.5, 0.38, 0.01, 0.02)} material={sm("#1a1a22", 0.2, {emissive: beep > 0 ? "#ffcc33" : "#000000", emissiveIntensity: beep})} />
    {/* olhos na janela */}
    {face && [-1, 1].map((sd) => (
      <mesh key={sd} position={[-0.1 + 0.09 * sd, 0.29, 0.265]} scale={[0.04, 0.05 * Math.max(0.1, 1 - blink), 0.01]} material={sm("#ffffff", 0.3, {emissive: "#ffffff", emissiveIntensity: 0.6})}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    ))}
    {face && <mesh position={[-0.1, 0.17, 0.265]} scale={[0.07, 0.015 + 0.03 * beep, 0.01]} material={sm("#ffffff", 0.3, {emissive: "#ffffff", emissiveIntensity: 0.6})}>
      <sphereGeometry args={[1, 8, 6]} />
    </mesh>}
    {/* painel */}
    <mesh position={[0.27, 0.36, 0.256]} geometry={rbox(0.16, 0.08, 0.01, 0.01)} material={sm("#0a2a0a", 0.2, {emissive: "#3aff6a", emissiveIntensity: 0.8})} />
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0.27, 0.24 - i * 0.07, 0.258]} rotation={[Math.PI / 2, 0, 0]} material={sm("#9aa0aa", 0.4)}>
        <cylinderGeometry args={[0.025, 0.025, 0.02, 10]} />
      </mesh>
    ))}
    {/* peruca de juiz */}
    {wig && [-1, 1].map((sd) => (
      <group key={"w" + sd}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0.42 * sd, 0.42 - i * 0.12, 0]} material={sm("#f4f4f0", 0.9)}>
            <sphereGeometry args={[0.07, 10, 8]} />
          </mesh>
        ))}
      </group>
    ))}
    {wig && <mesh position={[0, 0.53, 0]} geometry={rbox(0.84, 0.08, 0.52, 0.04)} material={sm("#f4f4f0", 0.9)} />}
  </group>
);

/* ---------- martelo de juiz ---------- */
export const Martelo: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh rotation={[0, 0, Math.PI / 2]} material={sm("#7a4a20", 0.5)}>
      <cylinderGeometry args={[0.05, 0.05, 0.18, 12]} />
    </mesh>
    <mesh position={[0, -0.14, 0]} material={sm("#7a4a20", 0.5)}>
      <cylinderGeometry args={[0.015, 0.015, 0.25, 8]} />
    </mesh>
  </group>
);

/* ---------- foto de bebê (com cara de culpado) ---------- */
export const FotoBebe: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={rbox(0.42, 0.52, 0.03, 0.02)} material={sm("#c8a060", 0.5)} />
    <mesh position={[0, 0, 0.017]} material={sm("#bfe0ff", 0.6)}>
      <planeGeometry args={[0.34, 0.44]} />
    </mesh>
    <mesh position={[0, 0.02, 0.03]} scale={[0.11, 0.12, 0.03]} material={sm("#f2cfa8", 0.6)}>
      <sphereGeometry args={[1, 12, 10]} />
    </mesh>
    {[-1, 1].map((sd) => (
      <group key={sd}>
        <mesh position={[0.04 * sd, 0.04, 0.06]} scale={[0.012, 0.012, 0.005]} material={eyeM()}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
        <mesh position={[0.04 * sd, 0.065, 0.06]} rotation={[0, 0, sd * 0.5]} material={eyeM()}>
          <boxGeometry args={[0.035, 0.008, 0.004]} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, -0.03, 0.06]} rotation={[0, 0, 0.3]} material={eyeM()}>
      <boxGeometry args={[0.04, 0.006, 0.004]} />
    </mesh>
  </group>
);

/* ---------- panelinha do júri (bate a tampa) ---------- */
export const PanelaJuri: React.FC<{p: V3; s?: number; t?: number; clap?: number; ph?: number}> = ({p, s = 1, t = 0, clap = 0, ph = 0}) => {
  const up = clap * Math.abs(Math.sin(t * 14 + ph)) * 0.15;
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.12, 0]} material={sm("#9aa0aa", 0.25, {metalness: 0.7})} castShadow>
        <cylinderGeometry args={[0.16, 0.15, 0.24, 18]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[0.19 * sd, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} material={sm("#222", 0.5)}>
          <capsuleGeometry args={[0.02, 0.05, 4, 6]} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => (
        <mesh key={"e" + sd} position={[0.05 * sd, 0.15, 0.155]} scale={[0.015, 0.022, 0.01]} material={eyeM()}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <group position={[0, 0.25 + up, 0]} rotation={[0, 0, clap * Math.sin(t * 14 + ph) * 0.2]}>
        <mesh material={sm("#b8bec8", 0.25, {metalness: 0.7})}>
          <cylinderGeometry args={[0.17, 0.17, 0.02, 18]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} material={sm("#222", 0.5)}>
          <sphereGeometry args={[0.03, 8, 6]} />
        </mesh>
      </group>
    </group>
  );
};

/* ---------- pia com louça ---------- */
export const Pia: React.FC<{p: V3; t?: number; foam?: number}> = ({p, t = 0, foam = 1}) => (
  <group position={p}>
    <mesh position={[0, 0.45, 0]} geometry={rbox(1.6, 0.9, 0.6, 0.03)} material={sm("#f2f2f2", 0.4)} castShadow />
    <mesh position={[0, 0.91, 0]} geometry={rbox(0.8, 0.04, 0.45, 0.05)} material={sm("#cfd4da", 0.2, {metalness: 0.6})} />
    {foam > 0 &&
      Array.from({length: 10}, (_, i) => (
        <mesh key={i} position={[-0.3 + (i % 5) * 0.15, 0.96 + Math.abs(Math.sin(t * 2 + i)) * 0.02, -0.08 + Math.floor(i / 5) * 0.14]} material={sm("#ffffff", 0.9)}>
          <sphereGeometry args={[0.07, 10, 8]} />
        </mesh>
      ))}
    {[0, 1, 2].map((i) => (
      <mesh key={"p" + i} position={[0.55, 0.95 + i * 0.03, 0]} material={sm("#ffffff", 0.3)}>
        <cylinderGeometry args={[0.15, 0.12, 0.02, 16]} />
      </mesh>
    ))}
    <mesh position={[0, 1.15, -0.25]} rotation={[0.4, 0, 0]} material={sm("#cfd4da", 0.2, {metalness: 0.7})}>
      <cylinderGeometry args={[0.02, 0.02, 0.35, 8]} />
    </mesh>
  </group>
);

/* ---------- placa de papel (ofício / prova) ---------- */
export const Papel: React.FC<{p?: V3; r?: V3; s?: number; text?: string; k?: string}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, text = "PROVA", k = "papel-prova"}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh>
      <planeGeometry args={[0.3, 0.4]} />
      <meshBasicMaterial map={signTex(k, text, "#fffdf0", "#101018", 256, 340, 52)} toneMapped={false} side={2} />
    </mesh>
  </group>
);
