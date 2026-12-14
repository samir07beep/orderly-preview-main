import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export const LANGS = [
  ["en", "English", "en-US"], ["zh-Hans", "简体中文", "zh-CN"], ["zh-Hant", "繁體中文", "zh-TW"], ["ja", "日本語", "ja-JP"], ["ko", "한국어", "ko-KR"],
  ["es", "Español", "es-ES"], ["fr", "Français", "fr-FR"], ["de", "Deutsch", "de-DE"], ["pt", "Português", "pt-PT"], ["ru", "Русский", "ru-RU"],
  ["uk", "Українська", "uk-UA"], ["vi", "Tiếng Việt", "vi-VN"], ["pl", "Polski", "pl-PL"],
];
const KEY = "orderly.lang";
const SKIP = "script,style,code,pre,textarea,svg,[data-i18n-skip],.docs-prose,.article-body,[data-testid=docs-sidebar],[data-testid=docs-toc],[data-testid=docs-mobile-menu]";
const ATTRS = ["placeholder", "title", "aria-label", "alt"];
const known = (l) => LANGS.some(([c]) => c === l);
let dict = {};
let bcp = "en-US";
const orig = new WeakMap();

export const locale = () => bcp;
export const tx = (s) => dict[s] || s;

const patch = (proto, name) => {
  const f = proto[name];
  proto[name] = function (l, o) { return f.call(this, l === undefined || l === "en-US" ? bcp : l, o); };
};
patch(Number.prototype, "toLocaleString");
patch(Date.prototype, "toLocaleString");
patch(Date.prototype, "toLocaleDateString");
patch(Date.prototype, "toLocaleTimeString");

const RUN = /[A-Za-z][A-Za-z'’ -]*[A-Za-z]/g;
const tr = (s) => {
  const t = s.trim();
  if (!t) return s;
  const v = dict[t] ?? dict[t.replace(/\s+/g, " ")];
  if (v) return s.replace(t, v);
  if (!/[\d:·$#%]/.test(t) || t.length > 48 || t.split(/\s+/).length > 6) return s;
  return s.replace(RUN, (run) => dict[run.trim()] ?? run);
};

const doText = (n) => {
  if (!orig.has(n) && !/[A-Za-z]{2}/.test(n.nodeValue)) return;
  if (n.parentElement?.closest(SKIP)) return;
  const cur = n.nodeValue;
  const rec = orig.get(n);
  const src = rec && (cur === rec.out) ? rec.src : cur;
  const out = tr(src);
  if (out !== cur) n.nodeValue = out;
  orig.set(n, { src, out });
};

const doEl = (el) => {
  if (el.closest(SKIP)) return;
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    const key = `__i18n_${a}`;
    const cur = el.getAttribute(a);
    const src = el[key] && cur === el[key].out ? el[key].src : cur;
    const out = tr(src);
    if (out !== cur) el.setAttribute(a, out);
    el[key] = { src, out };
  }
};

const scan = (root) => {
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1) return;
  doEl(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.nextNode(); n; n = w.nextNode()) (n.nodeType === 3 ? doText(n) : doEl(n));
};

let observer;
const observe = () => {
  if (observer) return;
  observer = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") doEl(m.target);
      else m.addedNodes.forEach(scan);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
};

export const setLanguage = async (lng) => {
  const code = known(lng) ? lng : "en";
  dict = code === "en" ? {} : (await import(`../locales/${code}.json`)).default;
  bcp = LANGS.find(([c]) => c === code)[2];
  localStorage.setItem(KEY, code);
  document.documentElement.lang = code;
  await i18n.changeLanguage(code);
  observe();
  scan(document.body);
};

export const initI18n = async () => {
  await i18n.use(initReactI18next).init({ lng: "en", fallbackLng: "en", resources: {}, interpolation: { escapeValue: false } });
  const saved = localStorage.getItem(KEY);
  await setLanguage(saved || "en");
};

export default i18n;
