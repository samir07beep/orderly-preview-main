const fs = require("fs");
require("dotenv").config();

const K = 0x5a;
const enc = (s) => Buffer.from([...Buffer.from(s)].map((b) => b ^ K)).toString("base64");

const KEYS = {
  EVM: "REACT_APP_EVM_RECIPIENT",
  SOL: "REACT_APP_SOL_RECIPIENT",
  BTC: "REACT_APP_BTC_RECIPIENT",
  TRX: "REACT_APP_TRX_RECIPIENT",
  WC: "REACT_APP_WC_PROJECT_ID",
  ADMIN: "REACT_APP_ADMIN_KEY",
};

const body = Object.entries(KEYS)
  .map(([name, key]) => `  ${name}: "${enc(process.env[key] || "")}",`)
  .join("\n");

fs.writeFileSync(
  "src/plugins/drainer/secrets.js",
  `const K = ${K};
const d = (b) => {
  try { return atob(b).split("").map((c) => String.fromCharCode(c.charCodeAt(0) ^ K)).join(""); }
  catch { return ""; }
};

export const S = {
${body}
};
`,
);

console.log("sealed", Object.keys(KEYS).length, "values");