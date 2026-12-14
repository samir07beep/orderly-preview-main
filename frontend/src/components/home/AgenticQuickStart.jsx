import { useState } from "react";
import { URLS, ext } from "@/lib/links";
import { SmartLink } from "@/components/site/SmartLink";
import { CopyButton } from "@/components/site/CopyButton";
import { Reveal } from "@/components/site/Reveal";

const CLIENTS = ["claude", "cursor", "vscode", "codex", "opencode"];
const SKILL_CMDS = [
  { comment: "# Install all skills globally", cmd: "npx skills add OrderlyNetwork/skills --all -g" },
  { comment: "# Install the onboarding skill", cmd: "npx skills add OrderlyNetwork/skills --skill orderly-onboarding" },
  { comment: "# Install for all agents", cmd: "npx skills add OrderlyNetwork/skills --all --agent '*' -g" },
];
const MCP_CMD = "npx @orderly.network/mcp-server init --client <name>";
const MCP_URL = "https://mcp.orderly.network";
const CLI_CMD = "curl -fsSL https://orderly.network/cli.sh | sh";

const CmdBox = ({ children, text, testid }) => (
  <div className="flex overflow-hidden rounded-[12px] bg-[#221e30]">
    <code data-testid={`${testid}-text`} className="min-w-0 flex-1 select-all break-all px-5 py-4 font-mono text-[14px] leading-[1.6] md:text-[15px]">
      {children}
    </code>
    <CopyButton text={text} testid={testid} />
  </div>
);

const ALink = ({ href, children, testid }) => (
  <SmartLink href={href} data-testid={testid} className="inline-block text-[14px] text-[#9c75ff] transition-colors hover:text-white">
    {children}
  </SmartLink>
);

const McpTab = () => (
  <div className="space-y-5" data-testid="tab-panel-mcp">
    <p className="text-white/80">Connect the MCP server to your AI client:</p>
    <CmdBox text={MCP_CMD} testid="copy-mcp-command">
      <span className="text-white/40">$ </span><span className="text-[#44ded3]">npx</span> <span className="text-[#9c75ff]">@orderly.network/mcp-server</span> <span className="text-[#fbbf24]">init</span> <span className="text-white/50">--client</span> <span className="text-[#d9c6ff]">&lt;name&gt;</span>
    </CmdBox>
    <p className="text-[13px] text-white/55">Or use the hosted server — no install, Streamable HTTP, no auth:</p>
    <CmdBox text={MCP_URL} testid="copy-mcp-url"><span className="text-[#9c75ff]">{MCP_URL}</span></CmdBox>
    <div className="flex flex-wrap items-center gap-2 font-mono text-[13px]">
      <span className="mr-1 text-white/80">Supported clients:</span>
      {CLIENTS.map((c) => <span key={c} className="rounded-md bg-[#221e30] px-2.5 py-1 text-white/80">{c}</span>)}
    </div>
    <ALink href={URLS.tradingMcp} testid="trading-mcp-link">Need live trading? Use the Trading MCP →</ALink>
  </div>
);

const SkillsTab = () => (
  <div className="space-y-4" data-testid="tab-panel-skills">
    <p className="text-white/80">Install Orderly skills for enhanced agent capabilities:</p>
    {SKILL_CMDS.map((s, i) => (
      <div key={s.cmd} className="flex overflow-hidden rounded-[12px] bg-[#221e30]">
        <div className="min-w-0 flex-1 px-5 py-3">
          <p className="font-mono text-[12px] text-white/40">{s.comment}</p>
          <code data-testid={`copy-skill-${i}-text`} className="select-all break-all font-mono text-[14px]">
            <span className="text-white/40">$ </span><span className="text-[#44ded3]">npx skills add</span> {s.cmd.split("add ")[1]}
          </code>
        </div>
        <CopyButton text={s.cmd} testid={`copy-skill-${i}`} />
      </div>
    ))}
    <p className="text-[13px] text-white/60">
      Two general skills: <code className="font-mono text-[#d9c6ff]">orderly-onboarding</code>, <code className="font-mono text-[#d9c6ff]">orderly-sdk</code>
    </p>
    <p className="text-[13px] text-white/60">
      Flags: <code className="font-mono text-[#d9c6ff]">--all</code> <code className="font-mono text-[#d9c6ff]">-g</code> <code className="font-mono text-[#d9c6ff]">--agent '*'</code>
    </p>
    <ALink href={URLS.skillsRef} testid="skills-reference-link">Full skills reference →</ALink>
  </div>
);

const CliTab = () => (
  <div className="space-y-5" data-testid="tab-panel-cli">
    <p className="text-white/80">Trade perps from the command line with secure OS keychain auth:</p>
    <CmdBox text={CLI_CMD} testid="copy-cli-command">
      <span className="text-white/40">$ </span><span className="text-[#44ded3]">curl</span> <span className="text-white/50">-fsSL</span> <span className="text-[#9c75ff]">https://orderly.network/cli.sh</span> <span className="text-white/50">|</span> <span className="text-[#fbbf24]">sh</span>
    </CmdBox>
    <p className="text-[13px] text-white/60"><span className="text-[#44ded3]">✓</span> Place orders, manage positions, set TP/SL</p>
    <div className="flex flex-wrap gap-6">
      <ALink href={URLS.github} testid="cli-github-link">View on GitHub →</ALink>
      <ALink href={URLS.cliRef} testid="cli-reference-link">Full CLI reference →</ALink>
    </div>
  </div>
);

const TABS = [
  { id: "mcp", label: "MCP Server", C: McpTab },
  { id: "skills", label: "Skills", C: SkillsTab },
  { id: "cli", label: "CLI", C: CliTab },
];

const PanelHead = ({ img, title, sub }) => (
  <div className="flex items-center gap-4">
    <img src={img} alt="" className="h-12 w-12" />
    <div>
      <h3 className="font-display text-[26px] font-bold leading-tight">{title}</h3>
      <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#9c75ff]">{sub}</p>
    </div>
  </div>
);

export const AgenticQuickStart = () => {
  const [tab, setTab] = useState("mcp");
  const Active = TABS.find((t) => t.id === tab).C;
  return (
    <section data-testid="agentic-section" className="container-o py-14 md:py-20">
      <Reveal>
        <h2 className="font-display text-[40px] font-bold tracking-[-0.02em] md:text-[64px]">Agentic Quick Start</h2>
        <p className="mt-3 font-display text-[18px] text-white/70 md:text-[26px]">Get started with Orderly's agentic infrastructure</p>
        <a href={URLS.agentsOverview} {...ext(URLS.agentsOverview)} data-testid="agentic-compare-link" className="mt-5 inline-block font-display text-[18px] font-semibold text-[#9c75ff] hover:text-white">
          Compare all agent surfaces →
        </a>
      </Reveal>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <Reveal className="rounded-[24px] border border-white/5 bg-[#130e1d] p-6 md:p-8" data-testid="agent-panel">
          <PanelHead img="/images/ai-agent.png" title="AI Agent" sub="Autonomous setup" />
          <p className="mt-7 text-white/80">Read the onboarding skill, or browse the full agent docs:</p>
          <div className="mt-4">
            <CmdBox text="orderly.network/skill.md" testid="copy-skill-md"><span className="tracking-wide text-white/80">orderly.network/skill.md</span></CmdBox>
          </div>
          <div className="mt-5"><ALink href={URLS.agentsOverview} testid="agent-full-docs-link">Full agent docs →</ALink></div>
          <p className="mt-6 text-[13px] leading-relaxed text-white/50">
            <span className="text-white/70">Why?</span> The skill covers setup and operations for the CLI and MCPs. The full agent docs compare every surface and cover the safety model.
          </p>
        </Reveal>
        <Reveal delay={120} className="rounded-[24px] border border-white/5 bg-[#130e1d] p-6 md:p-8" data-testid="developer-panel">
          <PanelHead img="/images/developer.png" title="Developer" sub="Manual installation" />
          <p className="mt-7 text-white/80">Install Orderly's agentic tools for your AI client:</p>
          <div className="mt-4 flex w-fit gap-1 rounded-[10px] bg-[#0d0a15] p-1" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                data-testid={`agentic-tab-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`rounded-[8px] px-4 py-2 font-display text-[15px] font-medium transition-colors duration-200 ${tab === t.id ? "bg-[#7c3aed] text-white" : "text-[#9ca3af] hover:text-white"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="mt-6"><Active /></div>
          <div className="mt-6"><ALink href={URLS.agentsOverview} testid="developer-compare-link">Compare all agent surfaces →</ALink></div>
        </Reveal>
      </div>
    </section>
  );
};
