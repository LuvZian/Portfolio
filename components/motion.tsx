"use client";

import { assetPath } from "@/lib/paths";

import { useAnimate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { HeroArtwork } from "@/components/workspace-art";

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [scope, animate] = useAnimate();
  const visible = useInView(scope, { once: true, amount: "some" });
  const reduce = useReducedMotion();
  const played = useRef(false);
  useEffect(() => {
    if (!visible || reduce || played.current || !scope.current) return;
    played.current = true;
    animate(scope.current, { opacity: [0.55, 1], y: [12, 0] }, { duration: 0.5, delay, ease: "easeOut" });
  }, [animate, delay, reduce, scope, visible]);
  return <div className={`reveal ${className}`} data-revealed={visible ? "" : undefined} ref={scope}>{children}</div>;
}

const quips = ["Still curious?", "One more commit?", "Welcome to my workspace."];

export function HeroScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [note, setNote] = useState(-1);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const media = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        node.style.setProperty("--parallax", `${media.matches ? Math.min(25, window.scrollY * 0.065) : 0}px`);
      });
    };

    let intro = 0;
    try {
      if (!sessionStorage.getItem("zian-opening")) {
        intro = requestAnimationFrame(() => {
          try { sessionStorage.setItem("zian-opening", "1"); } catch { /* Continue without persistence. */ }
          setOpening(true);
        });
      }
    } catch { /* The hero remains visible when session storage is unavailable. */ }

    window.addEventListener("scroll", scroll, { passive: true });
    media.addEventListener("change", scroll);
    scroll();
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(intro);
      window.removeEventListener("scroll", scroll);
      media.removeEventListener("change", scroll);
    };
  }, []);

  return <section className={`hero ${opening ? "hero-opening" : ""}`} ref={root} aria-labelledby="hero-name">
    <div className="hero-artwork">
      <div className="art-layer">
        <div className="art-scene"><HeroArtwork /></div>
        <span aria-hidden="true" className="cat-blink"><i /><i /></span>
        <button type="button" className="cat-button" aria-label="검은 고양이에게 인사하기"
          onClick={() => setNote(previous => (previous + 1) % quips.length)} />
      </div>
    </div>
    <div className="hero-vignette" aria-hidden="true" />
    <div className="hero-glimmer" aria-hidden="true"><i /><i /><i /></div>
    <div className="shell hero-inner">
      <div className="hero-copy">{children}</div>
      <div className="hero-figure-credit" aria-hidden="true"><span /> THE ARCHIVIST</div>
    </div>
    <div className="cat-note" role="status">{note >= 0 && <span>
      <Image src={assetPath("/images/mascot/archivist-cat.png")} width={48} height={48} alt="" />
      {quips[note]}
    </span>}</div>
  </section>;
}
