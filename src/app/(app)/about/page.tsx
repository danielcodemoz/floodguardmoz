"use client";

import { useMemo } from "react";
import Link from "next/link";
import { MOZAMBIQUE_EMERGENCY_CONTACTS } from "@/lib/emergency-contacts";
import {
  AlertTriangle,
  BarChart3,
  Bot,
  CloudRain,
  Compass,
  FileDown,
  Globe,
  GraduationCap,
  Home,
  Info,
  LayoutDashboard,
  Map,
  Megaphone,
  Package,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Tone = "sky" | "amber" | "emerald" | "violet" | "rose" | "slate" | "cyan" | "indigo";

type Section = {
  id: string;
  titleKey: string;
  bodyKey: string;
  bulletsKey?: string;
  icon: LucideIcon;
  tone: Tone;
  href?: string;
};

const SECTIONS: Section[] = [
  {
    id: "dashboard",
    titleKey: "section1Title",
    bodyKey: "section1Body",
    bulletsKey: "section1Bullets",
    icon: LayoutDashboard,
    tone: "sky",
    href: "/dashboard",
  },
  {
    id: "weather",
    titleKey: "section2Title",
    bodyKey: "section2Body",
    bulletsKey: "section2Bullets",
    icon: CloudRain,
    tone: "cyan",
    href: "/weather",
  },
  {
    id: "map",
    titleKey: "section3Title",
    bodyKey: "section3Body",
    bulletsKey: "section3Bullets",
    icon: Map,
    tone: "emerald",
    href: "/map",
  },
  {
    id: "assistant",
    titleKey: "section4Title",
    bodyKey: "section4Body",
    bulletsKey: "section4Bullets",
    icon: Bot,
    tone: "indigo",
  },
  {
    id: "family",
    titleKey: "section5Title",
    bodyKey: "section5Body",
    bulletsKey: "section5Bullets",
    icon: Users,
    tone: "rose",
    href: "/family",
  },
  {
    id: "alerts",
    titleKey: "section6Title",
    bodyKey: "section6Body",
    bulletsKey: "section6Bullets",
    icon: AlertTriangle,
    tone: "amber",
  },
  {
    id: "reports",
    titleKey: "section7Title",
    bodyKey: "section7Body",
    bulletsKey: "section7Bullets",
    icon: Megaphone,
    tone: "rose",
    href: "/reports",
  },
  {
    id: "education",
    titleKey: "section8Title",
    bodyKey: "section8Body",
    bulletsKey: "section8Bullets",
    icon: GraduationCap,
    tone: "emerald",
    href: "/education",
  },
  {
    id: "analytics",
    titleKey: "section9Title",
    bodyKey: "section9Body",
    bulletsKey: "section9Bullets",
    icon: BarChart3,
    tone: "violet",
    href: "/analytics",
  },
  {
    id: "pdf",
    titleKey: "section10Title",
    bodyKey: "section10Body",
    bulletsKey: "section10Bullets",
    icon: FileDown,
    tone: "indigo",
  },
  {
    id: "i18n",
    titleKey: "section11Title",
    bodyKey: "section11Body",
    bulletsKey: "section11Bullets",
    icon: Globe,
    tone: "cyan",
  },
  {
    id: "distribution",
    titleKey: "section12Title",
    bodyKey: "section12Body",
    bulletsKey: "section12Bullets",
    icon: Package,
    tone: "slate",
  },
];

type ToneStyles = {
  ring: string;
  /** vibrant solid box (contains an icon or number) */
  iconBox: string;
  /** strong solid color for a standalone icon on transparent */
  iconColor: string;
  /** filled badge / tag */
  chip: string;
  /** card top border accent line */
  border: string;
};

const TONE_STYLES: Record<Tone, ToneStyles> = {
  sky: {
    ring: "before:bg-sky-500",
    iconBox: "bg-sky-500 text-white shadow-md ring-2 ring-sky-300/60",
    iconColor: "text-sky-600 dark:text-sky-400",
    chip: "bg-sky-600 text-white shadow-sm",
    border: "border-t-2 border-t-sky-500",
  },
  amber: {
    ring: "before:bg-amber-500",
    iconBox: "bg-amber-500 text-white shadow-md ring-2 ring-amber-300/60",
    iconColor: "text-amber-600 dark:text-amber-400",
    chip: "bg-amber-500 text-white shadow-sm",
    border: "border-t-2 border-t-amber-500",
  },
  emerald: {
    ring: "before:bg-emerald-500",
    iconBox: "bg-emerald-600 text-white shadow-md ring-2 ring-emerald-300/60",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    chip: "bg-emerald-600 text-white shadow-sm",
    border: "border-t-2 border-t-emerald-500",
  },
  violet: {
    ring: "before:bg-violet-500",
    iconBox: "bg-violet-600 text-white shadow-md ring-2 ring-violet-300/60",
    iconColor: "text-violet-600 dark:text-violet-400",
    chip: "bg-violet-600 text-white shadow-sm",
    border: "border-t-2 border-t-violet-500",
  },
  rose: {
    ring: "before:bg-rose-500",
    iconBox: "bg-rose-600 text-white shadow-md ring-2 ring-rose-300/60",
    iconColor: "text-rose-600 dark:text-rose-400",
    chip: "bg-rose-600 text-white shadow-sm",
    border: "border-t-2 border-t-rose-500",
  },
  slate: {
    ring: "before:bg-slate-500",
    iconBox: "bg-slate-800 text-white shadow-md ring-2 ring-slate-300/60",
    iconColor: "text-slate-700 dark:text-slate-300",
    chip: "bg-slate-800 text-white shadow-sm",
    border: "border-t-2 border-t-slate-500",
  },
  cyan: {
    ring: "before:bg-cyan-500",
    iconBox: "bg-cyan-600 text-white shadow-md ring-2 ring-cyan-300/60",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    chip: "bg-cyan-600 text-white shadow-sm",
    border: "border-t-2 border-t-cyan-500",
  },
  indigo: {
    ring: "before:bg-indigo-500",
    iconBox: "bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300/60",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    chip: "bg-indigo-600 text-white shadow-sm",
    border: "border-t-2 border-t-indigo-500",
  },
};

function parseBullets(raw: string): string[] {
  return raw
    .split("·")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export default function AboutProjectPage() {
  const { locale } = useLocale();

  const exportPayload = useMemo(() => {
    const featureOverview = {
      heading: t("about", "tocTitle", locale),
      table: {
        columns: ["#", t("about", "tocFeatureCol", locale), t("about", "tocSummaryCol", locale)],
        rows: SECTIONS.map((s, idx) => [
          String(idx + 1).padStart(2, "0"),
          t("about", s.titleKey, locale),
          t("about", s.bodyKey, locale),
        ]),
      },
    };

    const detailSections = SECTIONS.map((s, idx) => {
      const bullets = s.bulletsKey ? parseBullets(t("about", s.bulletsKey, locale)) : [];
      return {
        heading: `${String(idx + 1).padStart(2, "0")} - ${t("about", s.titleKey, locale)}`,
        lines: [
          t("about", s.bodyKey, locale),
          ...(bullets.length ? [`${t("about", "highlightsLabel", locale)}:`] : []),
          ...bullets.map((b) => `- ${b}`),
        ],
      };
    });

    return buildExportPayload(
      routeLabelFromPath("/about", locale),
      [
        { heading: t("about", "introHeading", locale), lines: [t("about", "intro", locale)] },
        {
          heading: t("about", "techStackTitle", locale),
          lines: [t("about", "techStackBody", locale)],
        },
        {
          heading: t("about", "dataSourcesTitle", locale),
          lines: [t("about", "dataSourcesBody", locale)],
        },
        featureOverview,
        ...detailSections,
        {
          heading: t("emergency", "title", locale),
          table: {
            columns: [
              t("emergency", "colService", locale),
              t("emergency", "colOrganisation", locale),
              t("emergency", "colNumber", locale),
            ],
            rows: MOZAMBIQUE_EMERGENCY_CONTACTS.map((c) => [
              t("emergency", c.nameKey, locale),
              c.orgKey ? t("emergency", c.orgKey, locale) : "",
              c.displayNumber,
            ]),
          },
        },
        {
          heading: t("about", "closingTitle", locale),
          lines: [t("about", "closingBody", locale), t("about", "exportLine", locale)],
        },
      ],
      t("about", "subtitle", locale),
    );
  }, [locale]);
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-16">
      <PageHeader title={t("about", "title", locale)} description={t("about", "subtitle", locale)}>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Badge variant="success">{t("about", "badge", locale)}</Badge>
          <Badge variant="outline">{t("nav", "about", locale)}</Badge>
        </div>
      </PageHeader>

      <Card className="border-border shadow-sm">
        <CardContent className="space-y-5 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-linear-to-br from-sky-500 to-indigo-600 text-white shadow-md">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {t("shell", "kicker", locale)}
              </p>
              <p className="text-base font-medium leading-relaxed text-foreground">
                {t("about", "intro", locale)}
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <InfoBlock
              icon={Wrench}
              tone="violet"
              title={t("about", "techStackTitle", locale)}
              body={t("about", "techStackBody", locale)}
            />
            <InfoBlock
              icon={Compass}
              tone="emerald"
              title={t("about", "dataSourcesTitle", locale)}
              body={t("about", "dataSourcesBody", locale)}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Info className="h-5 w-5 text-primary" />
            {t("about", "tocTitle", locale)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((s, idx) => {
              const Icon = s.icon;
              const tone = TONE_STYLES[s.tone];
              return (
                <a
                  key={s.id}
                  href={`#section-${s.id}`}
                  className="flex items-center gap-3 border border-border bg-card p-2.5 text-sm transition-colors hover:bg-muted"
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center text-xs font-bold",
                      tone.iconBox,
                    )}
                  >
                    {idx + 1}
                  </div>
                  <Icon className={cn("h-4 w-4 shrink-0", tone.iconColor)} />
                  <span className="truncate font-medium text-foreground">
                    {t("about", s.titleKey, locale)}
                  </span>
                </a>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((section, idx) => {
          const Icon = section.icon;
          const tone = TONE_STYLES[section.tone];
          const body = t("about", section.bodyKey, locale);
          const bullets = section.bulletsKey
            ? parseBullets(t("about", section.bulletsKey, locale))
            : [];

          return (
            <Card
              key={section.id}
              id={`section-${section.id}`}
              className={cn(
                "relative overflow-hidden border-border shadow-sm transition-shadow hover:shadow-md before:absolute before:left-0 before:top-0 before:h-full before:w-1",
                tone.ring,
              )}
            >
              <CardHeader className="pl-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center",
                        tone.iconBox,
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        {String(idx + 1).padStart(2, "0")}
                      </p>
                      <CardTitle className="text-base font-semibold leading-snug">
                        {t("about", section.titleKey, locale)}
                      </CardTitle>
                    </div>
                  </div>
                  {section.href ? (
                    <Link
                      href={section.href}
                      prefetch={false}
                      className="shrink-0 self-start text-xs font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      {routeLabelFromPath(section.href, locale)}
                    </Link>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pl-5">
                <p className="text-sm leading-relaxed text-foreground/80">{body}</p>
                {bullets.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {bullets.map((b) => (
                      <span
                        key={b}
                        className={cn(
                          "inline-flex items-center px-2.5 py-1 text-[11px] font-semibold tracking-wide",
                          tone.chip,
                        )}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-border bg-linear-to-br from-sky-50 to-indigo-50 shadow-sm dark:from-sky-950/40 dark:to-indigo-950/40">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-linear-to-br from-amber-400 to-rose-500 text-white shadow-md">
              <Home className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground">
                {t("about", "closingTitle", locale)}
              </p>
              <p className="text-sm text-muted-foreground">{t("about", "closingBody", locale)}</p>
              <p className="mt-1 text-xs text-muted-foreground/80">
                {t("about", "exportLine", locale)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function InfoBlock({
  icon: Icon,
  tone,
  title,
  body,
}: {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  body: string;
}) {
  const styles = TONE_STYLES[tone];
  return (
    <div className={cn("space-y-2 border border-border bg-card p-4 shadow-xs", styles.border)}>
      <div className="flex items-center gap-2">
        <div className={cn("flex h-9 w-9 items-center justify-center", styles.iconBox)}>
          <Icon className="h-4 w-4" />
        </div>
        <p className="font-semibold text-foreground">{title}</p>
      </div>
      <p className="text-sm leading-relaxed text-foreground/80">{body}</p>
    </div>
  );
}
