"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const PALETTE = ["#f5d394", "#e2b25c", "#ffcf6b", "#c9772f", "#ffffff", "#b98a3e", "#fff1cf"];

type Shard = { p: [number, number, number]; r: number; s: number; c: string; v: number };

function buildShards(n: number, spreadX: number): Shard[] {
  return Array.from({ length: n }, () => ({
    p: [(Math.random() - 0.35) * spreadX, (Math.random() - 0.5) * 12, -4 - Math.random() * 8],
    r: Math.random() * Math.PI,
    s: 0.1 + Math.random() * 0.3,
    c: PALETTE[(Math.random() * PALETTE.length) | 0],
    v: (Math.random() - 0.5) * 0.6,
  }));
}

/** Triângulos vazados flutuando ao fundo, com parallax do ponteiro. */
export function Shards({ count = 46, spreadX = 24, opacity = 0.32 }: { count?: number; spreadX?: number; opacity?: number }) {
  const group = useRef<THREE.Group>(null);
  const shards = useMemo(() => buildShards(count, spreadX), [count, spreadX]);
  const ring = useMemo(() => new THREE.RingGeometry(0.82, 1, 3, 1), []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    g.position.x = THREE.MathUtils.damp(g.position.x, state.pointer.x * 0.5, 2, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, state.pointer.y * 0.3 + window.scrollY * 0.0015, 2, dt);
    g.children.forEach((c, i) => {
      c.rotation.z += shards[i].v * dt;
      c.rotation.x += shards[i].v * dt * 0.5;
    });
  });

  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <mesh key={i} geometry={ring} position={s.p} rotation={[0, 0, s.r]} scale={s.s}>
          <meshBasicMaterial color={s.c} transparent opacity={opacity} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
