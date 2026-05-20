"use client";

import { useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  Cloud,
  Flame,
  HeartPulse,
  Phone,
  PhoneCall,
  ShieldAlert,
  Siren,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import {
  MOZAMBIQUE_EMERGENCY_CONTACTS,
  type EmergencyContact,
} from "@/lib/emergency-contacts";
import { cn } from "@/lib/utils";

const ICONS: Record<EmergencyContact["iconKey"], LucideIcon> = {
  police: ShieldAlert,
  fire: Flame,
  ambulance: HeartPulse,
  "civil-protection": Siren,
  weather: Cloud,
  gbv: UserRound,
  general: AlertCircle,
};

const ICON_BG: Record<EmergencyContact["iconKey"], string> = {
  police: "bg-blue-700",
  fire: "bg-red-600",
  ambulance: "bg-emerald-700",
  "civil-protection": "bg-amber-600",
  weather: "bg-cyan-700",
  gbv: "bg-violet-700",
  general: "bg-slate-900",
};

const NUMBER_TEXT: Record<EmergencyContact["iconKey"], string> = {
  police: "text-blue-700 dark:text-blue-300",
  fire: "text-red-700 dark:text-red-300",
  ambulance: "text-emerald-700 dark:text-emerald-300",
  "civil-protection": "text-amber-700 dark:text-amber-300",
  weather: "text-cyan-700 dark:text-cyan-300",
  gbv: "text-violet-700 dark:text-violet-300",
  general: "text-slate-900 dark:text-slate-100",
};

export function EmergencyContactsCard({
  locale,
  className,
  compact = false,
}: {
  locale: Locale;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Card className={cn("overflow-hidden border-rose-300 shadow-md dark:border-rose-700", className)}>
      <header className="flex items-center gap-3 bg-rose-600 px-4 py-3 text-white">
        <div className="flex h-10 w-10 items-center justify-center bg-white/15 ring-2 ring-white/40">
          <PhoneCall className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-base font-bold leading-tight">{t("emergency", "title", locale)}</p>
          <p className="truncate text-xs text-white/90">{t("emergency", "subtitle", locale)}</p>
        </div>
      </header>
      <CardContent
        className={cn(
          "grid gap-2 bg-white p-3 dark:bg-slate-900",
          compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {MOZAMBIQUE_EMERGENCY_CONTACTS.map((contact) => (
          <ContactRow key={contact.id} contact={contact} locale={locale} />
        ))}
      </CardContent>
      <footer className="border-t border-rose-200 bg-rose-50 px-4 py-2 text-[11px] text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-100">
        {t("emergency", "verifyNote", locale)}
      </footer>
    </Card>
  );
}

function ContactRow({ contact, locale }: { contact: EmergencyContact; locale: Locale }) {
  const Icon = ICONS[contact.iconKey];
  const iconBg = ICON_BG[contact.iconKey];
  const numberText = NUMBER_TEXT[contact.iconKey];
  const name = t("emergency", contact.nameKey, locale);
  const org = contact.orgKey ? t("emergency", contact.orgKey, locale) : null;

  return (
    <a
      href={`tel:${contact.dialNumber}`}
      className={cn(
        "group flex items-center gap-3 border-2 border-slate-200 bg-white p-2.5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-800",
        contact.primary && "border-rose-500 bg-rose-50 dark:border-rose-400 dark:bg-rose-950/40",
      )}
      aria-label={`${name} — ${contact.displayNumber}`}
    >
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center text-white shadow-sm",
          iconBg,
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">{name}</p>
        {org ? (
          <p className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">{org}</p>
        ) : null}
      </div>
      <span className={cn("shrink-0 text-base font-extrabold tabular-nums", numberText)}>
        {contact.displayNumber}
      </span>
    </a>
  );
}

/**
 * Sticky collapsible banner for use site-wide — students can tap it to expand.
 * Sits at the bottom of `main`, above the floating SOS button.
 */
export function EmergencyContactsBanner({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-auto mt-6 max-w-6xl px-3 lg:px-0">
      <div className="overflow-hidden border-2 border-rose-300 shadow-md dark:border-rose-700">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 bg-rose-600 px-4 py-3 text-left text-white transition-colors hover:bg-rose-700"
          {...(open ? { "aria-expanded": "true" as const } : { "aria-expanded": "false" as const })}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center bg-white/15 ring-2 ring-white/40">
              <Phone className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight">{t("emergency", "bannerTitle", locale)}</p>
              <p className="text-[11px] text-white/90">{t("emergency", "bannerHint", locale)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-bold tabular-nums sm:inline">
              112 · 119 · 198 · 117 · 1717
            </span>
            <ChevronDown
              className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
            />
          </div>
        </button>
        {open ? (
          <div className="bg-white p-3 dark:bg-slate-900">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {MOZAMBIQUE_EMERGENCY_CONTACTS.map((contact) => (
                <ContactRow key={contact.id} contact={contact} locale={locale} />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
              <p className="max-w-md text-[11px] text-slate-600 dark:text-slate-300">
                {t("emergency", "verifyNote", locale)}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="border-2 border-slate-300 font-bold text-slate-900 dark:border-slate-600 dark:text-slate-100"
                >
                  <a href="tel:112">112 · {t("emergency", "universal", locale)}</a>
                </Button>
                <Button asChild size="sm" className="bg-rose-600 font-bold text-white hover:bg-rose-700">
                  <a href="tel:119">119 · {t("emergency", "police", locale)}</a>
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
