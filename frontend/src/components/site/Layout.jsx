import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Newsletter } from "@/components/site/Newsletter";

const NO_NEWSLETTER = ["/perp-anything", "/partners", "/blog"];

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const showNewsletter = !NO_NEWSLETTER.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  return (
    <div className="min-h-screen bg-[#090610] text-white">
      <AnnouncementBar />
      <Header />
      <main>
        <Outlet />
      </main>
      {showNewsletter ? <Newsletter /> : <div className="h-16 md:h-24" />}
      <Footer />
    </div>
  );
}
