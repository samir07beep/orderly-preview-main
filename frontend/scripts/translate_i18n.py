"""One-off build-time translator: src/locales/catalog.json -> src/locales/<lang>.json (en -> target)."""
import asyncio
import json
import os
import re
import sys
from pathlib import Path

from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, StreamDone, TextDelta, UserMessage

load_dotenv("/app/backend/.env")
FE = Path("/app/frontend")
LOC = FE / "src" / "locales"
SRC = FE / "scripts" / "source-locales"
LANGS = {"zh-Hans": ("zh", "Simplified Chinese"), "zh-Hant": ("tc", "Traditional Chinese"), "ja": ("ja", "Japanese"), "ko": ("ko", "Korean"),
         "es": ("es", "Spanish"), "fr": ("fr", "French"), "de": ("de", "German"), "pt": ("pt", "Portuguese"), "ru": ("ru", "Russian"),
         "uk": ("uk", "Ukrainian"), "vi": ("vi", "Vietnamese"), "pl": ("pl", "Polish")}
JUNK = re.compile(r"^(rgba?\(|minmax\(|#[0-9a-f]{3,8}$)|^((chart|book|form|pos|mk)\s?)+$", re.I)
BATCH = 90
SYSTEM = ("You translate UI strings of a crypto trading / DeFi infrastructure website (Orderly Network). Return ONLY a JSON object mapping each "
          "input index (string) to its translation. Keep brand and product names (Orderly, Orderly One, OmniVault, Perp Anything, SDK, DEX, "
          "USDC, ORDER, esORDER, VALOR, Snapshot), tickers, numbers, units, URLs, placeholders like {n}, emojis and punctuation style. "
          "Keep leading/trailing spaces. Use concise, natural UI wording. If a string is not human-language text, return it unchanged. "
          "Context: in a perps trading terminal, Limit/Market are order types (limit order, market order), Cross/Isolated are margin modes, "
          "Crypto/TradFi/New listings are market category tabs, Long/Short are trade directions.")


def source_map_all(code: str) -> dict:
    en = json.loads((SRC / "en.json").read_text())
    tr = json.loads((SRC / f"{code}.json").read_text())
    m = {}
    for k, v in en.items():
        if isinstance(v, str) and isinstance(tr.get(k), str):
            m.setdefault(v.strip(), tr[k].strip())
    return m


def source_map(code: str) -> dict:
    en = json.loads((SRC / "en.json").read_text())
    tr = json.loads((SRC / f"{code}.json").read_text())
    m = {}
    for k, v in en.items():
        if isinstance(v, str) and isinstance(tr.get(k), str) and tr[k].strip() and "{{" not in v and len(v.split()) >= 3:
            m.setdefault(v.strip(), tr[k].strip())
    return m


async def llm_batch(lang_name: str, items: list[str], tag: str) -> dict:
    payload = json.dumps({str(i): s for i, s in enumerate(items)}, ensure_ascii=False)
    for attempt in range(4):
        try:
            chat = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"i18n-{tag}-{attempt}", system_message=SYSTEM).with_model("gemini", "gemini-3-flash-preview")
            text = ""
            async for ev in chat.stream_message(UserMessage(text=f"Target language: {lang_name}\n{payload}")):
                if isinstance(ev, TextDelta):
                    text += ev.content
                elif isinstance(ev, StreamDone):
                    break
            data = json.loads(text[text.find("{"): text.rfind("}") + 1])
            return {items[int(k)]: v for k, v in data.items() if k.isdigit() and int(k) < len(items) and isinstance(v, str) and v.strip()}
        except Exception as exc:
            print(tag, "retry", attempt, str(exc)[:120], flush=True)
            await asyncio.sleep(3 * (attempt + 1))
    return {}


async def run_lang(lang: str, sem: asyncio.Semaphore, catalog: list[str]):
    code, name = LANGS[lang]
    path = LOC / f"{lang}.json"
    done = json.loads(path.read_text()) if path.exists() else {}
    src = source_map(code)
    full = source_map_all(code)
    for k in [k for k, v in done.items() if len(k.split()) < 3 and full.get(k) == v and k not in src]:
        del done[k]
    for s in catalog:
        if s not in done and s in src:
            done[s] = src[s]
    todo = [s for s in catalog if s not in done]
    async def one(i, chunk):
        async with sem:
            res = await llm_batch(name, chunk, f"{lang}-{i}")
            done.update(res)
            path.write_text(json.dumps(done, ensure_ascii=False, indent=0, sort_keys=True))
    await asyncio.gather(*(one(i, todo[i:i + BATCH]) for i in range(0, len(todo), BATCH)))
    path.write_text(json.dumps(done, ensure_ascii=False, indent=0, sort_keys=True))
    print(lang, "source", sum(1 for s in catalog if s in src), "total", len(done), "/", len(catalog), flush=True)


async def main():
    catalog = [s for s in json.loads((LOC / "catalog.json").read_text()) if not JUNK.search(s)]
    langs = sys.argv[1:] or list(LANGS)
    sem = asyncio.Semaphore(6)
    await asyncio.gather(*(run_lang(l, sem, catalog) for l in langs))


if __name__ == "__main__":
    asyncio.run(main())
