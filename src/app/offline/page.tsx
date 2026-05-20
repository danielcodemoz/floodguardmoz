"use client";

import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";

export default function OfflinePage() {
  const { locale } = useLocale();

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-6 px-4 pb-16 pt-10">
      <Card className="w-full border-border shadow-sm">
        <CardHeader className="text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {t("offlinePage", "kicker", locale)}
          </p>
          <CardTitle className="mt-2 flex items-start justify-center gap-3 text-2xl sm:text-[1.75rem]">
            <WifiOff className="mt-1 h-7 w-7 shrink-0 text-primary" aria-hidden />
            {t("offlinePage", "title", locale)}
          </CardTitle>
          <CardDescription className="text-base leading-relaxed">
            {t("offlinePage", "body", locale)}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild>
            <Link href="/education">{t("offlinePage", "education", locale)}</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard">{t("offlinePage", "retry", locale)}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
