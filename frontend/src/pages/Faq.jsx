import { useTranslation } from "react-i18next";
import { tx } from "@/lib/i18n";
import { Link } from "react-router-dom";
import { FaqList, TextLink } from "@/components/site/FaqList";

const L = ({ to, children }) => (
  <Link to={to} className="text-[#9c75ff] underline underline-offset-4 hover:text-white">{children}</Link>
);

export const FAQS = [
  { q: "What is Orderly?", a: "Orderly is a combination of an orderbook-based trading infrastructure and a robust liquidity layer offering perpetual futures orderbooks. Unlike traditional platforms, Orderly doesn't have a front end; instead, it operates at the core of the ecosystem, providing essential services to projects built on top of it. Our DEX white-label solution is carefully crafted to save builders time and capital while granting access to bootstrapped liquidity." },
  { q: "How do I get started as a trader?", a: <>Choose an Orderly-powered trading interface from the Live DEX Board. Connect your wallet, deposit collateral from a supported chain, and use that DEX to trade perpetual futures. <TextLink href="/board">Browse the Live DEX Board</TextLink>.</> },
  { q: "How do I get started as a developer?", a: <>Choose a low-code frontend with Orderly One or build a custom integration with the SDK and API. The Builder onboarding guide explains both launch paths, profile setup, fees, and the integration checklist. <L to="/onboarding">Read the Builder onboarding guide</L>.</> },
  { q: "What can I build on Orderly?", a: <>Orderly lets you easily build a fully customizable perp DEX with additional features such as cross-chain swaps, points programs, trading competitions, leaderboards, referral systems, and more. You can also build aggregators, trading bots, and hedging solutions on top of the orderbook infrastructure. <L to="/onboarding#choose-path">Compare low-code and SDK/API paths</L>.</> },
  { q: "How are trading fees calculated?", a: <>Fees are added to the cost position for perpetual futures (denominated in USDC). Each broker/builder sets their own fee rates, giving builders full control over their revenue model. <L to="/onboarding#builder-economics">Understand Builder fees and costs</L>.</> },
  { q: "Can I list my token on Orderly?", a: <>Yes! Orderly is always looking to list more tokens. Visit the Listing page or reach out directly. There are no listing fees for qualifying projects, and your token will be accessible from supported chains across Orderly-powered DEXs simultaneously. <L to="/perp-anything">Explore Perp Anything</L>.</> },
  { q: "What order types are supported?", a: "Orderly supports MARKET orders (execute at best available price), LIMIT orders (execute at a specified price or better), IOC (Immediate or Cancel), FOK (Fill or Kill), POST ONLY (maker-only, canceled if it would take liquidity), and REDUCE ONLY (only reduces an existing position)." },
  { q: "How does Orderly ensure security?", a: "All orders are signed by users' private trading keys and settled on-chain with those signatures. Public keys are stored on the contract and signatures are verified, ensuring that even if the operator is compromised, no fake orders can be executed and all user funds remain safe. The protocol has undergone multiple security audits." },
  { q: "Is Orderly omnichain?", a: "Yes. Orderly supports major EVM chains and Solana. All supported chains share the same unified orderbook, meaning liquidity is not fragmented. Traders on any supported chain access identical depth and pricing." },
  { q: "What is the ORDER token?", a: "ORDER is Orderly Network's governance and utility token. Holders can stake ORDER to earn protocol revenue sharing, participate in governance votes via Snapshot, and access exclusive ecosystem benefits. The token was launched in August 2024." },
];

export default function Faq() {
  const { i18n } = useTranslation();
  return (
    <div data-testid="faq-page" className="container-o py-16 md:py-24">
      <div className="mx-auto max-w-[860px]">
        <h1 className="rise text-center font-display text-[44px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[72px]">
          {i18n.language !== "en" ? <span className="text-[#9c75ff]" data-i18n-skip>{tx("Frequently Asked Questions")}</span> : <>Frequently<br /><span className="text-[#9c75ff]">Asked Questions</span></>}
        </h1>
        <p className="rise mx-auto mt-5 max-w-[560px] text-center text-[16px] text-white/65" style={{ animationDelay: "100ms" }}>
          Everything you need to know about Orderly Network, from getting started to advanced topics.
        </p>
        <div className="mt-14">
          <FaqList items={FAQS} testid="faq" />
        </div>
        <div className="mt-16 rounded-[28px] bg-[#6700ce] p-8 text-center md:p-12" data-testid="faq-still-questions">
          <h2 className="font-display text-[28px] font-bold md:text-[36px]">Still Have Questions?</h2>
          <p className="mt-3 text-white/80">Check the full documentation or join our Discord community for real-time support.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="/docs/introduction/getting-started/what-is-orderly" data-testid="faq-docs-button" className="rounded-full bg-white px-7 py-3.5 font-display font-semibold text-[#3f0086] transition-transform hover:-translate-y-0.5">
              Read the Docs
            </a>
            <a href="https://discord.com/invite/OrderlyNetwork" target="_blank" rel="noopener noreferrer" data-testid="faq-discord-button" className="btn-outline rounded-full px-7 py-3.5 font-display font-semibold">
              Join Discord
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
