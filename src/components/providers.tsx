"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LocaleProvider } from "@/hooks/use-locale";
import { BrandProvider } from "@/hooks/use-brand";
import { BrandTitleSync } from "@/components/brand/brand-title-sync";
import { RegisterServiceWorker } from "@/components/pwa/register-service-worker";
import { HtmlLang } from "@/components/html-lang";
import { NavigationProgress } from "@/components/layout/navigation-progress";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <LocaleProvider>
        <BrandProvider>
        <BrandTitleSync />
        <HtmlLang />
        <TooltipProvider delayDuration={150}>
          <RegisterServiceWorker />
          <NavigationProgress />
          {children}
          <Toaster richColors closeButton position="top-center" />
        </TooltipProvider>
        </BrandProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
