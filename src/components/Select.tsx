"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

/**
 * Lista de seleção no tema escuro do site. O <select> nativo abre uma lista
 * desenhada pelo sistema (branca em alguns navegadores/webviews), então
 * aqui a lista é nossa. Um input escondido mantém o envio e o "obrigatório".
 */
export default function Select({
  name,
  placeholder,
  options,
  required,
  className = "",
}: {
  name: string;
  placeholder: string;
  options: string[];
  required?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function choose(i: number) {
    setValue(options[i]);
    setOpen(false);
    button.current?.focus();
  }

  function onKey(e: KeyboardEvent) {
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      setActive(Math.max(options.indexOf(value), 0));
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={root} className="relative">
      {/* mantém validação nativa de campo obrigatório e o valor no FormData */}
      <input
        tabIndex={-1}
        aria-hidden
        name={name}
        value={value}
        required={required}
        onChange={() => {}}
        onFocus={() => button.current?.focus()}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
      />
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={placeholder}
        onClick={() => {
          setActive(Math.max(options.indexOf(value), 0));
          setOpen((o) => !o);
        }}
        onKeyDown={onKey}
        className={`${className} flex items-center justify-between text-left ${open ? "border-gold/60" : ""}`}
      >
        <span className={value ? "text-paper" : "text-white/30"}>{value || placeholder}</span>
        <ChevronDown className={`size-4 shrink-0 text-mute transition ${open ? "rotate-180 text-gold" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-auto rounded-2xl border border-line bg-ink-3 p-1.5 shadow-2xl shadow-black/70"
          >
            {options.map((o, i) => (
              <li
                key={o}
                role="option"
                aria-selected={o === value}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-sm transition ${
                  i === active ? "bg-white/[0.06] text-paper" : "text-paper/80"
                } ${o === value ? "text-gold" : ""}`}
              >
                {o}
                {o === value && <Check className="size-4 text-gold" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
