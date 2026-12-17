"use client";

import { useT } from "@/components/locale";
import Image from "next/image";

const artwork = "/images/dreamcore";
const heroSizes = "100vw";

export function HeroArtwork() {
  const t = useT();
  return <>
    <picture className="workspace-night">
      <source media="(max-width: 760px)" srcSet={`${artwork}/workspace-night-small.webp`} />
      <Image src={`${artwork}/workspace-night.webp`} fill sizes={heroSizes} loading="eager" fetchPriority="high"
        alt={t("솜사탕처럼 부푼 구름과 초승달이 보이는 창가에서, 검은 고양이가 라벤더색 쿠션에 누워 있습니다.")} />
    </picture>
    <picture className="workspace-morning">
      <source media="(max-width: 760px)" srcSet={`${artwork}/workspace-morning-small.webp`} />
      <Image src={`${artwork}/workspace-morning.webp`} fill sizes={heroSizes} loading="eager" alt="" />
    </picture>
  </>;
}

export function CatMascot() {
  return <Image className="cat-mascot" src={`${artwork}/cat.webp`} width={72} height={72} alt="" />;
}

export function AboutArtwork() {
  return <Image src={`${artwork}/reading-cat.webp`} width={540} height={289} alt="" />;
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
