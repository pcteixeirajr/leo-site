"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useTransform } from "motion/react";

type Photo = { src: string; alt: string };

/**
 * Carrossel em anel 3D: as fotos ficam dispostas num cilindro que gira sozinho.
 * Dá para arrastar; passar o mouse desacelera.
 */
export default function Carousel3D({ photos }: { photos: Photo[] }) {
  const rot = useMotionValue(0);
  const [slow, setSlow] = useState(false);
  const n = photos.length;
  const angle = 360 / n;

  useAnimationFrame((_, delta) => {
    rot.set(rot.get() - delta * (slow ? 0.004 : 0.012));
  });
  const transform = useTransform(rot, (r) => `translateZ(calc(var(--r) * -1)) rotateY(${r}deg)`);

  return (
    <div
      className="relative mx-auto h-[380px] w-full touch-pan-y select-none [--h:300px] [--r:340px] [--w:200px] [perspective:1400px] md:h-[520px] md:[--h:400px] md:[--r:560px] md:[--w:280px]"
      onPointerEnter={() => setSlow(true)}
      onPointerLeave={() => setSlow(false)}
    >
      <motion.div
        className="absolute left-1/2 top-1/2 h-[var(--h)] w-[var(--w)] -translate-x-1/2 -translate-y-1/2 cursor-grab [transform-style:preserve-3d] active:cursor-grabbing"
        style={{ transform }}
        onPan={(_, info) => rot.set(rot.get() + info.delta.x * 0.25)}
      >
        {photos.map((p, i) => (
          <figure
            key={p.src}
            className="absolute inset-0 overflow-hidden rounded-3xl border border-white/10 bg-ink-2 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]"
            style={{ transform: `rotateY(${i * angle}deg) translateZ(var(--r))` }}
          >
            <Image src={p.src} alt={p.alt} fill sizes="280px" className="pointer-events-none object-cover" draggable={false} />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          </figure>
        ))}
      </motion.div>
    </div>
  );
}
