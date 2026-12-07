"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { PALETTE, Shards } from "./shared";

/**
 * "Do pequeno ao grande": ~7 mil partículas começam como uma pequena semente
 * (o cliente pequeno) e, conforme a pessoa rola a página, se expandem até formar
 * o troféu (o grande negócio). O progresso vem do scroll da seção #diferencial.
 */

const PROFILE: [number, number][] = [
  [0, -1.32], [0.72, -1.32], [0.74, -1.12], [0.6, -1.08], [0.56, -0.98],
  [0.62, -0.94], [0.62, -0.86], [0.2, -0.78], [0.13, -0.55], [0.11, -0.3], [0.14, -0.12],
  [0.24, -0.04], [0.32, 0.08], [0.56, 0.28], [0.74, 0.62], [0.84, 1.02], [0.9, 1.32],
];

const COUNT = 7000;
const TRACK_ID = "diferencial";

type Data = {
  home: Float32Array;
  normal: Float32Array;
  seed: Float32Array;
  disp: Float32Array;
  rot: Float32Array;
  spin: Float32Array;
  scale: Float32Array;
  delay: Float32Array;
  colors: THREE.Color[];
};

function build(count: number): Data {
  const handleL = new THREE.TorusGeometry(0.32, 0.055, 12, 48, Math.PI);
  handleL.rotateZ(Math.PI / 2);
  handleL.translate(-0.78, 0.74, 0);
  const handleR = new THREE.TorusGeometry(0.32, 0.055, 12, 48, Math.PI);
  handleR.rotateZ(-Math.PI / 2);
  handleR.translate(0.78, 0.74, 0);
  const plinth = new THREE.CylinderGeometry(0.95, 1.02, 0.5, 64);
  plinth.translate(0, -1.6, 0);
  const gem = new THREE.OctahedronGeometry(0.22);
  gem.translate(0, 1.85, 0);

  const parts: [THREE.BufferGeometry, number][] = [
    [new THREE.LatheGeometry(PROFILE.map(([x, y]) => new THREE.Vector2(x, y)), 64), 0.6],
    [handleL, 0.07],
    [handleR, 0.07],
    [plinth, 0.2],
    [gem, 0.06],
  ];

  const home = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  let i = 0;
  parts.forEach(([geo, w], idx) => {
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
    const amount = idx === parts.length - 1 ? count - i : Math.round(count * w);
    for (let k = 0; k < amount && i < count; k++, i++) {
      sampler.sample(p, n);
      home.set([p.x, p.y, p.z], i * 3);
      normal.set([n.x, n.y, n.z], i * 3);
    }
    geo.dispose();
  });

  // Semente: pequena esfera densa, na base do futuro troféu
  const seed = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  for (let k = 0; k < count; k++) {
    const r = 0.28 * Math.cbrt(Math.random());
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    seed.set([r * Math.sin(ph) * Math.cos(th), -1.0 + r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], k * 3);
    // partículas da base saem primeiro, as do topo por último (crescimento de baixo para cima)
    delay[k] = Math.min(Math.max((home[k * 3 + 1] + 1.9) / 4.2, 0), 1) * 0.45 + Math.random() * 0.1;
  }

  return {
    home,
    normal,
    seed,
    disp: new Float32Array(count * 3),
    rot: new Float32Array(count * 3).map(() => Math.random() * Math.PI * 2),
    spin: new Float32Array(count).map(() => (Math.random() - 0.5) * 1.2),
    scale: new Float32Array(count).map(() => 0.012 + Math.random() ** 3 * 0.034),
    delay,
    colors: Array.from({ length: count }, () => new THREE.Color(PALETTE[(Math.random() * PALETTE.length) | 0])),
  };
}

function scrollProgress() {
  const el = document.getElementById(TRACK_ID);
  if (!el) return 1;
  const r = el.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  return total <= 0 ? 1 : Math.min(Math.max(-r.top / total, 0), 1);
}

const dummy = new THREE.Object3D();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const hit = new THREE.Vector3();
const local = new THREE.Vector3();

function Particles() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const dataRef = useRef<Data | null>(null);
  const prog = useRef(0);
  const tri = useMemo(() => new THREE.CircleGeometry(1, 3), []);
  const { size, viewport } = useThree();

  const wide = size.width >= 1024;
  // desktop: troféu à direita do texto; mobile: centralizado, ocupando a parte de baixo do canvas
  const s = (viewport.height * (wide ? 0.7 : 0.8)) / 3.6;
  const x = wide ? Math.min(viewport.width * 0.2, 3) : 0;

  useFrame((state, dt) => {
    const m = mesh.current;
    const g = group.current;
    if (!m || !g) return;
    if (!dataRef.current) {
      dataRef.current = build(COUNT);
      dataRef.current.colors.forEach((c, i) => m.setColorAt(i, c));
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    const d = dataRef.current;
    const t = state.clock.elapsedTime;

    // progresso suavizado (o scroll "puxa" o crescimento)
    prog.current = THREE.MathUtils.damp(prog.current, scrollProgress(), 4, dt);
    const P = prog.current;

    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, t * 0.2 + state.pointer.x * 0.35 + P * Math.PI, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -state.pointer.y * 0.12, 3, dt);

    plane.constant = -g.position.z;
    state.raycaster.setFromCamera(state.pointer, state.camera);
    const hasHit = state.raycaster.ray.intersectPlane(plane, hit) !== null;
    if (hasHit) {
      local.copy(hit);
      g.worldToLocal(local);
    }

    const R = 0.7;
    const decay = Math.exp(-3.5 * Math.min(dt, 0.1));
    const pulse = 1 + Math.sin(t * 2.2) * 0.06 * (1 - P);
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3;
      const local01 = Math.min(Math.max((P * 1.15 - d.delay[i]) / 0.5, 0), 1);
      const e = local01 * local01 * (3 - 2 * local01);
      const breathe = Math.sin(t * 1.6 + i * 0.37) * 0.02 * e;

      const sx = d.seed[j] * pulse;
      const sy = -1 + (d.seed[j + 1] + 1) * pulse;
      const sz = d.seed[j + 2] * pulse;
      let px = sx + (d.home[j] + d.normal[j] * breathe - sx) * e;
      let py = sy + (d.home[j + 1] + d.normal[j + 1] * breathe - sy) * e;
      let pz = sz + (d.home[j + 2] + d.normal[j + 2] * breathe - sz) * e;

      d.disp[j] *= decay;
      d.disp[j + 1] *= decay;
      d.disp[j + 2] *= decay;
      if (hasHit) {
        const dx = px + d.disp[j] - local.x;
        const dy = py + d.disp[j + 1] - local.y;
        const dz = pz + d.disp[j + 2] - local.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < R * R) {
          const dist = Math.sqrt(d2) || 0.0001;
          const f = (1 - dist / R) * 6 * Math.min(dt, 0.05);
          d.disp[j] += (dx / dist + d.normal[j]) * f;
          d.disp[j + 1] += (dy / dist + d.normal[j + 1]) * f;
          d.disp[j + 2] += (dz / dist + d.normal[j + 2]) * f;
        }
      }
      px += d.disp[j];
      py += d.disp[j + 1];
      pz += d.disp[j + 2];

      dummy.position.set(px, py, pz);
      dummy.rotation.set(d.rot[j] + t * d.spin[i], d.rot[j + 1] + t * d.spin[i] * 0.7, d.rot[j + 2]);
      dummy.scale.setScalar(d.scale[i] * (0.55 + 0.45 * e));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} position={[x, 0.05, 0]} scale={s}>
      <instancedMesh ref={mesh} args={[tri, undefined, COUNT]} frustumCulled={false}>
        <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} transparent opacity={0.95} />
      </instancedMesh>
    </group>
  );
}

export default function GrowthScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
    >
      <Shards count={30} opacity={0.22} />
      <Particles />
    </Canvas>
  );
}
