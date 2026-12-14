import { Download } from "lucide-react";
import { useCopy } from "@/components/site/CopyButton";

const A = "/brand-assets";
const LOGOS = [
  { name: "Primary Logo", file: "Orderly-V2.png", alt: "Orderly-V2.svg", preview: `${A}/Orderly-V2.png`, bg: "#ffffff" },
  { name: "Wordmark – Dark Purple", file: "wordmark-dark-purple.svg", preview: `${A}/wordmark-dark-purple.svg`, bg: "#ffffff" },
  { name: "Orderly Icon", file: "Orderly-Icon.png", preview: `${A}/Orderly-Icon.png`, bg: "#6700ce" },
  { name: "Orderly Icon – Gradient", file: "Orderly-Icon-Gradient.png", preview: `${A}/Orderly-Icon-Gradient.png`, bg: "#e6e8ea" },
  { name: "Orderly Icon – Solid", file: "Orderly-Icon-Solid.png", preview: `${A}/Orderly-Icon-Solid.png`, bg: "#e6e8ea" },
  { name: "Wordmark – Black (SVG)", file: "order-h.svg", preview: `${A}/order-h.svg`, bg: "#ffffff" },
];
const PACKS = [
  { name: "Orderly Logos", desc: "Full logo suite — primary, wordmark and icon in every colourway", file: "Orderly_Logos.zip", size: "1.1 MB" },
  { name: "Orderly", desc: "Orderly lockups", file: "Orderly.zip", size: "664 KB" },
  { name: "Orderly One", desc: "Product logo pack", file: "OrderlyOne.zip", size: "150 KB" },
  { name: "Orderly SDK", desc: "Product logo pack", file: "OrderlySDK.zip", size: "159 KB" },
  { name: "OmniVault", desc: "Product logo pack", file: "OmniVault.zip", size: "116 KB" },
];
const COLORS = [
  { group: "Primary", items: [["Orderly Purple / 200", "#6700CE"], ["Orderly Light Purple / 100", "#9C75FF"], ["Purple / 300", "#3F0086"], ["Purple / 50", "#E9DEFF"], ["Slate Blue", "#651ECE"]] },
  { group: "Neutrals", items: [["Black", "#000000"], ["Black 900", "#14151A"], ["Black 800", "#1E2026"], ["Black 700", "#2B2F36"], ["Black 500", "#5E6673"], ["Black 300", "#929AA5"], ["Black 100", "#CACED3"], ["Black 50", "#E6E8EA"], ["White", "#FFFFFF"]] },
  { group: "Supporting", items: [["Green 200", "#00AA56"], ["Green 50", "#D1FBE8"], ["Blue 200", "#0076A0"], ["Blue 50", "#D4F5FC"]] },
];
const RULES = [
  ["Do", ["Use the supplied files — never redraw or retype the logo.", "Keep clear space around the logo equal to the height of the icon’s top bar.", "Use the white logo on dark/purple backgrounds and the dark purple logo on light backgrounds.", "Respect the minimum sizes shown in the logo sizes sheet."]],
  ["Don’t", ["Stretch, rotate, outline or add effects to the logo.", "Recolour the logo outside the brand palette.", "Place the logo on busy imagery without sufficient contrast.", "Combine the logo with other marks to create a new lockup."]],
];

const Swatch = ({ name, hex }) => {
  const { copied, copy } = useCopy();
  return (
    <button type="button" onClick={() => copy(hex)} data-testid={`brand-color-${hex.slice(1).toLowerCase()}`} className="group overflow-hidden rounded-[16px] border border-white/10 bg-[#130e1d] text-left">
      <span className="block h-24" style={{ background: hex }} />
      <span className="block p-3">
        <span className="block text-[13px] font-semibold">{name}</span>
        <span className="block font-mono text-[12px] text-white/55">{copied ? "Copied" : hex}</span>
      </span>
    </button>
  );
};

const Section = ({ n, title, children, testid }) => (
  <section className="border-t border-white/10 py-16" data-testid={testid}>
    <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#9c75ff]">[{n}]</p>
    <h2 className="mt-3 font-display text-[36px] font-bold md:text-[52px]">{title}</h2>
    <div className="mt-10">{children}</div>
  </section>
);

export default function Brand() {
  return (
    <div data-testid="brand-page">
      <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#9c75ff]">Brand Kit</p>
      <h1 className="rise mt-4 font-condensed text-[56px] font-extrabold uppercase leading-[0.9] tracking-[-0.03em] md:text-[104px]">Orderly Brand<br />+ Design Guidelines</h1>
      <p className="mt-6 max-w-[640px] text-[17px] leading-[1.65] text-white/65">Orderly’s official brand and design guidelines. This site defines our visual system, tone, and creative standards to ensure consistency across products, marketing, and partnerships.</p>
      <a href={`${A}/Orderly_Logos.zip`} download data-testid="brand-download-all" className="btn-primary mt-8 inline-flex items-center gap-2 rounded-full px-7 py-4 font-display font-semibold"><Download className="h-4 w-4" /> Download logo suite</a>

      <Section n="01" title="Logo" testid="brand-logos">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LOGOS.map((l) => (
            <div key={l.file} className="overflow-hidden rounded-[20px] border border-white/10 bg-[#130e1d]">
              <div className="flex h-[180px] items-center justify-center p-8" style={{ background: l.bg }}><img src={l.preview} alt={l.name} className="max-h-[90px] max-w-full object-contain" /></div>
              <div className="flex items-center justify-between gap-3 p-4">
                <span className="text-[14px] font-semibold">{l.name}</span>
                <span className="flex gap-2">
                  {[l.file, l.alt].filter(Boolean).map((f) => (
                    <a key={f} href={`${A}/${f}`} download data-testid={`brand-download-${f.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[13px] hover:bg-[#6700ce]"><Download className="h-3.5 w-3.5" /> {f.split(".").pop().toUpperCase()}</a>
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PACKS.map((p) => (
            <a key={p.file} href={`${A}/${p.file}`} download data-testid={`brand-download-${p.file.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="flex items-center justify-between gap-4 rounded-[16px] border border-white/10 px-5 py-4 transition-colors hover:border-[#9c75ff] hover:bg-white/[0.03]">
              <span><span className="block font-display font-semibold">{p.name}</span><span className="block text-[13px] text-white/55">{p.desc} · ZIP {p.size}</span></span>
              <Download className="h-5 w-5 shrink-0 text-[#9c75ff]" />
            </a>
          ))}
        </div>
      </Section>

      <Section n="02" title="Color" testid="brand-colors">
        {COLORS.map((g) => (
          <div key={g.group} className="mb-10">
            <h3 className="mb-4 font-mono text-[12px] uppercase tracking-[0.16em] text-white/55">{g.group}</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{g.items.map(([n, h]) => <Swatch key={n} name={n} hex={h} />)}</div>
          </div>
        ))}
        <p className="text-[13px] text-white/45">Click a swatch to copy its hex value.</p>
      </Section>

      <Section n="03" title="Typography" testid="brand-typography">
        <div className="rounded-[24px] border border-white/10 bg-[#130e1d] p-8">
          <p className="font-display text-[64px] font-bold leading-none md:text-[96px]">Aa</p>
          <p className="mt-4 font-display text-[22px] font-semibold">Atyp BL — Display &amp; Text</p>
          <p className="mt-2 max-w-[620px] text-white/60">Orderly’s typeface is Atyp BL by Suitcase Type Foundry, used for headlines (Display) and UI/body copy (Text). DM Mono is used for data, labels and code.</p>
          <a href={`${A}/Orderly-Font.zip`} download data-testid="brand-download-font" className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/70 px-5 py-2.5 text-[14px] font-semibold hover:bg-white hover:text-black"><Download className="h-4 w-4" /> Orderly Font (ZIP 1.3 MB)</a>
        </div>
      </Section>

      <Section n="04" title="Usage" testid="brand-usage">
        <img src={`${A}/Logo-Sizes.png`} alt="Logo minimum sizes" className="w-full max-w-[760px] rounded-[16px] bg-white p-4" />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {RULES.map(([t, list]) => (
            <div key={t} className={`rounded-[20px] border p-6 ${t === "Do" ? "border-[#1DF6B5]/30" : "border-[#FF6390]/30"}`}>
              <h3 className={`font-display text-[22px] font-bold ${t === "Do" ? "text-[#1DF6B5]" : "text-[#FF6390]"}`}>{t}</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] text-white/70">{list.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
