import { Link } from "react-router-dom";
import { Twitter } from "lucide-react";

const FOUNDERS = [
  { name: "Ran Yi", img: "/images/Ran yi.png", bio: ["Building the infrastructure layer for the next generation of decentralized finance."], x: "https://x.com/ranyi1115" },
  { name: "Terence Ng", img: "/images/Terence.png", bio: ["FinTech Enthusiast.", "Equity Derivative Trading, OMS, FIX Protocol, Market Making, Quant Trading, Crypto Platform."], x: "https://x.com/TerenceTheNg" },
];

const INVESTORS = ["Sequoia Capital_White", "Pantera_White", "jump_White", "Dragonfly_White", "crypto.com_White", "okx ventures", "Primitive_White", "Laser_White"];

export default function Team() {
  return (
    <div data-testid="team-page">
      <section className="relative overflow-hidden">
        <img src="/images/team-left.png" alt="" className="pointer-events-none absolute -left-6 top-6 hidden w-[340px] md:block" />
        <img src="/images/team-right.png" alt="" className="pointer-events-none absolute -right-4 top-10 hidden w-[340px] md:block" />
        <div className="container-o relative py-16 text-center md:py-24">
          <h1 className="rise font-display text-[44px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[72px]" data-testid="team-hero-title">
            The Visionaries
            <br />
            Behind Orderly
          </h1>
          <p className="rise mx-auto mt-6 max-w-[640px] text-[16px] leading-[1.6] text-white/65 md:text-[18px]" style={{ animationDelay: "100ms" }}>
            Builders, traders, and protocol engineers united by one idea: great trading infrastructure should be accessible to everyone - across every chain.
          </p>
        </div>
      </section>

      <section className="container-o pb-20" data-testid="team-founders">
        <h2 className="text-center font-display text-[32px] font-bold md:text-[40px]">Meet the Co-Founders</h2>
        <div className="mx-auto mt-12 grid max-w-[900px] gap-14 sm:grid-cols-2">
          {FOUNDERS.map((f) => (
            <div key={f.name} className="flex flex-col items-center text-center" data-testid={`founder-${f.name.toLowerCase().replace(/\s+/g, "-")}`}>
              <img src={encodeURI(f.img)} alt={f.name} className="h-[148px] w-[148px] rounded-full bg-[#e5e1f0] object-cover" />
              <h3 className="mt-6 font-display text-[26px] font-bold">{f.name}</h3>
              <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.12em] text-[#9c75ff]">Co-Founder</p>
              <div className="mt-4 max-w-[280px] space-y-0.5 text-[15px] leading-[1.6] text-white/60">
                {f.bio.map((b) => <p key={b}>{b}</p>)}
              </div>
              <a href={f.x} target="_blank" rel="noopener noreferrer" className="btn-outline mt-6 flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold">
                Follow on <Twitter className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0d0a15] py-20" data-testid="team-investors">
        <div className="container-o text-center">
          <h2 className="font-display text-[32px] font-bold md:text-[44px]">Backed By the Best</h2>
          <p className="mt-3 text-white/60">World-class investors backing Orderly's vision</p>
          <div className="mx-auto mt-12 grid max-w-[1000px] grid-cols-2 gap-4 md:grid-cols-4">
            {INVESTORS.map((n) => (
              <div key={n} className="flex h-[96px] items-center justify-center rounded-[16px] bg-[#130e1d] px-6 transition-colors hover:bg-[#1c1530]">
                <img src={encodeURI(`/images/investors/${n}.png`)} alt={n.replace("_White", "")} data-testid="investor-logo" className="max-h-[40px] max-w-full object-contain" />
              </div>
            ))}
          </div>
          <p className="mt-8 font-mono text-[13px] uppercase tracking-[0.14em] text-white/45">and more</p>
        </div>
      </section>

      <section className="container-o py-20 text-center" data-testid="team-join">
        <h2 className="font-display text-[36px] font-bold md:text-[52px]">Join the Team</h2>
        <p className="mx-auto mt-4 max-w-[560px] text-white/65">
          We're always looking for exceptional people who want to shape the future of decentralized finance. Explore open roles.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/careers" data-testid="team-view-roles-button" className="btn-primary rounded-full px-8 py-4 font-display font-semibold">View Open Roles</Link>
          <a href="https://x.com/OrderlyNetwork" target="_blank" rel="noopener noreferrer" data-testid="team-follow-button" className="btn-outline rounded-full px-8 py-4 font-display font-semibold">Follow Us</a>
        </div>
      </section>
    </div>
  );
}
