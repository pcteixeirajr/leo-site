"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });
const GrowthScene = dynamic(() => import("./GrowthScene"), { ssr: false });
const GlobeScene = dynamic(() => import("./GlobeScene"), { ssr: false });

/** Só monta/anima a cena 3D quando ela está perto da viewport. */
function InView({
  Scene,
  className,
}: {
  Scene: ComponentType<{ active?: boolean }>;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {mounted && <Scene active={active} />}
    </div>
  );
}

export const Hero3D = ({ className }: { className?: string }) => <InView Scene={HeroScene} className={className} />;
export const Growth3D = ({ className }: { className?: string }) => <InView Scene={GrowthScene} className={className} />;
export const Globe3D = ({ className }: { className?: string }) => <InView Scene={GlobeScene} className={className} />;
