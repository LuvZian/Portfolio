"use client";

import { useT } from "@/components/locale";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState, type CSSProperties } from "react";

const artwork = "/images/dreamcore";
const compactQuery = "(max-width: 760px)";
type HeroTheme = "dark" | "light";

const hero = {
  dark: { full: `${artwork}/hero-dark.webp`, small: `${artwork}/hero-dark-small.webp` },
  light: { full: `${artwork}/hero-light.webp`, small: `${artwork}/hero-light-small.webp` },
};
const heroStyle = {
  "--hero-dark": `url(${hero.dark.full})`,
  "--hero-light": `url(${hero.light.full})`,
  "--hero-dark-small": `url(${hero.dark.small})`,
  "--hero-light-small": `url(${hero.light.small})`,
} as CSSProperties;

function prepareArt(src: string, fetchPriority: "high" | "low") {
  const image = new window.Image();
  image.fetchPriority = fetchPriority;
  image.src = src;
  return image.decode();
}

export function HeroArtwork() {
  const t = useT();
  const { resolvedTheme } = useTheme();
  const [frame, setFrame] = useState<{ current: HeroTheme; previous?: HeroTheme } | null>(null);

  useEffect(() => {
    if (resolvedTheme !== "dark" && resolvedTheme !== "light") return;
    const theme = resolvedTheme;
    const alternate = theme === "dark" ? "light" : "dark";
    const media = window.matchMedia(compactQuery);
    let cancel = false;
    let sequence = 0;
    let timer: number | undefined;

    function load() {
      const run = ++sequence;
      window.clearTimeout(timer);
      const size = media.matches ? "small" : "full";
      void prepareArt(hero[theme][size], "high").then(() => {
        if (cancel || run !== sequence) return;
        setFrame(current => current?.current === theme ? current : { current: theme, previous: current?.current });
        // Give the visible image time to paint before starting the opposite theme's request.
        timer = window.setTimeout(() => void prepareArt(hero[alternate][size], "low").catch(() => {}), 240);
      }).catch(() => {});
    }

    load();
    media.addEventListener("change", load);
    return () => {
      cancel = true;
      window.clearTimeout(timer);
      media.removeEventListener("change", load);
    };
  }, [resolvedTheme]);

  return <div className="hero-pictures" style={heroStyle} role="img"
    aria-label={t("분홍 구름과 초승달이 보이는 창가에 검은 고양이, 코드를 띄운 노트북, 책과 머그컵이 있습니다.")}>
    {!frame && <div className="hero-image hero-image-initial" />}
    {frame?.previous && <div className="hero-image" key={frame.previous} data-hero-frame={frame.previous} />}
    {frame && <div className={frame.previous ? "hero-image hero-image-enter" : "hero-image"} key={frame.current}
      data-hero-frame={frame.current} />}
  </div>;
}

export function CatMascot() {
  return <Image className="cat-mascot" src={`${artwork}/cat.webp`} width={72} height={72} alt="" />;
}

export function AboutArtwork() {
  const [attempt, setAttempt] = useState(0);
  if (attempt === 2) return null;

  return <Image key={attempt} src={`${artwork}/reading-cat.webp${attempt ? "?retry=1" : ""}`} width={540} height={289} alt=""
    onError={() => setAttempt(attempt + 1)} />;
}

export function JournalArtwork() {
  return <Image className="journal-artwork" src={`${artwork}/journal.webp`} width={560} height={263} alt="" />;
}

export function FooterArtwork() {
  const t = useT();
  return <div className="footer-image">
    <Image src={`${artwork}/sleeping-cat.webp`} fill sizes="(max-width: 620px) 140px, 250px"
      alt={t("라벤더색 쿠션에 몸을 말고 잠든 검은 고양이")} />
  </div>;
}
