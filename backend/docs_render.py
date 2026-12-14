"""Render scraped Mintlify markdown exports to HTML (+ TOC, plain text) for /docs."""
import html as H
import json
import re
from linkmap import internalize

import nh3
import yaml
from markdown_it import MarkdownIt
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

SRC = "https://orderly.network/docs"
FMT = HtmlFormatter(nowrap=True, classstyle=True)
GH_CALLOUT = re.compile(r"^\s*\[!(note|tip|warning|info|important|caution|danger)\][ \t]*\n?", re.I)
CALLOUT = re.compile(r"^\s*(?:\*\*)?(note|tip|warning|info|important|caution|danger)(?:\*\*)?\s*[:：]?(?:\*\*)?\s*", re.I)


def slug(text: str) -> str:
    s = re.sub(r"<[^>]+>", "", text).lower()
    s = re.sub(r"[^a-z0-9\s-]", "", s)
    return re.sub(r"[\s-]+", "-", s).strip("-") or "section"


def rewrite_href(href: str) -> str:
    href = internalize(href)
    m = re.match(r"^https?://(?:www\.)?orderly\.network/docs(/[^#?]*)?([#?].*)?$", href)
    if m:
        p = (m.group(1) or "/home").removesuffix(".md").rstrip("/") or "/home"
        return f"/docs{p}{m.group(2) or ''}"
    if href.startswith("/") and not href.startswith("/docs") and not href.startswith("//"):
        p, _, frag = href.partition("#")
        return f"/docs{p.removesuffix('.md')}{'#' + frag if frag else ''}"
    return href


def code_block(code: str, info: str) -> str:
    parts = info.replace("theme={null}", "").split()
    lang = parts[0].lower() if parts else ""
    title = " ".join(p for p in parts[1:] if p not in ("wrap", "lines", "expandable") and not p.startswith("{") and "=" not in p)
    try:
        lexer = get_lexer_by_name({"jsonc": "json", "json5": "json", "ts": "typescript", "py": "python", "sh": "bash", "shell": "bash", "": "text", "mermaid": "text"}.get(lang, lang))
        body = highlight(code, lexer, FMT)
    except ClassNotFound:
        body = H.escape(code)
    head = f'<div class="doc-code-head"><span>{H.escape(title or lang or "code")}</span><button type="button" class="doc-copy" data-testid="doc-copy-button">Copy</button></div>'
    return f'<div class="doc-code" data-lang="{H.escape(lang)}">{head}<pre><code class="hl">{body}</code></pre></div>'


class Renderer:
    def __init__(self):
        self.spec = {}
        self.spec = {}
        self.md = MarkdownIt("commonmark", {"html": False, "linkify": True}).enable(["table", "strikethrough", "linkify"])
        self.toc: list[dict] = []
        self.ids: dict[str, int] = {}
        r = self.md.renderer.rules

        def fence(tokens, idx, options, env):
            t = tokens[idx]
            if t.info.startswith("yaml") and "openapi" in t.info:
                return self.openapi(t.content, t.info)
            return code_block(t.content.rstrip("\n"), t.info)

        def heading_open(tokens, idx, options, env):
            t = tokens[idx]
            inl = tokens[idx + 1]
            text = "".join(c.content for c in (inl.children or []) if c.type in ("text", "code_inline")) or inl.content
            base = slug(text)
            n = self.ids.get(base, 0)
            self.ids[base] = n + 1
            hid = base if n == 0 else f"{base}-{n}"
            if t.tag in ("h2", "h3") and env.get("toc", True):
                self.toc.append({"id": hid, "text": text, "level": int(t.tag[1])})
            return f'<{t.tag} id="{hid}">'

        def link_open(tokens, idx, options, env):
            t = tokens[idx]
            href = rewrite_href(t.attrGet("href") or "")
            t.attrSet("href", href)
            if href.startswith("http"):
                t.attrSet("target", "_blank")
                t.attrSet("rel", "noopener noreferrer")
            return self.md.renderer.renderToken(tokens, idx, options, env)

        def image(tokens, idx, options, env):
            t = tokens[idx]
            src = t.attrGet("src") or ""
            if src.startswith("/"):
                src = f"{SRC}{src}"
            alt = H.escape(t.content or "")
            return f'<img src="{H.escape(src)}" alt="{alt}" loading="lazy" />'

        def table_open(tokens, idx, options, env):
            return '<div class="doc-table"><table>'

        def table_close(tokens, idx, options, env):
            return "</table></div>"

        r["fence"] = fence
        r["heading_open"] = heading_open
        r["link_open"] = link_open
        r["image"] = image
        r["table_open"] = table_open
        r["table_close"] = table_close

    def inline(self, text: str) -> str:
        return self.md.renderInline(text or "", {"toc": False})

    def block(self, text: str, toc: bool = True) -> str:
        return self.md.render(text, {"toc": toc})

    # ---------- OpenAPI ----------
    def resolve(self, schema, seen=0):
        if not isinstance(schema, dict) or seen > 8:
            return schema
        if "$ref" in schema:
            name = schema["$ref"].rsplit("/", 1)[-1]
            return self.resolve((self.spec.get("components", {}).get("schemas", {}) or {}).get(name, {}), seen + 1)
        if "allOf" in schema:
            merged = {"type": "object", "properties": {}, "required": []}
            for part in schema["allOf"]:
                part = self.resolve(part, seen + 1) or {}
                merged["properties"].update(part.get("properties") or {})
                merged["required"] += part.get("required") or []
            return merged
        return schema

    def example_of(self, schema, depth=0):
        schema = self.resolve(schema)
        if not isinstance(schema, dict) or depth > 6:
            return None
        if "example" in schema:
            return schema["example"]
        t = schema.get("type")
        if t == "array" or "items" in schema:
            v = self.example_of(schema.get("items") or {}, depth + 1)
            return [v] if v is not None else []
        if t == "object" or schema.get("properties"):
            return {k: self.example_of(v, depth + 1) for k, v in (schema.get("properties") or {}).items()}
        return {"string": "string", "integer": 0, "number": 0, "boolean": True}.get(t)

    def schema_rows(self, schema: dict, depth: int = 0) -> str:
        schema = self.resolve(schema)
        if not isinstance(schema, dict) or depth > 3:
            return ""
        if schema.get("type") == "array" and isinstance(schema.get("items"), dict):
            schema = schema["items"]
        props = schema.get("properties") or {}
        req = set(schema.get("required") or [])
        out = []
        for name, p in props.items():
            p = self.resolve(p)
            if not isinstance(p, dict):
                continue
            typ = p.get("type") or ("object" if p.get("properties") else "")
            if typ == "array" and isinstance(p.get("items"), dict):
                typ = f"{p['items'].get('type', 'object')}[]"
            enum = f'<p class="doc-field-enum">Available options: {", ".join(f"<code>{H.escape(str(e))}</code>" for e in p["enum"])}</p>' if p.get("enum") else ""
            child = self.schema_rows(p, depth + 1)
            child_html = f'<details class="doc-expandable"><summary>Show child attributes</summary>{child}</details>' if child else ""
            out.append(
                f'<div class="doc-field"><div class="doc-field-head"><span class="doc-field-name">{H.escape(name)}</span>'
                f'<span class="doc-field-type">{H.escape(typ)}</span>{"<span class=doc-field-req>required</span>" if name in req else ""}</div>'
                f'<div class="doc-field-desc">{self.inline(str(p.get("description") or ""))}</div>{enum}{child_html}</div>'
            )
        return "".join(out)

    def openapi(self, spec_text: str, info: str) -> str:
        bits = info.split()
        method, path = (bits[2].upper(), bits[3]) if len(bits) >= 4 else ("GET", "")
        try:
            spec = yaml.safe_load(spec_text) or {}
        except yaml.YAMLError:
            return code_block(spec_text, "yaml")
        self.spec = spec
        op = ((spec.get("paths") or {}).get(path) or {}).get(method.lower()) or {}
        servers = spec.get("servers") or []
        base = servers[0]["url"] if servers else ""
        html = [f'<div class="doc-endpoint" data-testid="doc-endpoint"><span class="doc-method doc-method-{method.lower()}">{method}</span>'
                f'<code class="doc-path">{H.escape(base)}{H.escape(path)}</code></div>']
        if len(servers) > 1:
            html.append('<p class="doc-servers">' + " · ".join(f'{H.escape(s.get("description", ""))}: <code>{H.escape(s["url"])}</code>' for s in servers) + "</p>")
        self.toc.append({"id": "parameters", "text": "Parameters", "level": 2}) if op.get("parameters") or op.get("requestBody") else None
        params = op.get("parameters") or []
        if params:
            groups: dict[str, list] = {}
            for p in params:
                groups.setdefault(p.get("in", "query"), []).append(p)
            html.append('<h2 id="parameters">Parameters</h2>')
            for where, ps in groups.items():
                html.append(f'<h3 class="doc-sub">{H.escape(where.title())} parameters</h3>')
                for p in ps:
                    sch = p.get("schema") or {}
                    html.append(
                        f'<div class="doc-field"><div class="doc-field-head"><span class="doc-field-name">{H.escape(p.get("name", ""))}</span>'
                        f'<span class="doc-field-type">{H.escape(str(sch.get("type", "")))}</span>{"<span class=doc-field-req>required</span>" if p.get("required") else ""}</div>'
                        f'<div class="doc-field-desc">{self.inline(str(p.get("description") or ""))}</div></div>')
        body = (((op.get("requestBody") or {}).get("content") or {}).get("application/json") or {}).get("schema")
        if body:
            if not params:
                html.append('<h2 id="parameters">Parameters</h2>')
            html.append('<h3 class="doc-sub">Body</h3>' + self.schema_rows(body))
        responses = op.get("responses") or {}
        if responses:
            self.toc.append({"id": "response", "text": "Response", "level": 2})
            html.append('<h2 id="response">Response</h2>')
            for code, resp in responses.items():
                content = ((resp or {}).get("content") or {}).get("application/json") or {}
                html.append(f'<h3 class="doc-sub"><span class="doc-status">{H.escape(str(code))}</span> {H.escape(str((resp or {}).get("description") or ""))}</h3>')
                html.append(self.schema_rows(content.get("schema") or {}))
                ex = content.get("example")
                if ex is None:
                    exs = content.get("examples") or {}
                    ex = next((v.get("value") for v in exs.values() if isinstance(v, dict)), None)
                if ex is None and content.get("schema"):
                    ex = self.example_of(content["schema"])
                if ex is not None:
                    html.append(code_block(json.dumps(ex, indent=2), f"json Response {code}"))
        return "".join(html)


def _unquote(lines: list[str]) -> str:
    return "\n".join(re.sub(r"^\s*> ?", "", l) for l in lines)


def split_blocks(text: str) -> list[tuple[str, object]]:
    """Top-level split into ('md', text) and ('quote', [lines]) keeping fenced code intact."""
    out: list[tuple[str, object]] = []
    buf: list[str] = []
    lines = text.split("\n")
    i = 0
    fence = None
    while i < len(lines):
        l = lines[i]
        m = re.match(r"^(\s*)(`{3,}|~{3,})", l)
        if fence:
            buf.append(l)
            if m and m.group(2).startswith(fence):
                fence = None
            i += 1
            continue
        if m:
            fence = m.group(2)
            buf.append(l)
            i += 1
            continue
        if l.startswith(">"):
            q = []
            while i < len(lines) and lines[i].startswith(">"):
                q.append(lines[i])
                i += 1
            if buf:
                out.append(("md", "\n".join(buf)))
                buf = []
            out.append(("quote", q))
            continue
        buf.append(l)
        i += 1
    if buf:
        out.append(("md", "\n".join(buf)))
    return out


def render_body(r, text: str, toc: bool = True) -> str:
    parts: list[str] = []
    pending: tuple[str, list] | None = None

    def flush():
        nonlocal pending
        if not pending:
            return
        kind, items = pending
        if kind == "card":
            parts.append(f'<div class="doc-cardgroup">{"".join(items)}</div>')
        elif kind == "tab":
            btns = "".join(f'<button type="button" class="doc-tab-btn{" active" if i == 0 else ""}" data-idx="{i}" data-testid="doc-tab-{i}">{H.escape(t)}</button>' for i, (t, _) in enumerate(items))
            panes = "".join(f'<div class="doc-tab-pane{" active" if i == 0 else ""}" data-idx="{i}">{b}</div>' for i, (_, b) in enumerate(items))
            parts.append(f'<div class="doc-tabs"><div class="doc-tab-bar">{btns}</div>{panes}</div>')
        else:
            parts.append("".join(items))
        pending = None

    def push(kind, item):
        nonlocal pending
        if pending and pending[0] != kind:
            flush()
        if not pending:
            pending = (kind, [])
        pending[1].append(item)

    for kind, val in split_blocks(text):
        if kind == "md":
            if val.strip():
                flush()
                parts.append(r.block(val, toc=toc))
            continue
        inner = _unquote(val)
        mk = re.match(r"\s*\[(card|accordion|tab)\]\s*(.*)", inner)
        if mk:
            first, rest = mk.group(2), inner[mk.end():]
            body = render_body(r, rest, False)
            if mk.group(1) == "card":
                lm = re.match(r"\[(.+?)\]\((.+?)\)", first.strip())
                ttl, href = (lm.group(1), rewrite_href(lm.group(2))) if lm else (first.strip(), None)
                tag = f'<a class="doc-card" href="{H.escape(href)}"' + (' target="_blank" rel="noopener noreferrer"' if href.startswith("http") else "") + ">" if href else '<div class="doc-card">'
                push("card", f'{tag}<p class="doc-card-title">{r.inline(ttl) if not href else H.escape(ttl)}</p><div class="doc-card-body">{body}</div>{"</a>" if href else "</div>"}')
            elif mk.group(1) == "accordion":
                push("acc", f'<details class="doc-accordion"><summary>{r.inline(first.strip())}</summary><div class="doc-accordion-body">{body}</div></details>')
            else:
                push("tab", (first.strip() or "Tab", body))
            continue
        flush()
        gm = GH_CALLOUT.match(inner)
        if gm:
            inner = inner[gm.end():]
        cm = gm or CALLOUT.match(inner)
        kind_c = cm.group(1).lower() if cm else "info"
        kind_c = {"important": "warning", "caution": "warning", "danger": "warning"}.get(kind_c, kind_c)
        parts.append(f'<div class="doc-callout doc-callout-{kind_c}">{render_body(r, inner, False)}</div>')
    flush()
    return "".join(parts)


def render_page(raw: str) -> dict:
    text = re.sub(r"^---\n.*?\n---\n", "", raw, count=1, flags=re.S)
    text = re.sub(r"^> ## Documentation Index\n(?:>.*\n)+", "", text.lstrip(), count=1)
    title, desc = None, None
    m = re.match(r"\s*# (.+)\n", text)
    if m:
        title = m.group(1).replace("`", "").strip()
        text = text[m.end():]
        d = re.match(r"\s*> ([^\n]*)\n(?!>)", text)
        if d and not d.group(1).startswith("["):
            desc = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", d.group(1)).replace("**", "").replace("`", "").strip() or None
            text = text[d.end():]
    r = Renderer()
    parts = [render_body(r, text)]
    if parts:
        parts[-1] = re.sub(r"<p>[^<]*built and hosted on <a[^>]*mintlify[^>]*>.*?</p>", "", parts[-1], flags=re.S | re.I)
    html = nh3.clean(
        "".join(parts),
        tags=nh3.ALLOWED_TAGS | {"details", "summary", "button", "img", "span", "div", "code", "pre", "table", "thead", "tbody", "tr", "th", "td", "input"},
        attributes={"*": {"class", "id", "data-idx", "data-lang", "data-testid"}, "a": {"href", "target"}, "img": {"src", "alt", "loading"}, "button": {"type"}, "td": {"style"}, "th": {"style"}},
        link_rel="noopener noreferrer",
        url_schemes={"http", "https", "mailto"},
    )
    plain = re.sub(r"\s+", " ", H.unescape(re.sub(r"<[^>]+>", " ", html))).strip()
    return {"title": title, "description": desc, "html": html, "toc": r.toc, "text": plain}
