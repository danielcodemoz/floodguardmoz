"use client";

import { useEffect } from "react";

const isProd = process.env.NODE_ENV === "production";

/** Service workers break local dev whenever chunks change — never register offline shell there. */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    void (async () => {
      if (!isProd) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
        try {
          const names = await caches.keys();
          await Promise.all(
            names.filter((name) => name.includes("floodguard")).map((name) => caches.delete(name)),
          );
        } catch {
          /* ignore */
        }
        return;
      }

      await navigator.serviceWorker.register("/sw.js").catch(() => {
        /* offline bootstrap optional */
      });
    })();
  }, []);

  return null;
}
