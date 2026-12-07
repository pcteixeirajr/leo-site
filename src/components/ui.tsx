"use client";

import {
  motion,
  useMotionTemplate,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type TargetAndTransition,
} from "motion/react";
import { useRef, type ReactNode } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Entradas 3D ao rolar a página: cada bloco "voa" de dentro da tela,
 * com perspectiva, rotação e desfoque, até se encaixar no lugar.
 */
const FLY: Record<string, TargetAndTransition> = {
  rise: { opacity: 0, y: 140, rotateX: 38, scale: 0.9, filter: "blur(12px)" },
  left: { opacity: 0, x: -180, rotateY: 38, rotateZ: -3, filter: "blur(10px)" },
  right: { opacity: 0, x: 180, rotateY: -38, rotateZ: 3, filter: "blur(10px)" },
  depth: { opacity: 0, scale: 0.55, rotateX: 22, y: 60, filter: "blur(16px)" },
  flip: { opacity: 0, rotateX: -95, y: 40, filter: "blur(6px)" },
  swing: { opacity: 0, rotateY: 75, x: 60, filter: "blur(8px)" },
};
export type Fly = keyof typeof FLY;

export function Reveal({
  children,
  delay = 0,
  fly = "rise",
  duration = 1.1,
  style,
  ...rest
}: { children: ReactNode; delay?: number; fly?: Fly; duration?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={FLY[fly]}
      whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration, delay, ease }}
      style={{ transformPerspective: 1200, transformOrigin: fly === "flip" ? "50% 0%" : "50% 50%", ...style }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Título que entra palavra por palavra, girando em 3D. */
export function FlyWords({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  // O gatilho de visibilidade fica no elemento pai: as palavras começam escondidas
  // pela máscara (overflow-hidden), então elas mesmas nunca seriam "vistas".
  return (
    <motion.span
      className={className}
      style={{ perspective: 900 }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
    >
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "105%", rotateX: -80, opacity: 0 },
              show: { y: 0, rotateX: 0, opacity: 1, transition: { duration: 0.9, delay: delay + i * 0.06, ease } },
            }}
            style={{ transformOrigin: "50% 100%" }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/** Imagem com "cortina" + zoom ao entrar e parallax suave ao rolar. */
export function RevealImage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      initial={{ clipPath: "inset(18% 18% 18% 18% round 2rem)", rotateX: 18, opacity: 0 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 2rem)", rotateX: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.3, ease }}
      style={{ transformPerspective: 1200 }}
    >
      <motion.div className="absolute -inset-y-[8%] inset-x-0" style={{ y }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Card com inclinação 3D que acompanha o cursor. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const rx = useSpring(0, { stiffness: 200, damping: 18 });
  const ry = useSpring(0, { stiffness: 200, damping: 18 });
  const gx = useSpring(50, { stiffness: 200, damping: 25 });
  const gy = useSpring(50, { stiffness: 200, damping: 25 });
  const glare = useMotionTemplate`radial-gradient(400px circle at ${gx}% ${gy}%, rgb(226 178 92 / 0.16), transparent 60%)`;

  return (
    <div className={`[perspective:1000px] ${className}`}>
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry.set((px - 0.5) * 14);
          rx.set((0.5 - py) * 14);
          gx.set(px * 100);
          gy.set(py * 100);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
        className="relative h-full"
      >
        {children}
        <motion.div style={{ background: glare }} className="pointer-events-none absolute inset-0 rounded-3xl" />
      </motion.div>
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold">
      <span className="size-1.5 rounded-full bg-gold shadow-[0_0_12px_var(--color-gold)]" />
      {children}
    </span>
  );
}

export function SectionTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.h2
      initial={{ opacity: 0, rotateX: -70, y: 50, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.1, ease }}
      style={{ transformPerspective: 1000, transformOrigin: "50% 100%" }}
      className={`mt-6 text-balance font-display text-5xl leading-[0.98] md:text-7xl ${className}`}
    >
      {children}
    </motion.h2>
  );
}

export function Button({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
}) {
  const base =
    "group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";
  const styles =
    variant === "primary"
      ? "bg-gold text-ink hover:bg-gold-2 shadow-[0_10px_40px_-10px_var(--color-gold)] hover:-translate-y-0.5"
      : "border border-white/15 text-paper hover:border-white/40 hover:bg-white/5";
  return (
    <a href={href} className={`${base} ${styles}`}>
      {children}
    </a>
  );
}
