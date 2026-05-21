"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_BRAND, type BrandSettings } from "@/lib/brand-settings";
import { fetchJsonCached, invalidateFetchCache } from "@/lib/client-fetch";

type BrandContextValue = BrandSettings & {
  refresh: () => Promise<void>;
  setLocal: (next: BrandSettings) => void;
};

const BrandContext = createContext<BrandContextValue | null>(null);

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState<BrandSettings>({ ...DEFAULT_BRAND });

  const refresh = useCallback(async () => {
    try {
      const data = await fetchJsonCached<BrandSettings>("/api/settings/brand", 60_000);
      setBrand(data);
    } catch {
      setBrand({ ...DEFAULT_BRAND });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<BrandContextValue>(
    () => ({
      ...brand,
      refresh,
      setLocal: setBrand,
    }),
    [brand, refresh],
  );

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand() {
  const ctx = useContext(BrandContext);
  if (!ctx) {
    return {
      ...DEFAULT_BRAND,
      refresh: async () => {},
      setLocal: () => {},
    };
  }
  return ctx;
}

export function invalidateBrandCache() {
  invalidateFetchCache("/api/settings/brand");
}
