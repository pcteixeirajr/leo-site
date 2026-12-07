"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  Check,
  Compass,
  Crown,
  GitBranch,
  Handshake,
  LineChart,
  MessageCircle,
  Play,
  Sparkles,
  Sprout,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";
import { Eyebrow, FlyWords, Reveal, RevealImage, SectionTitle, Tilt, type Fly } from "./ui";
import { Globe3D, Growth3D } from "./three/Lazy";
import Carousel3D from "./Carousel3D";
import Select from "./Select";

/** Opcional: número com DDI/DDD, só dígitos (ex.: "5511999999999"). Se vazio, o formulário usa e-mail. */
const WHATSAPP_NUMBER = "";
/** Canal de contato publicado no site original. */
const CONTACT_EMAIL = "atendimento@cnxsolucoes.com.br";

const wrap = "mx-auto max-w-6xl px-6";

/* ───────────────────────── 1. Você se reconhece? ───────────────────────── */
export function Desafios() {
  const pains = [
    "Sua carteira tem muitos clientes pequenos — e eles nunca crescem.",
    "O time se esforça, mas o resultado oscila todo mês.",
    "As vendas dependem de dois ou três vendedores estrela.",
    "O mercado parece retraído e a concorrência só aperta.",
    "As negociações que mais pesam ficam todas nas suas costas.",
    "Ninguém sabe dizer com clareza por que um mês foi bom e o outro não.",
  ];
  return (
    <section id="desafios" className="relative py-32">
      <div className={wrap}>
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <Reveal fly="left">
              <Eyebrow>Você se reconhece?</Eyebrow>
            </Reveal>
            <SectionTitle>
              O problema não é esforço. <span className="text-mute">É direção.</span>
            </SectionTitle>
          </div>
          <Reveal fly="right" delay={0.1}>
            <p className="text-lg leading-relaxed text-mute">
              Quem compra o Leo não está comprando um currículo. Está comprando a solução para cenários como
              estes — que ele já resolveu dentro de grandes indústrias.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pains.map((p, i) => (
            <Reveal key={p} fly={(["flip", "rise", "depth"] as Fly[])[i % 3]} delay={(i % 3) * 0.1}>
              <div className="card group flex h-full items-start gap-4 p-7 transition hover:border-gold/40">
                <span className="mt-1 font-display text-sm text-gold">0{i + 1}</span>
                <p className="text-lg leading-snug text-paper/90">{p}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 2. Diferencial (3D com scroll) ───────────────────────── */
const steps = [
  {
    k: "01",
    t: "O cliente pequeno",
    d: "Onde a maioria enxerga um cliente sem potencial — ou um mercado retraído — ele enxerga uma oportunidade que ninguém desenvolveu.",
    icon: Sprout,
  },
  {
    k: "02",
    t: "O desenvolvimento",
    d: "Entende o negócio do cliente, amplia o mix, constrói relacionamento e cria motivos reais para ele comprar mais e melhor.",
    icon: TrendingUp,
  },
  {
    k: "03",
    t: "O grande negócio",
    d: "O cliente cresce, a conta cresce — e a operação passa a se sustentar com processo, equipe preparada e previsibilidade.",
    icon: Trophy,
  },
];

function Step({ i, progress }: { i: number; progress: MotionValue<number> }) {
  // Faixas sempre dentro de 0–1 e crescentes (exigência das animações aceleradas por scroll).
  const ranges: Record<number, { input: number[]; opacity: number[]; y: number[]; rot: number[] }> = {
    0: { input: [0, 0.28, 0.36], opacity: [1, 1, 0], y: [0, 0, -60], rot: [0, 0, 30] },
    1: { input: [0.28, 0.36, 0.62, 0.7], opacity: [0, 1, 1, 0], y: [60, 0, 0, -60], rot: [-50, 0, 0, 30] },
    2: { input: [0.62, 0.7, 1], opacity: [0, 1, 1], y: [60, 0, 0], rot: [-50, 0, 0] },
  };
  const r = ranges[i];
  const opacity = useTransform(progress, r.input, r.opacity);
  const y = useTransform(progress, r.input, r.y);
  const rotateX = useTransform(progress, r.input, r.rot);
  const s = steps[i];
  const Icon = s.icon;
  return (
    <motion.div style={{ opacity, y, rotateX, transformPerspective: 900 }} className="absolute inset-0">
      <div className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-gold text-ink">
          <Icon className="size-6" />
        </span>
        <span className="font-display text-sm text-gold">Etapa {s.k}</span>
      </div>
      <h3 className="mt-4 font-display text-3xl md:mt-6 md:text-5xl">{s.t}</h3>
      <p className="mt-3 max-w-md leading-relaxed text-mute md:mt-4 md:text-lg">{s.d}</p>
    </motion.div>
  );
}

export function Diferencial() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const label = useTransform(scrollYProgress, (v): string => (v < 0.34 ? "Cliente pequeno" : v < 0.67 ? "Em desenvolvimento" : "Grande negócio"));

  return (
    <section id="diferencial" ref={ref} className="relative h-[330vh] border-t border-line bg-ink-2">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="glow pointer-events-none absolute right-0 top-1/4 h-[600px] w-[800px]" />
        <Growth3D className="absolute inset-0 max-lg:top-[60%]" />

        <div className={`${wrap} relative flex h-full flex-col justify-start pt-24 lg:justify-center lg:pt-0`}>
          <Reveal fly="left">
            <Eyebrow>O diferencial</Eyebrow>
          </Reveal>
          <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1] md:text-6xl">
            <FlyWords text="Do pequeno cliente ao" /><FlyWords text="grande negócio." className="text-gold-gradient" delay={0.25} />
          </h2>

          <div className="relative mt-6 h-[210px] max-w-lg md:mt-10 md:h-[250px]">
            {steps.map((_, i) => (
              <Step key={i} i={i} progress={scrollYProgress} />
            ))}
          </div>

          <div className="mt-4 max-w-sm">
            <div className="flex justify-between text-xs uppercase tracking-[0.18em] text-mute">
              <span>Pequeno</span>
              <motion.span className="text-gold">{label}</motion.span>
              <span>Grande</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div style={{ width: bar }} className="h-full rounded-full bg-gradient-to-r from-ember via-gold to-gold-2" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 3. Manifesto (palavras acendem com o scroll) ───────────────────────── */
function Word({ w, i, n, progress }: { w: string; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n;
  const opacity = useTransform(progress, [start, start + 1 / n], [0.15, 1]);
  const gold = ["negócios,", "pessoas", "equipes"].includes(w);
  return (
    <motion.span style={{ opacity }} className={gold ? "text-gold-gradient" : ""}>
      {w}{" "}
    </motion.span>
  );
}

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const text =
    "Leonardo não apenas atingiu grandes resultados. Ele desenvolveu negócios, pessoas e equipes para que grandes resultados acontecessem.";
  const words = text.split(" ");
  return (
    <section className="relative overflow-hidden py-32">
      <div className={`${wrap} grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]`}>
        <Reveal fly="swing">
          <Tilt>
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] border border-white/10">
              <Image src="/fotos/leo-retrato.jpg" alt="Retrato de Leonardo Santos de terno escuro" fill sizes="(min-width: 1024px) 26rem, 90vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              <p className="absolute bottom-6 left-6 text-sm text-mute">
                <span className="block font-display text-2xl text-paper">Leonardo Santos</span>
                Conselheiro comercial
              </p>
            </div>
          </Tilt>
        </Reveal>
        <div ref={ref}>
          <p className="font-display text-4xl leading-[1.12] md:text-[3.4rem]">
            {words.map((w, i) => (
              <Word key={i} w={w} i={i} n={words.length} progress={scrollYProgress} />
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 4. O que muda na sua empresa ───────────────────────── */
export function Ganhos() {
  const items = [
    { icon: TrendingUp, t: "Clientes pequenos viram grandes contas", d: "Desenvolvimento ativo da carteira: mix, giro, relacionamento e plano de crescimento por cliente.", big: true },
    { icon: Target, t: "Mercados retraídos voltam a vender", d: "Leitura de cenário para achar a oportunidade onde o mercado só vê dificuldade." },
    { icon: Users, t: "Equipe que vende sem depender de você", d: "Método, rotina e critério — o resultado deixa de depender de talentos isolados." },
    { icon: Compass, t: "Líderes que decidem melhor", d: "Liderança comercial preparada para orientar a execução e desenvolver o time." },
    { icon: LineChart, t: "Mais margem e previsibilidade", d: "Processo claro, indicadores certos e crescimento que se repete." },
    { icon: Handshake, t: "Um par nas negociações críticas", d: "Apoio direto nas negociações e decisões que mudam o rumo do ano." },
  ];
  return (
    <section id="resultados" className="border-t border-line py-32">
      <div className={wrap}>
        <div className="max-w-3xl">
          <Reveal fly="left">
            <Eyebrow>O que muda na sua empresa</Eyebrow>
          </Reveal>
          <SectionTitle>
            Você não contrata um currículo. <span className="text-gold-gradient">Contrata o resultado.</span>
          </SectionTitle>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, t, d, big }, i) => (
            <Reveal
              key={t}
              fly={(["left", "depth", "right"] as Fly[])[i % 3]}
              delay={(i % 3) * 0.08}
              className={big ? "md:col-span-2 lg:row-span-2 lg:col-span-1" : ""}
            >
              <Tilt className="h-full">
                <div className={`card relative h-full overflow-hidden p-8 ${big ? "min-h-[420px]" : ""}`}>
                  {big && (
                    <>
                      <Image src="/fotos/resultados.jpg" alt="Leonardo apresentando resultados em uma reunião" fill sizes="(min-width: 1024px) 24rem, 90vw" className="object-cover opacity-40" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/10" />
                    </>
                  )}
                  <div className={`relative ${big ? "flex h-full flex-col justify-end" : ""}`}>
                    <span className="inline-grid size-14 place-items-center rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/25 to-transparent [transform:translateZ(40px)]">
                      <Icon className="size-6 text-gold" />
                    </span>
                    <h3 className={`mt-8 font-display ${big ? "text-4xl" : "text-2xl"}`}>{t}</h3>
                    <p className="mt-2 text-mute">{d}</p>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 5. Como ele entra na sua empresa ───────────────────────── */
export function Atuacao() {
  const offers = [
    {
      t: "Conselheiro comercial",
      who: "Para donos e diretores que querem um par experiente nas decisões comerciais.",
      items: ["Decisões e negociações críticas", "Leitura de mercado e de carteira", "Presença recorrente, ao lado da diretoria"],
      img: "/fotos/entrevista.jpg",
      alt: "Leonardo em conversa durante uma entrevista",
    },
    {
      t: "Consultoria comercial",
      who: "Para empresas que precisam estruturar ou destravar a área de vendas.",
      items: ["Diagnóstico profundo da área comercial", "Processo de vendas e indicadores", "Expansão de mercado e abertura de clientes"],
      img: "/fotos/leo-cafe.jpg",
      alt: "Leonardo trabalhando no notebook em um café",
    },
    {
      t: "Equipes e lideranças",
      who: "Para times que precisam de direção, método e mentalidade vencedora.",
      items: ["Método Vendas Assertivas", "Treinamentos e workshops", "Mentoria de líderes comerciais"],
      img: "/fotos/workshop-sentado.jpg",
      alt: "Leonardo conduzindo um workshop sentado na beira do palco",
    },
    {
      t: "Palestras e convenções",
      who: "Para convenções de vendas, kick-offs e eventos corporativos.",
      items: ["Vendas e negociação", "Mentalidade de alta performance", "A história do campeão mundial P&G"],
      img: "/fotos/palco-plateia.jpg",
      alt: "Leonardo palestrando para uma plateia lotada",
    },
  ];
  return (
    <section id="atuacao" className="border-t border-line bg-ink-2 py-32">
      <div className={wrap}>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <Reveal fly="left">
              <Eyebrow>Como ele entra na sua empresa</Eyebrow>
            </Reveal>
            <SectionTitle>
              Lado a lado com <span className="text-gold-gradient">quem decide.</span>
            </SectionTitle>
          </div>
          <Reveal fly="right">
            <p className="text-lg leading-relaxed text-mute">
              Do conselho estratégico com a diretoria ao palco da sua convenção: o formato muda, o objetivo é o
              mesmo — fazer sua operação vender mais, melhor e de forma consistente.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {offers.map((o, i) => (
            <Reveal key={o.t} fly={i % 2 ? "right" : "left"} delay={0.05 * i}>
              <Tilt className="h-full">
                <article className="card group h-full overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image src={o.img} alt={o.alt} fill sizes="(min-width: 768px) 36rem, 90vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 rounded-full bg-ink/70 px-3 py-1 font-display text-xs text-gold backdrop-blur">0{i + 1}</span>
                  </div>
                  <div className="p-7">
                    <h3 className="font-display text-3xl">{o.t}</h3>
                    <p className="mt-2 text-mute">{o.who}</p>
                    <ul className="mt-5 space-y-2">
                      {o.items.map((it) => (
                        <li key={it} className="flex items-center gap-2.5 text-sm text-paper/90">
                          <Check className="size-4 shrink-0 text-gold" /> {it}
                        </li>
                      ))}
                    </ul>
                    <a href="#contato" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:text-gold-2">
                      Quero esse formato <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                </article>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 6. Prova ───────────────────────── */
const BRANDS = [
  "Procter & Gamble",
  "Unilever",
  "Nestlé",
  "Bauducco",
  "Visconti",
  "Vigor",
  "Leco",
  "Danúbio",
  "Wella Professional",
  "SAF Alimentos",
  "Dawn Foods",
];

export function Prova() {
  const titles = [
    { n: "01", t: "Campeão brasileiro de vendas", place: "Premiação no Marrocos" },
    { n: "02", t: "Bicampeão brasileiro de vendas", place: "Premiação em Dubai" },
    { n: "03", t: "Campeão mundial de vendas", place: "P&G · Dubai", hl: true },
  ];
  const creds = [
    { icon: Star, t: "Best of the Best", d: "Distinção P&G" },
    { icon: Crown, t: "All Star Mundial", d: "Reconhecimento máximo" },
    { icon: Target, t: "Capability", d: "Especialista em vendas" },
    { icon: Sparkles, t: "Neurovendas", d: "Vendas persuasivas" },
    { icon: Brain, t: "Master em PNL", d: "Negociação e influência" },
    { icon: GitBranch, t: "Gestão mental", d: "Decisão e alta performance" },
  ];
  return (
    <section id="prova" className="relative overflow-hidden py-32">
      <div className="glow pointer-events-none absolute left-1/2 top-0 h-[700px] w-[1000px] -translate-x-1/2" />
      <div className={`${wrap} relative text-center`}>
        <Reveal fly="depth">
          <Eyebrow>A prova</Eyebrow>
        </Reveal>
        <SectionTitle className="mx-auto max-w-4xl">
          Ele já fez isso nas <span className="text-gold-gradient">maiores indústrias</span> do país.
        </SectionTitle>
        <Reveal fly="rise" delay={0.1}>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-mute">
            Desenvolvimento de marcas, expansão de mercado, abertura de novos clientes e desenvolvimento de
            negócios — com indústrias nacionais e internacionais.
          </p>
        </Reveal>
      </div>

      <div className="relative mt-14 space-y-4 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <p className="sr-only">Empresas na trajetória: {BRANDS.join(", ")}.</p>
        {[0, 1].map((row) => (
          <div key={row} className="flex w-max gap-4" aria-hidden style={{ animation: `marquee ${row ? 55 : 45}s linear infinite ${row ? "reverse" : ""}` }}>
            {[...BRANDS, ...BRANDS].map((b, i) => (
              <span key={i} className="whitespace-nowrap rounded-full border border-line bg-white/[0.03] px-7 py-4 font-display text-2xl text-white/70 md:text-3xl">
                {b}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className={`${wrap} relative mt-24 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]`}>
        <Reveal fly="depth" className="relative">
          <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <div className="absolute inset-[12%] rounded-full bg-gold/10 blur-3xl" />
            <Globe3D className="absolute inset-0" />
          </div>
          <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-4 text-xs text-mute">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-white" /> Brasil</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-gold-2" /> Marrocos · Dubai</span>
          </div>
        </Reveal>

        <div>
          <Reveal fly="right">
            <p className="text-sm uppercase tracking-[0.2em] text-mute">Reconhecimento nacional e internacional · P&G</p>
          </Reveal>
          <div className="mt-5 space-y-3">
            {titles.map(({ n, t, place, hl }, i) => (
              <Reveal key={n} fly="right" delay={i * 0.1}>
                <div className={`flex items-center gap-5 rounded-3xl border p-6 ${hl ? "border-gold/50 bg-gradient-to-r from-gold/15 via-gold/5 to-transparent" : "border-line"}`}>
                  <span className={`font-display text-4xl ${hl ? "text-gold" : "text-white/25"}`}>{n}</span>
                  <div className="flex-1">
                    <h3 className="font-display text-2xl md:text-3xl">{t}</h3>
                    <p className="text-sm text-mute">{place}</p>
                  </div>
                  {hl && <Trophy className="size-8 shrink-0 text-gold" />}
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal fly="rise" delay={0.2}>
            <p className="mt-6 text-mute">
              Também registrou a <span className="text-paper">maior tonelagem já vista na sua região de atuação</span> e
              conduziu lançamentos e desenvolvimento de marcas no mercado nacional.
            </p>
          </Reveal>
        </div>
      </div>

      <div className={`${wrap} mt-20 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6`}>
        {creds.map(({ icon: Icon, t, d }, i) => (
          <Reveal key={t} fly="flip" delay={i * 0.07}>
            <div className="card h-full p-5 text-left">
              <Icon className="size-5 text-gold" />
              <p className="mt-4 font-display text-lg">{t}</p>
              <p className="text-xs text-mute">{d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── 7. Galeria (carrossel 3D) ───────────────────────── */
export function Galeria() {
  const photos = [
    { src: "/fotos/palco-bracos.jpg", alt: "Leonardo de braços abertos no palco" },
    { src: "/fotos/entrevista-sorriso.jpg", alt: "Leonardo sorrindo durante uma entrevista" },
    { src: "/fotos/palco-kodak.jpg", alt: "Leonardo apresentando o case Kodak" },
    { src: "/fotos/conversa-sofa.jpg", alt: "Leonardo sorrindo em um bate-papo" },
    { src: "/fotos/palco-roxo.jpg", alt: "Leonardo palestrando com microfone sob luz roxa" },
    { src: "/fotos/palestra-vender.jpg", alt: "Leonardo diante do slide Vender não é uma palavra" },
    { src: "/fotos/entrevista-maos.jpg", alt: "Leonardo gesticulando durante entrevista" },
    { src: "/fotos/palco-vencer.jpg", alt: "Leonardo diante do slide sobre a vontade de vencer" },
    { src: "/fotos/palestra-pessoais.jpg", alt: "Leonardo com headset durante uma palestra" },
    { src: "/fotos/conversa-gesto.jpg", alt: "Leonardo explicando durante uma conversa" },
  ];
  return (
    <section className="overflow-hidden border-t border-line bg-ink-2 py-32">
      <div className={`${wrap} text-center`}>
        <Reveal fly="depth">
          <Eyebrow>Em ação</Eyebrow>
        </Reveal>
        <SectionTitle className="mx-auto max-w-4xl">
          No palco, na negociação e <span className="text-gold-gradient">dentro das empresas.</span>
        </SectionTitle>
      </div>
      <Reveal fly="depth" duration={1.6} className="mt-10">
        <Carousel3D photos={photos} />
      </Reveal>
      <p className="mt-2 text-center text-xs text-white/35">arraste para girar</p>
    </section>
  );
}

/* ───────────────────────── 8. Método ───────────────────────── */
export function Metodo() {
  const steps = [
    "Entender o que o cliente realmente pensa, sente e precisa — não só o que ele quer comprar.",
    "Alinhar mentalidade, estratégia e execução comercial.",
    "Desenvolver vendedores e líderes que pensam e decidem em nível de alta performance.",
    "Gerar resultados previsíveis, sustentáveis e escaláveis.",
  ];
  return (
    <section id="metodo" className="relative overflow-hidden py-32">
      <div className={`${wrap} grid gap-16 lg:grid-cols-[0.9fr_1.1fr]`}>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal fly="left">
            <Eyebrow>Criador do método</Eyebrow>
          </Reveal>
          <SectionTitle>
            Vendas <span className="text-gold-gradient">Assertivas.</span>
          </SectionTitle>
          <Reveal fly="left" delay={0.1}>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-mute">
              O método que leva sua equipe além de scripts e técnicas prontas: comportamento, estratégia e
              execução trabalhando juntos.
            </p>
            <div className="mt-10">
              <p className="text-sm uppercase tracking-[0.2em] text-mute">Funciona em todos os níveis de mercado</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["CDBA", "Premium", "Alto padrão"].map((t) => (
                  <span key={t} className="rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <ol className="relative space-y-4 before:absolute before:bottom-8 before:left-[2.1rem] before:top-8 before:w-px before:bg-gradient-to-b before:from-gold before:to-transparent">
          {steps.map((s, i) => (
            <Reveal key={s} fly="swing" delay={i * 0.12}>
              <li className="card relative flex gap-6 p-6 md:p-8">
                <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border border-gold/50 bg-ink font-display text-xl text-gold">
                  {i + 1}
                </span>
                <p className="self-center text-lg leading-relaxed md:text-xl">{s}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── 9. Vídeo ───────────────────────── */
export function Video() {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="video" className="border-t border-line bg-ink-2 py-32">
      <div className={wrap}>
        <div className="text-center">
          <Reveal fly="depth">
            <Eyebrow>Apresentação em vídeo</Eyebrow>
          </Reveal>
          <SectionTitle className="mx-auto max-w-3xl">
            Veja o Leo <span className="text-gold-gradient">em poucos segundos.</span>
          </SectionTitle>
          <Reveal fly="rise" delay={0.1}>
            <p className="mx-auto mt-6 max-w-xl text-lg text-mute">
              Da falta de direção às vendas como função estratégica: trajetória, títulos e como ele atua dentro
              das empresas.
            </p>
          </Reveal>
        </div>
        <RevealImage className="mx-auto mt-14 aspect-video max-w-5xl rounded-[2rem] border border-white/10 bg-black shadow-[0_40px_120px_-30px_rgb(226_178_92/0.35)]">
          {playing ? (
            <video
              src="/assets/apresentacao.mp4"
              autoPlay
              controls
              playsInline
              className="absolute inset-0 size-full object-contain"
              aria-label="Vídeo de apresentação de Leonardo Santos"
            />
          ) : (
            <button onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label="Reproduzir vídeo de apresentação">
              <Image src="/fotos/palco-plateia.jpg" alt="" fill sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-75" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/80 to-ink/10" />
              <span className="absolute left-1/2 top-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-ink transition duration-300 group-hover:scale-110">
                <span className="absolute inset-0 animate-ping rounded-full bg-gold/40" />
                <Play className="relative ml-1 size-8 fill-current" />
              </span>
            </button>
          )}
        </RevealImage>
      </div>
    </section>
  );
}

/* ───────────────────────── 10. Contato ───────────────────────── */
export function Contato() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const msg = `Olá, Leonardo! Sou ${f.get("nome")} (${f.get("cargo")}), da ${f.get("empresa")}.\n\nMeu principal desafio hoje: ${f.get("desafio")}.\n\n${f.get("mensagem") || ""}`.trim();
    if (WHATSAPP_NUMBER) {
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    } else {
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Conversa com Leonardo Santos")}&body=${encodeURIComponent(msg)}`;
    }
    setSent(true);
  }

  const field =
    "w-full rounded-2xl border border-line bg-white/[0.03] px-5 py-4 text-paper placeholder:text-white/30 outline-none transition focus:border-gold/60 focus:bg-white/[0.05]";

  return (
    <section id="contato" className="relative overflow-hidden py-32">
      <div className="glow pointer-events-none absolute bottom-0 left-1/2 h-[700px] w-[1100px] -translate-x-1/2" />
      <div className={`${wrap} relative grid gap-16 lg:grid-cols-2 lg:items-center`}>
        <div>
          <Reveal fly="left">
            <Eyebrow>Próximo passo</Eyebrow>
          </Reveal>
          <SectionTitle>
            Qual cliente seu pode virar <span className="text-gold-gradient">um grande negócio?</span>
          </SectionTitle>
          <Reveal fly="left" delay={0.1}>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-mute">
              Conte o momento da sua empresa. Em uma primeira conversa, o Leo entende o cenário e mostra onde
              está a oportunidade que ainda não foi desenvolvida.
            </p>
            <ul className="mt-6 space-y-2 text-paper/90">
              {["Conversa inicial sem compromisso", "Indicado para donos, diretores e líderes comerciais", "Do conselho estratégico à palestra na sua convenção"].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <Check className="size-4 text-gold" /> {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal fly="right" delay={0.1}>
          <div className="card p-8 md:p-10">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: 0.9, rotateX: -30 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} className="py-12 text-center">
                  <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold text-ink">
                    <MessageCircle className="size-7" />
                  </span>
                  <p className="mt-6 font-display text-3xl">Mensagem pronta!</p>
                  <p className="mt-2 text-mute">
                    Finalize o envio no seu app de e-mail. Se preferir, escreva para{" "}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="text-gold underline underline-offset-4">{CONTACT_EMAIL}</a>.
                  </p>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={onSubmit} exit={{ opacity: 0 }} className="space-y-4">
                  <p className="font-display text-3xl">Agende uma conversa</p>
                  <p className="!mt-1 text-sm text-mute">Leva 30 segundos.</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="sr-only">Seu nome</span>
                      <input name="nome" required placeholder="Seu nome" className={field} autoComplete="name" />
                    </label>
                    <label className="block">
                      <span className="sr-only">Empresa</span>
                      <input name="empresa" required placeholder="Empresa" className={field} autoComplete="organization" />
                    </label>
                  </div>
                  <Select
                    name="cargo"
                    required
                    placeholder="Seu cargo"
                    className={field}
                    options={["Dono / Sócio", "Diretor(a)", "Gerente / Líder comercial", "Organizador(a) de evento", "Outro"]}
                  />
                  <Select
                    name="desafio"
                    required
                    placeholder="Seu principal desafio hoje"
                    className={field}
                    options={[
                      "Clientes pequenos que não crescem",
                      "Time sem direção / resultado instável",
                      "Dependência de poucos vendedores",
                      "Expandir mercado e abrir novos clientes",
                      "Desenvolver líderes comerciais",
                      "Palestra para evento ou convenção",
                    ]}
                  />
                  <label className="block">
                    <span className="sr-only">Mensagem</span>
                    <textarea name="mensagem" rows={3} placeholder="Quer contar mais? (opcional)" className={`${field} resize-none`} />
                  </label>
                  <button
                    type="submit"
                    className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gold py-4 font-semibold text-ink transition hover:bg-gold-2"
                  >
                    Quero conversar com o Leo <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── Footer ───────────────────────── */
export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className={`${wrap} flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center`}>
        <a href="#topo" className="font-display text-3xl">
          leonardo santos<span className="text-gold">.</span>
        </a>
        <p className="text-sm text-mute">Conselheiro comercial · Vendas & negociação · Método Vendas Assertivas</p>
        <p className="text-sm text-white/30">© 2026</p>
      </div>
    </footer>
  );
}
