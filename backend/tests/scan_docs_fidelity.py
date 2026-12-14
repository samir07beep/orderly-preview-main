# Phase 7 helper: scan all docs pages for raw MDX markers outside code (not a pytest file)
import os, re, collections, concurrent.futures as cf, requests
B = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
nav = requests.get(f"{B}/api/docs/nav").json()
paths = list(dict.fromkeys(p["path"] for t in nav for g in t["groups"] for p in g["pages"]))
PAT = {
    "card": r"\[card\]", "accordion": r"\[accordion\]", "tab": r"\[tab\]", "theme": r"theme=\{null\}",
    "jsx": r"&lt;(Card|CardGroup|Accordion|AccordionGroup|Tabs?|Note|Warning|Tip|Info|Steps?|Frame|Check|ParamField|ResponseField|Expandable|CodeGroup)\b",
    "jsxclose": r"&lt;/(Card|Accordion|Tabs?|Note|Warning|Tip|Info|Steps?|Frame|CodeGroup)&gt;",
    "rawgt": r"<p>&gt; ", "mdlink": r"\]\(/", "mdimg": r"!\[[^\]]*\]\(",
    "ext": r'href="https?://(www\.)?orderly\.network/docs',
}
hits = collections.defaultdict(list)
stats = collections.Counter()
def f(p):
    r = requests.get(f"{B}/api/docs/page", params={"path": p}, timeout=60)
    return p, r.json()
with cf.ThreadPoolExecutor(16) as ex:
    for p, d in ex.map(f, paths):
        h = d["html"]
        for k in ["doc-card", "doc-accordion", "doc-tab-btn", "doc-callout", "doc-table", "<img", "doc-code", "doc-endpoint"]:
            if k in h: stats[k] += 1
        if not d.get("title"): hits["notitle"].append(p)
        if len(re.sub(r"<[^>]+>", "", h).strip()) < 30: hits["tiny"].append(p)
        stripped = re.sub(r"<pre.*?</pre>", "", h, flags=re.S)
        stripped = re.sub(r"<code.*?</code>", "", stripped, flags=re.S)
        for k, pat in PAT.items():
            src = h if k == "ext" else stripped
            m = re.search(pat, src)
            if m: hits[k].append((p, src[max(0, m.start()-80):m.end()+80]))
print("pages", len(paths)); print(dict(stats))
for k, v in hits.items():
    print(f"== {k}: {len(v)}")
    for x in v[:5]: print("  ", x)
