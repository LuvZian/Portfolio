import Image from "next/image";

const artwork = "/images/storybook";
const heroSizes = "(max-width: 850px) calc(100vw - 34px), (max-width: 1300px) 54vw, 690px";

export function HeroArtwork() {
  return <>
    <picture className="workspace-night">
      <source media="(max-width: 760px)" srcSet={`${artwork}/workspace-night-small.webp`} />
      <Image src={`${artwork}/workspace-night.webp`} fill sizes={heroSizes} loading="eager" fetchPriority="high"
        alt="별이 보이는 창가에서 검은 고양이가 모니터 옆에 앉아 있는 아늑한 작업실." />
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

export function JournalArtwork() {
  return <Image className="journal-artwork" src={`${artwork}/journal.webp`} width={600} height={230} alt="" />;
}

export function FooterArtwork() {
  return <div className="footer-image">
    <Image src={`${artwork}/sleeping-cat.webp`} fill sizes="(max-width: 620px) 140px, 250px"
      alt="라벤더색 책 위에 몸을 말고 잠든 검은 고양이" />
  </div>;
}
