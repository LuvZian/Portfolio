import Image from "next/image";

export function HeroArtwork() {
  return <>
    <picture className="workspace-night">
      <source media="(max-width: 760px)" srcSet={"/images/workspace/velvet-hero-midnight-mobile.webp"} />
      <Image src={"/images/workspace/velvet-hero-midnight.webp"} fill sizes="100vw" loading="eager" fetchPriority="high"
        alt="커다란 아치형 창이 있는 서재에서 코드가 열린 모니터 옆에 청록색 눈의 검은 고양이가 앉아 있습니다." />
    </picture>
    <picture className="workspace-morning">
      <source media="(max-width: 760px)" srcSet={"/images/workspace/velvet-hero-morning-mobile.webp"} />
      <Image src={"/images/workspace/velvet-hero-morning.webp"} fill sizes="100vw" loading="eager" alt="" />
    </picture>
  </>;
}

export function FooterArtwork() {
  return <div className="footer-image">
    <Image className="workspace-night" src="/images/workspace/cozy-footer-midnight.webp"
      alt="오래된 책 위에 몸을 말고 잠든 검은 고양이" fill sizes="(max-width: 760px) 360px, 440px" />
    <Image className="workspace-morning" src="/images/workspace/cozy-footer-morning.webp" alt="" fill sizes="(max-width: 760px) 360px, 440px" />
  </div>;
}
