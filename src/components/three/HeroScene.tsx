"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Shards } from "./shared";

/** Poeira dourada que orbita lentamente atrás do retrato. */
function GoldDust() {
  const g = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    if (!g.current) return;
    g.current.rotation.y += dt * 0.05;
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, s.pointer.y * 0.15, 2, dt);
  });
  return (
    <group ref={g} position={[2.6, 0, -1]}>
      <Sparkles count={160} scale={[6, 7, 4]} size={3} speed={0.3} color="#f5d394" opacity={0.9} />
      <Sparkles count={80} scale={[8, 8, 6]} size={5} speed={0.2} color="#c9772f" opacity={0.6} />
    </group>
  );
}

export default function HeroScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
    >
      <Shards count={40} />
      <GoldDust />
    </Canvas>
  );
}
