"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { QuadraticBezierLine } from "@react-three/drei";
import * as THREE from "three";

const R = 1.6;

function toVec(lat: number, lon: number, r = R) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

export const PLACES = {
  brasil: { lat: -23.5, lon: -46.6, label: "Brasil" },
  marrocos: { lat: 31.6, lon: -8, label: "Marrocos" },
  dubai: { lat: 25.2, lon: 55.3, label: "Dubai" },
};

function Marker({ pos, main = false }: { pos: THREE.Vector3; main?: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const quat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()),
    [pos],
  );
  useFrame((s) => {
    if (!ring.current) return;
    const t = (s.clock.elapsedTime * 0.8 + (main ? 0.5 : 0)) % 1;
    ring.current.scale.setScalar(1 + t * 2.5);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - t;
  });
  return (
    <group position={pos} quaternion={quat}>
      <mesh>
        <sphereGeometry args={[main ? 0.055 : 0.045, 16, 16]} />
        <meshBasicMaterial color={main ? "#ffffff" : "#f5d394"} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.06, 0.075, 40]} />
        <meshBasicMaterial color="#e2b25c" transparent toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Arc({ from, to }: { from: THREE.Vector3; to: THREE.Vector3 }) {
  const ref = useRef<{ material: { dashOffset: number } }>(null);
  const mid = useMemo(
    () => from.clone().add(to).normalize().multiplyScalar(R * 1.55),
    [from, to],
  );
  useFrame((_, dt) => {
    if (ref.current) ref.current.material.dashOffset -= dt * 0.6;
  });
  return (
    <QuadraticBezierLine
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      start={from}
      end={to}
      mid={mid}
      color="#e2b25c"
      lineWidth={1.6}
      dashed
      dashSize={0.12}
      gapSize={0.06}
      transparent
      opacity={0.95}
    />
  );
}

function Globe() {
  const group = useRef<THREE.Group>(null);
  const dots = useMemo(() => {
    const n = 2600;
    const arr = new Float32Array(n * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const rr = Math.sqrt(1 - y * y);
      const th = golden * i;
      arr[i * 3] = Math.cos(th) * rr * R;
      arr[i * 3 + 1] = y * R;
      arr[i * 3 + 2] = Math.sin(th) * rr * R;
    }
    return arr;
  }, []);

  const p = useMemo(
    () => ({
      brasil: toVec(PLACES.brasil.lat, PLACES.brasil.lon, R * 1.01),
      marrocos: toVec(PLACES.marrocos.lat, PLACES.marrocos.lon, R * 1.01),
      dubai: toVec(PLACES.dubai.lat, PLACES.dubai.lon, R * 1.01),
    }),
    [],
  );

  // Rotação base que deixa o Atlântico (lon ≈ 5°) virado para a câmera.
  const base = Math.PI / 2 - THREE.MathUtils.degToRad(5 + 180);

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    const target = base + Math.sin(s.clock.elapsedTime * 0.25) * 0.45 + s.pointer.x * 0.35;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, target, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.25 - s.pointer.y * 0.15, 3, dt);
  });

  return (
    <group ref={group} rotation={[0.25, base, 0]}>
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 64]} />
        <meshBasicMaterial color="#0d0d0f" />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dots, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.018} color="#8a7a5c" sizeAttenuation transparent opacity={0.75} />
      </points>
      <mesh>
        <sphereGeometry args={[R * 1.12, 64, 64]} />
        <meshBasicMaterial color="#e2b25c" transparent opacity={0.04} side={THREE.BackSide} />
      </mesh>
      <Marker pos={p.brasil} main />
      <Marker pos={p.marrocos} />
      <Marker pos={p.dubai} />
      <Arc from={p.brasil} to={p.marrocos} />
      <Arc from={p.brasil} to={p.dubai} />
    </group>
  );
}

export default function GlobeScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
    >
      <Globe />
    </Canvas>
  );
}
