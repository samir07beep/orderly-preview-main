import { Hero } from "@/components/home/Hero";
import { BuiltOnStrip } from "@/components/home/BuiltOnStrip";
import { StatsBand } from "@/components/home/StatsBand";
import { Steps } from "@/components/home/Steps";
import { WhyOrderly } from "@/components/home/WhyOrderly";
import { OnOrderly } from "@/components/home/OnOrderly";
import { AgenticQuickStart } from "@/components/home/AgenticQuickStart";
import { FinalCta } from "@/components/home/FinalCta";

export default function Home() {
  return (
    <div data-testid="home-page">
      <Hero />
      <BuiltOnStrip />
      <StatsBand />
      <Steps />
      <WhyOrderly />
      <OnOrderly />
      <AgenticQuickStart />
      <FinalCta />
    </div>
  );
}
