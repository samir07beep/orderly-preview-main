const fs = require("fs");
const path = require("path");
const JavaScriptObfuscator = require("javascript-obfuscator");

const dir = path.join(__dirname, "..", "build", "static", "js");
if (!fs.existsSync(dir)) {
  console.error("no build/static/js — run craco build first");
  process.exit(1);
}

const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js"));

for (const f of files) {
  const p = path.join(dir, f);
  const code = fs.readFileSync(p, "utf8");
  if (code.length < 2000) continue;
  const started = Date.now();
  const out = JavaScriptObfuscator.obfuscate(code, {
    compact: true,
    target: "browser",
    identifierNamesGenerator: "hexadecimal",
    renameGlobals: false,
    selfDefending: true,
    stringArray: true,
    stringArrayThreshold: 0.85,
    stringArrayEncoding: ["base64"],
    stringArrayRotate: true,
    stringArrayShuffle: true,
    splitStrings: true,
    splitStringsChunkLength: 6,
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 0.3,
    deadCodeInjection: false,
    numbersToExpressions: true,
    simplify: true,
    disableConsoleOutput: true,
    debugProtection: false,
    unicodeEscapeSequence: false,
  }).getObfuscatedCode();

  fs.writeFileSync(p, out);
  console.log(`${f}  ${(code.length / 1024).toFixed(0)}k → ${(out.length / 1024).toFixed(0)}k  ${Date.now() - started}ms`);
}