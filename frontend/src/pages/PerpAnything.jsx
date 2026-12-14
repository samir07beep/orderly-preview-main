import { PerpHero } from "@/components/perp/PerpHero";
import { PerpTicker } from "@/components/perp/PerpTicker";
import { TheDeal } from "@/components/perp/TheDeal";
import { Opportunity } from "@/components/perp/Opportunity";
import { TheMath } from "@/components/perp/TheMath";
import { TheProcess } from "@/components/perp/TheProcess";
import { PerpFaq, PerpCta } from "@/components/perp/PerpFaq";

export default function PerpAnything() {
  return (
    <div data-testid="perp-anything-page">
      <PerpHero />
      <PerpTicker />
      <TheDeal />
      <Opportunity />
      <TheMath />
      <TheProcess />
      <PerpFaq />
      <PerpCta />
    </div>
  );
}
