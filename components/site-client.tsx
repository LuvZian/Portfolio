"use client";


import { ThemeProvider, useTheme } from "next-themes";
import { Command, Menu, Moon, Search, Sparkles, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { GitHubLink } from "@/components/ui-links";
import { contact, navigation, site } from "@/lib/site";

export function Providers({ children }: { children: ReactNode }) {
  return <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem storageKey="zian-theme">{children}</ThemeProvider>;
}

export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState("");
  const pathname = usePathname();
  useEffect(() => {
    const sections = ids.flatMap(id => {
      const element = document.getElementById(id);
      return element ? [element] : [];
    });
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const threshold = Math.min(180, window.innerHeight * 0.32);
        const reached = sections.findLast(section => section.getBoundingClientRect().top <= threshold);
        const atEnd = window.scrollY > 0 &&
          window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
        setActive((atEnd ? sections.at(-1) : reached)?.id ?? "");
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids, pathname]);
  return active;
}

const homeIds = navigation.filter(section => section.id !== "journal").map(section => section.id);

const commands = [
  { name: "Open Dev Journal", hint: "개발 일지", href: "/journal/" },
  { name: "Search Journal", hint: "게시글 검색", href: "/journal/#journal-search" },
  { name: "View Latest Notes", hint: "최신 개발 일지", href: "/#latest-notes" },
  { name: "Go to About", hint: "소개", href: "/#about" },
  { name: "Open Project Archive", hint: "프로젝트 전체", href: "/projects/" },
  { name: "Open PawMento", hint: "포멘토", href: "/projects/pawmento/" },
  { name: "Open DevMozip", hint: "데브모집", href: "/projects/devmozip/" },
  { name: "View Tech Stack", hint: "기술 스택", href: "/#stack" },
  { name: "View Journey", hint: "교육 및 경험", href: "/#journey" },
  { name: "Open GitHub", hint: "GitHub 프로필", href: site.github },
  { name: "View Resume", hint: "웹 이력서", href: "/resume/" },
  ...(contact.resumePdf ? [{ name: "Download Resume", hint: "PDF 다운로드", href: contact.resumePdf, download: true }] : []),
  { name: "Toggle Theme", hint: "테마 변경" },
  { name: "Back to Top", hint: "맨 위로" },
] satisfies { name: string; hint: string; href?: string; download?: boolean }[];

type CommandItem = { name: string; hint: string; href?: string; download?: boolean };

export function Header({ noteCommands }: { noteCommands: CommandItem[] }) {
  const path = usePathname();
  const router = useRouter();
  const active = useActiveSection(homeIds);
  const { resolvedTheme, setTheme } = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState(0);
  const results: CommandItem[] = [...commands, ...noteCommands].filter(command =>
    `${command.name} ${command.hint}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  useEffect(() => {
    const palette = dialog.current;
    function openFromKeyboard(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      if (document.querySelector("dialog[open]") && !palette?.open) return;
      event.preventDefault();
      if (palette?.open) palette.close();
      else {
        setQuery("");
        setSelection(0);
        palette?.showModal();
        input.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener("keydown", openFromKeyboard);
    return () => window.removeEventListener("keydown", openFromKeyboard);
  }, []);

  function openPalette() {
    if (mobileMenu.current) mobileMenu.current.open = false;
    setQuery("");
    setSelection(0);
    dialog.current?.showModal();
    input.current?.focus({ preventScroll: true });
  }

  function run(command: CommandItem) {
    dialog.current?.close();
    if (command.download && command.href) {
      const link = document.createElement("a");
      link.href = command.href;
      link.download = "";
      link.click();
    } else if (command.href?.startsWith("https://")) {
      window.open(command.href, "_blank", "noopener,noreferrer");
    } else if (command.href) {
      router.push(command.href);
    } else if (command.name === "Toggle Theme") {
      toggleTheme();
    } else {
      window.scrollTo({ top: 0 });
    }
  }

  function handleKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const offset = event.key === "ArrowDown" ? 1 : -1;
      const index = (selection + offset + results.length) % results.length;
      setSelection(index);
      const item = document.getElementById(`command-${index}`);
      const list = item?.parentElement;
      if (item && list) {
        const bounds = list.getBoundingClientRect();
        const row = item.getBoundingClientRect();
        if (row.top < bounds.top) list.scrollTop += row.top - bounds.top;
        if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom;
      }
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      run(results[selection]);
    }
  }

  function closeMobileMenu() {
    if (mobileMenu.current) mobileMenu.current.open = false;
  }

  const sectionLinks = (mobile: boolean) => <>
    <Link href="/" aria-current={path === "/" && !active ? "page" : undefined}
      onClick={mobile ? closeMobileMenu : undefined}>Home</Link>
    {navigation.map(({ id, label }) => {
      const current = (path === "/" && active === id) || (path.startsWith("/projects") && id === "archive") || (path.startsWith("/journal") && id === "journal");
      return <Link key={id} href={id === "journal" ? "/journal/" : `/#${id}`} aria-current={current ? "location" : undefined}
        onClick={mobile ? closeMobileMenu : undefined}>{label}</Link>;
    })}
  </>;

  return (
    <header className="site-header">
      <div className="shell topbar">
        <Link className="brand" href="/"><span className="brand-glyph"><Sparkles size={20} aria-hidden="true" /></span><span>Zian <small>The Midnight Archive</small></span></Link>
        <nav aria-label="주 메뉴" className="desktop-nav">{sectionLinks(false)}</nav>
        <div className="header-actions">
          <GitHubLink className="header-github" href={site.github} />
          <button type="button" className="icon-button theme-button" aria-label="테마 전환"
            onMouseDown={event => {
              if (event.button !== 0) return;
              // Focusing a sticky control must not scroll the document below it.
              event.preventDefault();
              event.currentTarget.focus({ preventScroll: true });
            }}
            onClick={toggleTheme}>
            <Sun className="light-icon" size={17} aria-hidden="true" /><Moon className="dark-icon" size={17} aria-hidden="true" />
          </button>
          <button type="button" className="icon-button command-launch" aria-label="커맨드 팔레트 열기" aria-keyshortcuts="Control+k Meta+k" onClick={openPalette}>
            <Command size={15} /><span aria-hidden="true">K</span>
          </button>
          <details className="mobile-menu" ref={mobileMenu}>
            <summary className="icon-button" aria-label="메뉴"><Menu size={19} /></summary>
            <nav aria-label="모바일 메뉴">{sectionLinks(true)}<GitHubLink href={site.github} /></nav>
          </details>
        </div>
      </div>
      <dialog ref={dialog} className="palette dialog-shell" aria-labelledby="palette-title"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="dialog-content">
          <div className="palette-top">
            <Search size={18} aria-hidden="true" /><h2 className="sr-only" id="palette-title">커맨드 팔레트</h2>
            <input ref={input} id="command-input" type="text" value={query} placeholder="명령 검색…"
              aria-label="명령 검색" role="combobox" aria-expanded="true" aria-controls="command-results"
              aria-activedescendant={results.length ? `command-${selection}` : undefined} autoComplete="off"
              onChange={event => { setQuery(event.target.value); setSelection(0); }} onKeyDown={handleKeys} />
            <button type="button" className="icon-button" onClick={() => dialog.current?.close()} aria-label="커맨드 팔레트 닫기"><X size={18} /></button>
          </div>
          <ul className="palette-results" id="command-results" role="listbox" aria-label="검색 결과">
            {results.map((command, index) => (
              <li id={`command-${index}`} key={command.name} role="option" aria-selected={selection === index}
                onMouseDown={event => event.preventDefault()} onClick={() => run(command)}>
                <span>{command.name}</span><small>{command.hint}</small>
              </li>
            ))}
          </ul>
          {!results.length && <p className="palette-empty" role="status">일치하는 명령이 없습니다.</p>}
          <div className="palette-hints" aria-hidden="true"><span>↑ ↓ 이동</span><span>↵ 실행</span><span>Esc 닫기</span></div>
        </div>
      </dialog>
    </header>
  );
}
