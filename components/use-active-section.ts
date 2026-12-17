"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState("");
  const pathname = usePathname();
  const pending = useRef<{ hash: string; expires: number } | null>(null);
  const settle = useRef<(() => void) | null>(null);

  function selectSection(id: string) {
    pending.current = { hash: id ? `#${id}` : "", expires: performance.now() + 1500 };
    setActive(id);
    settle.current?.();
  }
  useEffect(() => {
    if (!ids.length) return;
    const sections = ids.flatMap(id => {
      const element = document.getElementById(id);
      return element ? [element] : [];
    });
    let frame = 0;
    let idle = 0;
    function update() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (pending.current) return;
        const root = document.documentElement;
        const header = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
        const reached = sections.findLast(section => {
          const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
          return section.getBoundingClientRect().top <= header + margin + 3;
        });
        const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 3;
        setActive((atEnd ? sections.at(-1) : reached)?.id ?? "");
      });
    }

    function releaseSelection() {
      window.clearTimeout(idle);
      pending.current = null;
      update();
    }

    // Keep the chosen link active while smooth scrolling passes other sections.
    function waitForScroll() {
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const selection = pending.current;
        if (selection && window.location.hash !== selection.hash && performance.now() < selection.expires) {
          waitForScroll();
          return;
        }
        releaseSelection();
      }, 180);
    }

    function onScroll() {
      if (pending.current) waitForScroll();
      else update();
    }

    settle.current = waitForScroll;
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", releaseSelection);
    window.addEventListener("resize", update);
    update();
    return () => {
      settle.current = null;
      pending.current = null;
      window.clearTimeout(idle);
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", releaseSelection);
      window.removeEventListener("resize", update);
    };
  }, [ids, pathname]);
  return { active, selectSection };
}
