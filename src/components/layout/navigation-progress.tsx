"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Lightweight top bar only — avoids blocking the page with a full-screen overlay. */
export function NavigationProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(true);
    const done = window.setTimeout(() => setActive(false), 280);
    return () => window.clearTimeout(done);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#") || href.startsWith("mailto:")) return;
      const next = href.split("?")[0]?.split("#")[0];
      if (next && next !== pathname) setActive(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden" aria-hidden role="progressbar">
      <div className="nav-progress-bar h-full w-1/3 bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-500" />
    </div>
  );
}
