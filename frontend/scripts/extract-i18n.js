// Build-time: extract UI strings from JSX/JS sources into src/locales/catalog.json
const fs = require("fs");
const path = require("path");
const { parse } = require("@babel/parser");
const traverse = require("@babel/traverse").default;

const ROOT = path.join(__dirname, "..", "src");
const SKIP_DIRS = ["components/ui", "locales", "data"];
const ATTRS = new Set(["placeholder", "title", "aria-label", "alt", "label", "desc", "description", "sub", "heading", "text", "cta", "children"]);
const out = new Set();

const looksLikeText = (s) => {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length < 2 || t.length > 600 || !/[A-Za-z]{2}/.test(t)) return null;
  if (/^(https?:|mailto:|\/(?!\s)|#|\.(?!\s)|@\/|data:)/.test(t) || /^[\w.-]+\.(js|jsx|png|svg|json|css|mp4|zip)$/.test(t)) return null;
  if (/^[a-z0-9]+(-[a-z0-9]+)+$/.test(t) || /^[a-z]+([A-Z][a-z]+)+$/.test(t) || /^[A-Z0-9_]+$/.test(t) || /^[a-z_]+$/.test(t)) return null;
  const toks = t.split(" ");
  if (!/^[A-Z]/.test(t) && toks.filter((x) => /^[a-z0-9:[\]\/.#%()_-]*[-:[\]\/][a-z0-9:[\]\/.#%()_-]*$/.test(x) || /^(flex|grid|block|hidden|inline|relative|absolute|fixed|sticky|rounded|border|shadow|truncate|uppercase|italic|underline|transition|group|container-o|rise|contents)$/.test(x)).length >= Math.max(1, toks.length / 2)) return null;
  if (/^(GET|POST|PUT|DELETE) /.test(t) || /=>|[{}]|;\S|;$|<\/?[a-z]/.test(t)) return null;
  return t;
};

const walk = (dir) => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const rel = path.relative(ROOT, p);
    if (SKIP_DIRS.some((d) => rel.startsWith(d))) continue;
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(jsx?|tsx?)$/.test(f)) {
      const ast = parse(fs.readFileSync(p, "utf8"), { sourceType: "module", plugins: ["jsx"] });
      traverse(ast, {
        JSXText(n) { const t = looksLikeText(n.node.value); if (t) out.add(t); },
        StringLiteral(n) {
          const par = n.parent;
          if (par.type === "ImportDeclaration" || par.type === "ExportNamedDeclaration") return;
          if (par.type === "JSXAttribute" && /^(className|data-testid|testid|to|href|src|type|id|key|tone|variant|size|name|rel|target|role|style|d|fill|stroke|viewBox|xmlns|dataKey|lang|method|accept|autoComplete|inputMode|pattern|align|side|position|mode|icon|color|stopColor|offset|layout|orientation|animationDelay)$/.test(par.name.name)) return;
          if (par.type === "ObjectProperty" && par.key === n.node) return;
          if (par.type === "CallExpression" && /^(get|post|useApi|useExplorer|setItem|getItem|matchMedia|querySelector|addEventListener|removeEventListener|includes|startsWith|endsWith|split|replace|test|createElement)$/.test(par.callee.property?.name || par.callee.name || "")) return;
          if (par.type === "BinaryExpression" && ["===", "!==", "==", "!="].includes(par.operator)) return;
          const t = looksLikeText(n.node.value); if (t) out.add(t);
        },
        TemplateElement(n) { const t = looksLikeText(n.node.value.cooked || ""); if (t && /\s/.test(t)) out.add(t); },
      });
    }
  }
};
walk(ROOT);
for (const f of ["campaigns.json", "jobs.json", "partners.json"]) {
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "backend", "seed", f), "utf8"));
  const rows = Array.isArray(raw) ? raw : Object.values(raw).find(Array.isArray) || [];
  for (const r of rows) for (const k of ["description", "summary", "category", "team", "location", "type", "status", "tagline"]) if (typeof r[k] === "string") { const t = looksLikeText(r[k]); if (t) out.add(t); }
}
for (const x of JSON.parse(fs.readFileSync(path.join(__dirname, "extra-strings.json"), "utf8"))) out.add(x);
const list = [...out].sort();
fs.mkdirSync(path.join(ROOT, "locales"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "locales", "catalog.json"), JSON.stringify(list, null, 1));
console.log("strings:", list.length, "chars:", list.join("").length);
