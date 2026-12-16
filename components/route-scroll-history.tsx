"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

const scrollKey = "zianScrollEntry";

function currentEntryKey() {
  const state = window.history.state;
  if (typeof state?.[scrollKey] === "string") return state[scrollKey] as string;
  // Keep native fragment entries, such as the skip link, recognizable to the router.
  if (state === null) return window.location.href;
  const key = window.crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  window.history.replaceState({ ...state, [scrollKey]: key }, "");
  return key;
}

function restorePosition(top: number | undefined) {
  if (top !== undefined || !window.location.hash || window.location.hash === "#top") {
    window.scrollTo({ top: top ?? 0, behavior: "instant" });
    return;
  }
  const hash = window.location.hash.slice(1);
  let id = hash;
  try { id = decodeURIComponent(hash); } catch { /* Invalid URL encoding is treated literally. */ }
  document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
}

export function RouteScrollHistory() {
  const pathname = usePathname();
  const positions = useRef(new Map<string, number>());
  const active = useRef<{ path: string; key: string } | null>(null);
  const pending = useRef<{ path: string; top: number | undefined } | null>(null);

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    function save() {
      if (!active.current || active.current.path !== window.location.pathname) return;
      // Hash-only navigation can create a history entry without changing usePathname.
      const key = currentEntryKey();
      active.current.key = key;
      positions.current.set(key, window.scrollY);
    }

    function traverse() {
      const source = active.current;
      if (source) positions.current.set(source.key, window.scrollY);
      const path = window.location.pathname;
      // A native anchor can fire popstate for its newly created entry.
      if (source?.path === path && !window.history.state?.[scrollKey]) return;
      const key = currentEntryKey();
      const top = positions.current.get(key);

      if (source?.path === path) {
        active.current = { path, key };
        restorePosition(top);
      } else {
        pending.current = { path, top };
      }
    }

    function saveBeforeUnload() {
      try {
        sessionStorage.setItem(scrollKey, JSON.stringify({ key: currentEntryKey(), top: window.scrollY }));
      } catch { /* In-memory restoration remains available. */ }
    }

    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("popstate", traverse);
    window.addEventListener("pagehide", saveBeforeUnload);
    return () => {
      window.removeEventListener("scroll", save);
      window.removeEventListener("popstate", traverse);
      window.removeEventListener("pagehide", saveBeforeUnload);
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    const key = currentEntryKey();
    if (!active.current) {
      try {
        const entry = JSON.parse(sessionStorage.getItem(scrollKey) ?? "null");
        if (entry?.key === key && typeof entry.top === "number" && Number.isFinite(entry.top)) {
          restorePosition(entry.top);
        }
      } catch { /* The page can open without access to session storage. */ }
    }
    active.current = { path: pathname, key };
    // Forward links use Next.js scroll handling. Restore only after a history traversal commits.
    if (pending.current?.path === pathname) {
      const { top } = pending.current;
      pending.current = null;
      restorePosition(top);
    }
    positions.current.set(key, window.scrollY);
  }, [pathname]);

  return null;
}
