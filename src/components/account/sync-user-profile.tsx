"use client";

import { useEffect } from "react";
import { getOrCreateUserId } from "@/lib/session";

export function SyncUserProfile() {
  useEffect(() => {
    const id = getOrCreateUserId();
    void fetch("/api/user/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }, []);

  return null;
}
