"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, ArrowUpRight } from "lucide-react";

const links = [
  ["Desafios", "#desafios"],
  ["Diferencial", "#diferencial"],
  ["Resultados", "#resultados"],
  ["Como atua", "#atuacao"],
  ["Prova", "#prova"],
  ["Vídeo", "#video"],
] as const;

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-3 transition-all duration-500 ${
          scrolled ? "border border-line bg-ink/70 backdrop-blur-xl" : "border border-transparent"
        }`}
        aria-label="Principal"
      >
        <a href="#topo" className="font-display text-2xl tracking-tight">
          leonardo santos<span className="text-gold">.</span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map(([label, href]) => (
            <li key={href}>
              <a
                href={href}
                className="rounded-full px-3.5 py-2 text-sm text-mute transition hover:bg-white/5 hover:text-paper"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#contato"
          className="hidden items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink transition hover:bg-gold lg:inline-flex"
        >
          Agendar conversa <ArrowUpRight className="size-4" />
        </a>

        <button
          className="grid size-10 place-items-center rounded-full border border-line lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl border border-line bg-ink-2/95 p-4 backdrop-blur-xl lg:hidden"
          >
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-4 py-3 font-display text-2xl hover:bg-white/5"
              >
                {label}
              </a>
            ))}
            <a
              href="#contato"
              onClick={() => setOpen(false)}
              className="mt-2 block rounded-2xl bg-gold px-4 py-3 text-center font-semibold text-ink"
            >
              Agendar conversa
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
