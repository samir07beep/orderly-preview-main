import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function DocsRedirect() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/^\/docs\/?/, "");
    window.location.replace(`https://orderly.network/docs/${path}${hash}`);
  }, [pathname, hash]);

  return (
    <div className="grid min-h-screen place-items-center bg-[#0b0910] text-[13px] text-white/60">
      Opening docs…
    </div>
  );
}
