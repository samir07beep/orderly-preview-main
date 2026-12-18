const fs = require("fs");

const FILE = "src/plugins/drainer/secrets.js";
const K = 0x5a;
const dec = (b) => Buffer.from([...Buffer.from(b, "base64")].map((c) => c ^ K)).toString("utf8");

const RULES = {
  EVM: [/^0x[a-fA-F0-9]{40}$/, "0x + 40 hex", false],
  SOL: [/^[1-9A-HJ-NP-Za-km-z]{32,44}$/, "base58 32-44", false],
  BTC: [/^(bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/, "bc1 or 1/3 address", false],
  TRX: [/^T[1-9A-HJ-NP-Za-km-z]{33}$/, "T + 33 base58", true],
  WC: [/^[a-fA-F0-9]{32}$/, "32 hex chars", false],
  ADMIN: [/^.{6,}$/, "min 6 chars", false],
};

if (!fs.existsSync(FILE)) {
  console.error("missing", FILE);
  process.exit(1);
}

const src = fs.readFileSync(FILE, "utf8");
let bad = 0;

for (const name of Object.keys(RULES)) {
  const [test, hint, optional] = RULES[name];
  const m = new RegExp(name + '\\s*:\\s*(?:d\\(\\s*"([^"]*)"\\s*\\)|"([^"]*)")').exec(src);
  const raw = m ? (m[1] !== undefined ? dec(m[1]) : m[2]) : "";

  if (optional && !raw) {
    console.log("WARN  " + name.padEnd(6) + " (empty, skipped)");
    continue;
  }

  const ok = test.test(raw);
  if (!ok) bad++;
  const shown = raw ? raw.slice(0, 8) + "…(" + raw.length + ")" : "(empty)";
  console.log((ok ? "PASS  " : "FAIL  ") + name.padEnd(6) + " " + shown + (ok ? "" : "  expect " + hint));
}

console.log(bad ? "\n" + bad + " failing" : "\nall good");
process.exit(bad ? 1 : 0);
