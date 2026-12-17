"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState("");
  const pathname = usePathname();
  useEffect(() => {
    if (!ids.length) return;
    const sections = ids.flatMap(id => {
      const element = document.getElementById(id);
      return element ? [element] : [];
    });
    let frame = 0;
    function update() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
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

    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids, pathname]);
  return active;
}
