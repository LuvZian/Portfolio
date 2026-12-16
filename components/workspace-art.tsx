import Image from "next/image";
import { assetPath } from "@/lib/paths";

export function HeroArtwork() {
  return <>
    <picture className="workspace-night">
      <source media="(max-width: 760px)" srcSet={assetPath("/images/workspace/hero-midnight-mobile.webp")} />
      <Image src={assetPath("/images/workspace/hero-midnight.webp")} fill sizes="100vw" loading="eager" fetchPriority="high"
        alt="커다란 아치형 창이 있는 서재에서 코드가 열린 모니터 옆에 청록색 눈의 검은 고양이가 앉아 있습니다." />
    </picture>
    <picture className="workspace-morning">
      <source media="(max-width: 760px)" srcSet={assetPath("/images/workspace/hero-morning-mobile.webp")} />
      <Image src={assetPath("/images/workspace/hero-morning.webp")} fill sizes="100vw" loading="eager" alt="" />
    </picture>
  </>;
}

export function FooterArtwork() {
  return <div className="footer-image">
    <Image className="workspace-night" src={assetPath("/images/workspace/footer-midnight.webp")}
      alt="조용한 작업실에서 오래된 책 위에 몸을 말고 잠든 검은 고양이" fill sizes="(max-width: 760px) 100vw, 82vw" />
    <Image className="workspace-morning" src={assetPath("/images/workspace/footer-morning.webp")} alt="" fill sizes="(max-width: 760px) 100vw, 82vw" />
  </div>;
}
