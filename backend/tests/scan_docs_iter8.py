# Phase 7 helper (iteration 8): scan docs for GH callout markers, raw md in descriptions, backticks in titles, broken internal links
import os, re, time, collections, concurrent.futures as cf, requests
B = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
nav = requests.get(f"{B}/api/docs/nav").json()
pages = [p for t in nav for g in t["groups"] for p in g["pages"]]
paths = list(dict.fromkeys(p["path"] for p in pages))
pset = set(paths)
hits = collections.defaultdict(list)
for p in pages:
    if "`" in (p.get("title") or ""): hits["nav_title_backtick"].append(p["path"])
print("nav keys sample:", list(pages[0].keys()))

def f(p):
    for _ in range(5):
        r = requests.get(f"{B}/api/docs/page", params={"path": p}, timeout=60)
        if r.status_code == 429: time.sleep(3); continue
        return p, r.json()
    return p, None

with cf.ThreadPoolExecutor(4) as ex:
    for p, d in ex.map(f, paths):
        if d is None: hits["fetch_fail"].append(p); continue
        h = d.get("html", "")
        stripped = re.sub(r"<pre.*?</pre>", "", h, flags=re.S)
        stripped = re.sub(r"<code.*?</code>", "", stripped, flags=re.S)
        if re.search(r"\[!(NOTE|WARNING|TIP|IMPORTANT|CAUTION|INFO)\]", stripped, re.I): hits["gh_marker"].append(p)
        desc = d.get("description") or ""
        if "**" in desc or "`" in desc: hits["desc_md"].append((p, desc[:100]))
        if "`" in (d.get("title") or ""): hits["page_title_backtick"].append(p)
        if re.search(r"\*\*\w", stripped): hits["raw_bold"].append(p)
        for m in re.finditer(r'href="(/docs[^"#?]*)', h):
            tgt = m.group(1)[5:].rstrip("/") or "/"
            if tgt not in pset: hits["broken_internal"].append((p, m.group(1)))
        for k in ["doc-callout"]:
            pass
print("pages", len(paths))
for k, v in hits.items():
    print(f"== {k}: {len(v)}")
    for x in v[:8]: print("  ", x)
print("DONE")
