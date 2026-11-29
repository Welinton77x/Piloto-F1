import React from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {sm, rbox} from "./Sets9";
import {V3} from "./Sets5";
import {signTex} from "./Sets33";

/* ---------- fundo do mar ---------- */
export const FundoMar: React.FC<{t: number}> = ({t}) => {
  const {scene} = useThree();
  scene.background = new THREE.Color("#1a6aa0");
  return (
    <>
      <hemisphereLight args={["#bfe8ff", "#2a5a70", 1.2]} />
      <directionalLight position={[2, 8, 4]} intensity={1.6} color="#d8f4ff" castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#e8d49a" />
      </mesh>
      {/* raios de luz */}
      {[-2, -0.5, 1.2, 2.8].map((x, i) => (
        <mesh key={i} position={[x, 3, -3]} rotation={[0, 0, 0.25]} material={sm("#ffffff", 0.2, {transparent: true, opacity: 0.08 + 0.04 * Math.sin(t * 1.5 + i), emissive: "#ffffff", emissiveIntensity: 0.4})}>
          <planeGeometry args={[0.6, 8]} />
        </mesh>
      ))}
      {/* algas */}
      {Array.from({length: 9}, (_, i) => {
        const x = -3 + i * 0.75;
        const z = -2.5 - (i % 3) * 0.6;
        return (
          <group key={"a" + i} position={[x, 0, z]} rotation={[0, 0, Math.sin(t * 1.4 + i) * 0.12]}>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[Math.sin(k + i) * 0.04, 0.2 + k * 0.32, 0]} material={sm(i % 2 ? "#2e9a5a" : "#3cb36a", 0.7)}>
                <capsuleGeometry args={[0.05, 0.3, 4, 6]} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* bolhas */}
      {Array.from({length: 24}, (_, i) => {
        const k = (t * 0.35 + i * 0.137) % 1;
        return (
          <mesh key={"b" + i} position={[((i * 0.618) % 1) * 5 - 2.5 + Math.sin(t * 2 + i) * 0.08, k * 5, -1.5 + ((i * 0.37) % 1) * 2]} material={sm("#e8f8ff", 0.1, {transparent: true, opacity: 0.6})}>
            <sphereGeometry args={[0.03 + (i % 3) * 0.02, 8, 6]} />
          </mesh>
        );
      })}
      {/* pedras */}
      {[[-2.2, -1.2, 0.4], [2.4, -1.6, 0.5], [-1.0, -3.0, 0.6]].map(([x, z, s], i) => (
        <mesh key={"p" + i} position={[x, s * 0.4, z]} scale={[s, s * 0.7, s]} material={sm("#8a8f99", 0.9, {flatShading: true})}>
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </>
  );
};

/* ---------- banheira ---------- */
export const Banheira: React.FC<{p: V3; r?: V3; s?: number; water?: number}> = ({p, r = [0, 0, 0], s = 1, water = 1}) => {
  const white = sm("#f8f8fa", 0.25);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh position={[0, 0.3, 0]} geometry={rbox(1.8, 0.5, 0.9, 0.2)} material={white} castShadow />
      <mesh position={[0, 0.55, 0]} geometry={rbox(1.6, 0.04, 0.72, 0.15)} material={sm("#dfe6ec", 0.3)} />
      {water > 0 && (
        <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} material={sm("#7fd0ff", 0.1, {transparent: true, opacity: 0.85, emissive: "#3a9ad8", emissiveIntensity: 0.2})}>
          <planeGeometry args={[1.55, 0.7]} />
        </mesh>
      )}
      {[[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.04, z]} material={sm("#d9b040", 0.3, {metalness: 0.6})}>
          <sphereGeometry args={[0.07, 10, 8]} />
        </mesh>
      ))}
      <mesh position={[0.82, 0.75, 0]} rotation={[0, 0, -0.6]} material={sm("#cfd4da", 0.2, {metalness: 0.7})}>
        <cylinderGeometry args={[0.03, 0.03, 0.35, 8]} />
      </mesh>
    </group>
  );
};

/* ---------- balcão do cartório do fundo do mar ---------- */
export const Cartorio: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.5, 0]} geometry={rbox(1.6, 1.0, 0.6, 0.04)} material={sm("#8a5a2a", 0.6)} castShadow receiveShadow />
    <mesh position={[0, 1.02, 0]} geometry={rbox(1.7, 0.06, 0.7, 0.02)} material={sm("#6a4020", 0.5)} />
    <mesh position={[0, 2.5, -0.4]}>
      <planeGeometry args={[1.8, 0.5]} />
      <meshBasicMaterial map={signTex("cartorio-mar", "CARTÓRIO DO MAR", "#1a3a8a", "#ffd21f", 512, 140, 60)} toneMapped={false} />
    </mesh>
    {[-0.85, 0.85].map((x) => (
      <mesh key={x} position={[x, 1.25, -0.4]} material={sm("#5a3a1a", 0.6)}>
        <boxGeometry args={[0.05, 2.5, 0.05]} />
      </mesh>
    ))}
    {/* pilha de papéis */}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[-0.5, 1.07 + i * 0.02, 0.05]} rotation={[0, i * 0.1, 0]} material={sm("#fffdf0", 0.8)}>
        <boxGeometry args={[0.3, 0.015, 0.4]} />
      </mesh>
    ))}
  </group>
);

/* ---------- carteira de trabalho ---------- */
export const CarteiraTrab: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={rbox(0.3, 0.42, 0.04, 0.02)} material={sm("#1a3a8a", 0.5)} />
    <mesh position={[0, 0, 0.022]}>
      <planeGeometry args={[0.28, 0.4]} />
      <meshBasicMaterial map={signTex("carteira-trab", "CARTEIRA\nDE\nTRAVESSEIRO", "#1a3a8a", "#ffd21f", 256, 360, 38)} toneMapped={false} />
    </mesh>
  </group>
);

/* ---------- câmera fotográfica com flash ---------- */
export const CameraFoto: React.FC<{p?: V3; r?: V3; s?: number; flash?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, flash = 0}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={rbox(0.36, 0.24, 0.16, 0.03)} material={sm("#222228", 0.4)} />
    <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={sm("#4a4a55", 0.3, {metalness: 0.5})}>
      <cylinderGeometry args={[0.08, 0.08, 0.08, 16]} />
    </mesh>
    <mesh position={[0.12, 0.14, 0.02]} geometry={rbox(0.1, 0.06, 0.08, 0.01)} material={sm("#ffffff", 0.2, {emissive: "#ffffff", emissiveIntensity: flash * 3})} />
    {flash > 0 && <pointLight position={[0.12, 0.14, 0.3]} intensity={30 * flash} distance={6} color="#ffffff" />}
  </group>
);

/* ---------- casinha de praia ---------- */
export const CasaPraia: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.7, 0]} geometry={rbox(1.6, 1.4, 1.2, 0.04)} material={sm("#7fd0e8", 0.7)} castShadow />
    <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]} material={sm("#ff7f50", 0.7)} castShadow>
      <coneGeometry args={[1.3, 0.6, 4]} />
    </mesh>
    <mesh position={[0, 0.45, 0.61]} geometry={rbox(0.4, 0.9, 0.02, 0.02)} material={sm("#8a5a2a", 0.6)} />
  </group>
);

/* ---------- ring light de influenciador ---------- */
export const RingLight: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.6, 0]} material={sm("#222", 0.5)}>
      <cylinderGeometry args={[0.02, 0.02, 1.2, 6]} />
    </mesh>
    <mesh position={[0, 1.3, 0]} material={sm("#ffffff", 0.2, {emissive: "#ffffff", emissiveIntensity: 1.5})}>
      <torusGeometry args={[0.25, 0.03, 8, 24]} />
    </mesh>
  </group>
);
