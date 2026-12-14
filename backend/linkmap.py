import re
from typing import Optional
from urllib.parse import urlsplit

APP_HOST = re.compile(r"^(?:www\.)?(dex|testnet-dex|dashboard|app|explorer|marketplace)\.orderly\.network$", re.I)
HREF = re.compile(r'(href=["\'])(https?://[^"\']+)(["\'])', re.I)


def _dex(path: str) -> str:
    p = re.sub(r"^/[a-z]{2}(?:-[A-Z]{2})?(?=/|$)", "", path).rstrip("/")
    if p in ("", "/login", "/onboarding", "/cli/login"):
        return "/one"
    for src, dst in (("/board", "/board"), ("/markets/permissionless-listing", "/one/permissionless-listing"),
                     ("/permissionless-listing", "/one/permissionless-listing"), ("/markets", "/one/markets"),
                     ("/distributor", "/one/distributor"), ("/marketplace", "/marketplace")):
        if p == src or p.startswith(src + "/"):
            return dst + p[len(src):] if src in ("/board", "/distributor") else dst
    return "/trade"


def _app(path: str) -> str:
    p = path.rstrip("/")
    for src, dst in (("/staking", "/staking"), ("/vaults", "/vaults"), ("/elixir", "/vaults"),
                     ("/campaigns", "/campaigns"), ("/tradingRewards", "/campaigns"), ("/perp", "/trade")):
        if p == src or p.startswith(src + "/"):
            return dst
    return "/trade"


def _explorer(path: str) -> str:
    p = path.rstrip("/")
    if p.startswith("/api-docs"):
        return "/docs/build-on-omnichain/introduction"
    if re.match(r"^/(tx|address|block|token)/[^/]+$", p) or p in ("/blocks", "/txs", "/tokens"):
        return "/explorer" + p
    return "/explorer"


def internalize(url: Optional[str]) -> Optional[str]:
    if not url or not url.startswith("http"):
        return url
    u = urlsplit(url)
    m = APP_HOST.match(u.hostname or "")
    if not m:
        if re.match(r"^(?:www\.)?orderly\.network$", u.hostname or "", re.I) and u.path.startswith("/docs"):
            p = u.path[5:].removesuffix(".md").rstrip("/") or "/home"
            return f"/docs{p}" + (f"#{u.fragment}" if u.fragment else "")
        return url
    if u.path.startswith("/api/") or u.path.startswith("/stats-service/"):
        return url
    kind = m.group(1).lower()
    if kind in ("dex", "testnet-dex"):
        return _dex(u.path)
    if kind == "dashboard":
        return "/dashboard"
    if kind == "app":
        return _app(u.path)
    if kind == "explorer":
        return _explorer(u.path)
    p = u.path.rstrip("/")
    mm = re.match(r"^/plugins/([^/]+)$", p)
    return f"/marketplace/{mm.group(1)}" if mm else "/marketplace"


def rewrite_html(html: Optional[str]) -> Optional[str]:
    if not html:
        return html
    out = HREF.sub(lambda m: m.group(1) + internalize(m.group(2)) + m.group(3), html)
    return re.sub(r"<a\b[^>]*>", lambda m: re.sub(r'\s+target="_blank"', "", m.group(0)) if re.search(r'href="/', m.group(0)) else m.group(0), out)
