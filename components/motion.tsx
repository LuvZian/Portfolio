"use client";


import { useAnimate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "@/components/locale";
import { Sparkle } from "lucide-react";
import { CatMascot, HeroArtwork } from "@/components/workspace-art";

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [scope, animate] = useAnimate();
  const visible = useInView(scope, { once: true, amount: "some" });
  const reduce = useReducedMotion();
  const played = useRef(false);
  useEffect(() => {
    if (!visible || reduce || played.current || !scope.current) return;
    played.current = true;
    animate(scope.current, { opacity: [0.82, 1], y: [8, 0] }, { duration: 0.42, delay, ease: "easeOut" });
  }, [animate, delay, reduce, scope, visible]);
  return <div className={`reveal ${className}`} data-revealed={visible ? "" : undefined} ref={scope}>{children}</div>;
}

const quips = ["Still curious?", "One more commit?", "Welcome to my workspace."];

export function HeroScene({ children }: { children: ReactNode }) {
  const t = useT();
  const [greeting, setGreeting] = useState(0);

  return <section className="hero" aria-labelledby="hero-name">
    <div className="shell hero-inner"><div className="hero-copy">{children}</div></div>
    <div className="hero-artwork">
      <div className="art-layer">
        <HeroArtwork />
        <span className="hero-sky" aria-hidden="true"><i /><i /><i /></span>
        <span className="cat-eye" aria-hidden="true" />
        <button type="button" className="cat-button" aria-label={t("검은 고양이에게 인사하기")}
          onClick={() => setGreeting(count => count + 1)} />
        {greeting > 0 && <Sparkle className="cat-spark" key={greeting} size={19} aria-hidden="true" />}
      </div>
      <div className="cat-note" role="status">{greeting > 0 && <span>
        <CatMascot />
        {t(quips[(greeting - 1) % quips.length])}
      </span>}</div>
    </div>
  </section>;
}
