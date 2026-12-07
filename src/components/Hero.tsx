"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowRight, ChevronDown, Trophy } from "lucide-react";
import { Button } from "./ui";
import { Hero3D } from "./three/Lazy";

const ease = [0.16, 1, 0.3, 1] as const;

const lines: { t: string; gold?: boolean }[] = [
  { t: "Transforma" },
  { t: "clientes pequenos" },
  { t: "em grandes negócios.", gold: true },
];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section id="topo" ref={ref} className="relative overflow-hidden lg:min-h-[100svh]">
      {/* poeira dourada + triângulos (3D) */}
      <Hero3D className="absolute inset-0" />

      {/* Retrato — desktop */}
      <motion.div
        initial={{ opacity: 0, x: 120, rotateY: -25, filter: "blur(12px)" }}
        animate={{ opacity: 1, x: 0, rotateY: 0, filter: "blur(0px)" }}
        transition={{ duration: 1.6, delay: 0.2, ease }}
        style={{ y: photoY, scale: photoScale, transformPerspective: 1400 }}
        className="pointer-events-none absolute bottom-0 right-0 top-0 hidden w-[48%] max-w-[760px] lg:block"
      >
        <Image
          src="/fotos/leo-hero.jpg"
          alt="Leonardo Santos sorrindo durante uma palestra, com microfone headset e blazer escuro"
          fill
          priority
          sizes="48vw"
          className="object-cover object-[60%_15%] [mask-image:linear-gradient(to_right,transparent,black_35%),linear-gradient(to_top,transparent,black_25%)] [mask-composite:intersect]"
        />
      </motion.div>

      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative mx-auto flex max-w-6xl flex-col px-6 pt-32 md:pt-40 lg:min-h-[100svh] lg:justify-center lg:pt-24"
      >
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="text-xs font-semibold uppercase tracking-[0.22em] text-gold"
        >
          Conselheiro comercial · Campeão mundial de vendas P&G
        </motion.p>

        <h1 className="mt-6 max-w-3xl font-display text-[clamp(2.9rem,7.2vw,6.3rem)] leading-[0.95]" style={{ perspective: 900 }}>
          {lines.map(({ t, gold }, i) => (
            <span key={t} className="block overflow-hidden pb-[0.1em]">
              <motion.span
                className={`block ${gold ? "text-gold-gradient" : ""}`}
                initial={{ y: "110%", rotateX: -70, opacity: 0 }}
                animate={{ y: 0, rotateX: 0, opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.15 + i * 0.12, ease }}
                style={{ transformOrigin: "50% 100%" }}
              >
                {t}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease }}
          className="mt-8 max-w-xl text-lg leading-relaxed text-mute"
        >
          <strong className="font-semibold text-paper">Leonardo Santos</strong> não apenas atingiu grandes
          resultados. Ele desenvolveu <span className="text-paper">negócios, pessoas e equipes</span> para que
          grandes resultados acontecessem — e agora faz isso lado a lado com quem decide na sua empresa.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.75, ease }}
          className="mt-10 flex flex-wrap gap-3"
        >
          <Button href="#contato">
            Quero isso na minha empresa
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Button>
          <Button href="#diferencial" variant="ghost">
            Ver como funciona
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.95, ease }}
          className="mt-12 flex flex-wrap gap-x-8 gap-y-4 text-sm"
        >
          {[
            ["+25 anos", "desenvolvendo mercados"],
            ["11 grandes marcas", "nacionais e internacionais"],
            ["Campeão mundial", "de vendas pela P&G"],
          ].map(([a, b]) => (
            <div key={a} className="border-l border-gold/40 pl-3">
              <p className="font-display text-2xl text-paper">{a}</p>
              <p className="text-mute">{b}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Retrato — mobile */}
      <motion.div
        initial={{ opacity: 0, y: 60, rotateX: 20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.2, delay: 0.5, ease }}
        style={{ transformPerspective: 1200 }}
        className="relative mt-6 h-[520px] lg:hidden"
      >
        <Image
          src="/fotos/leo-hero.jpg"
          alt="Leonardo Santos sorrindo durante uma palestra"
          fill
          sizes="100vw"
          className="object-cover object-[70%_10%] [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_75%,transparent)]"
        />
        <div className="absolute bottom-10 left-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-2/70 p-3 pr-5 backdrop-blur-md">
          <span className="grid size-10 place-items-center rounded-xl bg-gold text-ink">
            <Trophy className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold">Campeão mundial de vendas</span>
            <span className="block text-xs text-mute">Procter & Gamble · Dubai</span>
          </span>
        </div>
      </motion.div>

      <motion.a
        href="#desafios"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ opacity: { delay: 1.4 }, y: { repeat: Infinity, duration: 2 } }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-1 text-xs text-white/40 lg:flex"
        aria-label="Rolar para a próxima seção"
      >
        role <ChevronDown className="size-4" />
      </motion.a>
    </section>
  );
}
