import { URLS, ext } from "@/lib/links";
import { Reveal } from "@/components/site/Reveal";

export const FinalCta = () => (
  <section data-testid="final-cta-section" className="container-o py-24 text-center md:py-32">
    <Reveal as="h2" className="font-display text-[44px] font-bold uppercase leading-[1] tracking-[-0.02em] md:text-[96px]">
      The best time to launch was yesterday.
    </Reveal>
    <Reveal as="p" delay={100} className="mx-auto mt-6 max-w-[1100px] font-display text-[20px] text-white/90 md:text-[38px]">
      The second best time is now. Start earning from day one.
    </Reveal>
    <Reveal delay={200} className="mt-12 flex flex-wrap justify-center gap-5">
      <a href={URLS.orderlyOne} {...ext(URLS.orderlyOne)} data-testid="cta-start-building-button" className="btn-primary rounded-full px-[34px] py-[18px] font-display text-[20px] font-semibold">
        Start Building
      </a>
      <a href={URLS.talk} {...ext(URLS.talk)} data-testid="cta-talk-to-us-button" className="btn-outline rounded-full px-[34px] py-[18px] font-display text-[20px] font-semibold">
        Talk to Us
      </a>
    </Reveal>
  </section>
);
