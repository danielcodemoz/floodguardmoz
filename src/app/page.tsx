"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Globe2,
  Map,
  MapPin,
  Megaphone,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BrandMark } from "@/components/brand/brand-mark";
import { HeroWeatherShowcase } from "@/components/visual/weather-icon-3d";
import { EmergencyContactsCard } from "@/components/shared/emergency-contacts";
import { useLocale } from "@/hooks/use-locale";
import { localeLabels, locales, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const STAT_THEMES = [
  {
    border: "border-amber-400/50",
    bg: "bg-gradient-to-br from-amber-500/25 via-orange-600/15 to-amber-900/10",
    iconWrap: "bg-amber-500 text-amber-950",
    value: "text-amber-100",
  },
  {
    border: "border-cyan-400/50",
    bg: "bg-gradient-to-br from-cyan-500/25 via-sky-600/15 to-blue-900/10",
    iconWrap: "bg-cyan-400 text-cyan-950",
    value: "text-cyan-100",
  },
  {
    border: "border-emerald-400/50",
    bg: "bg-gradient-to-br from-emerald-500/25 via-teal-600/15 to-emerald-900/10",
    iconWrap: "bg-emerald-500 text-emerald-950",
    value: "text-emerald-100",
  },
] as const;

const FEATURE_THEMES = [
  {
    href: "/weather",
    border: "hover:border-sky-400/60",
    bg: "bg-gradient-to-br from-sky-600/30 via-sky-900/20 to-slate-900/40",
    icon: Shield,
    iconBg: "bg-sky-500",
    accent: "text-sky-300",
  },
  {
    href: "/shelters",
    border: "hover:border-emerald-400/60",
    bg: "bg-gradient-to-br from-emerald-600/30 via-teal-900/20 to-slate-900/40",
    icon: MapPin,
    iconBg: "bg-emerald-500",
    accent: "text-emerald-300",
  },
  {
    href: "/education",
    border: "hover:border-violet-400/60",
    bg: "bg-gradient-to-br from-violet-600/30 via-purple-900/20 to-slate-900/40",
    icon: BookOpen,
    iconBg: "bg-violet-500",
    accent: "text-violet-300",
  },
] as const;

export default function LandingPage() {
  const { locale, setLocale } = useLocale();
  const [stats, setStats] = useState({ alerts: 0, provinces: 0, shelters: 0 });

  useEffect(() => {
    const id = window.setTimeout(() => {
      void Promise.all([
        fetch("/api/alerts").then((r) => r.json()),
        fetch("/api/weather").then((r) => r.json()),
        fetch("/api/shelters").then((r) => r.json()),
      ])
        .then(([alertsData, weatherData, shelterData]) => {
          setStats({
            alerts: (alertsData.alerts as unknown[])?.length ?? 0,
            provinces: (weatherData.weather as unknown[])?.length ?? 0,
            shelters: shelterData.count ?? (shelterData.shelters as unknown[])?.length ?? 0,
          });
        })
        .catch(() => {});
    }, 80);
    return () => window.clearTimeout(id);
  }, []);

  const statItems = [
    { label: t("landing", "statAlerts", locale), value: stats.alerts, icon: Zap },
    { label: t("landing", "statProvinces", locale), value: stats.provinces, icon: Megaphone },
    { label: t("landing", "statShelters", locale), value: stats.shelters, icon: BookOpen },
  ];

  const features = [
    { title: t("landing", "f1Title", locale), body: t("landing", "f1Body", locale), ...FEATURE_THEMES[0] },
    { title: t("landing", "f2Title", locale), body: t("landing", "f2Body", locale), ...FEATURE_THEMES[1] },
    { title: t("landing", "f3Title", locale), body: t("landing", "f3Body", locale), ...FEATURE_THEMES[2] },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#04080f] text-slate-50">
      <Image
        src="https://images.unsplash.com/photo-1547036967-23d11aacaee0?auto=format&fit=crop&w=1920&q=80"
        alt=""
        fill
        priority
        className="object-cover opacity-[0.22]"
        sizes="100vw"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04080f]/60 via-[#04080f]/88 to-[#04080f]" />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(14,165,233,0.32),transparent)]"
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 lg:px-8">
        <BrandMark href="/dashboard" onDark />
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-white/20 bg-black/40 text-slate-100 backdrop-blur-sm hover:bg-white/10"
              >
                <Globe2 className="mr-2 h-4 w-4" />
                {localeLabels[locale]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {locales.map((loc) => (
                <DropdownMenuItem key={loc} onClick={() => setLocale(loc as Locale)}>
                  {localeLabels[loc]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button asChild size="sm" className="bg-sky-500 font-semibold text-slate-950 hover:bg-sky-400">
            <Link href="/dashboard" prefetch>
              {t("landing", "footerCtaBtn", locale)}
            </Link>
          </Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-14 px-4 pb-20 pt-2 lg:px-8">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="space-y-6"
          >
            <Badge className="border-sky-400/40 bg-sky-500/20 text-sky-100">
              <Sparkles className="mr-1 h-3 w-3" />
              {t("landing", "badge", locale)}
            </Badge>
            <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              {t("landing", "headline", locale)}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-slate-300">{t("landing", "intro", locale)}</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                asChild
                size="lg"
                className="gap-2 bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/35 transition-transform hover:scale-[1.02] hover:bg-sky-400"
              >
                <Link href="/dashboard" prefetch>
                  {t("landing", "btnRisk", locale)}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="gap-2 border-white/50 bg-white/15 text-white shadow-sm transition-transform hover:scale-[1.02] hover:bg-white/25"
              >
                <Link href="/map" prefetch>
                  <Map className="h-4 w-4" />
                  {t("landing", "btnMap", locale)}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="gap-2 bg-violet-600/80 text-white transition-transform hover:scale-[1.02] hover:bg-violet-500"
              >
                <Link href="/reports" prefetch>
                  <Megaphone className="h-4 w-4" />
                  {t("landing", "btnReport", locale)}
                </Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col items-center gap-6"
          >
            <HeroWeatherShowcase />
            <div className="grid w-full max-w-md grid-cols-3 gap-3">
              {statItems.map((stat, i) => {
                const theme = STAT_THEMES[i]!;
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    whileHover={{ scale: 1.04, y: -2 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card className={cn("overflow-hidden border", theme.border, theme.bg)}>
                      <CardContent className="flex flex-col items-center gap-2 p-3 text-center">
                        <div className={cn("rounded-lg p-1.5", theme.iconWrap)}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <p className={cn("text-2xl font-bold tabular-nums", theme.value)}>{stat.value || "—"}</p>
                        <p className="text-[10px] leading-tight text-slate-300">{stat.label}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Link href={feature.href} prefetch className="group block h-full">
                  <Card
                    className={cn(
                      "h-full overflow-hidden border border-white/10 transition-all duration-300",
                      feature.bg,
                      feature.border,
                      "group-hover:shadow-xl group-hover:shadow-black/30",
                    )}
                  >
                    <CardContent className="space-y-3 p-5">
                      <div className={cn("inline-flex rounded-xl p-2.5 text-white shadow-md", feature.iconBg)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className={cn("text-lg font-semibold text-white", feature.accent)}>{feature.title}</p>
                      <p className="text-sm leading-relaxed text-slate-300">{feature.body}</p>
                      <span className={cn("inline-flex items-center gap-1 text-sm font-medium", feature.accent)}>
                        {t("common", "learnMore", locale)}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </section>

        <EmergencyContactsCard locale={locale} className="border-rose-400/40" />

        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-sky-500/30 bg-gradient-to-r from-sky-950/80 via-indigo-950/60 to-slate-900/80 p-6 backdrop-blur-md sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-300">
                {t("landing", "footerCtaTitle", locale)}
              </p>
              <p className="text-base text-slate-200">{t("landing", "footerCtaBody", locale)}</p>
            </div>
            <Button
              asChild
              size="lg"
              className="shrink-0 bg-sky-500 text-slate-950 transition-transform hover:scale-[1.02] hover:bg-sky-400"
            >
              <Link href="/dashboard" prefetch>
                {t("landing", "footerCtaBtn", locale)}
              </Link>
            </Button>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
