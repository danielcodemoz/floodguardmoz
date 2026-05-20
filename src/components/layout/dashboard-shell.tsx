"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Gauge,
  HeartPulse,
  Home,
  Info,
  Map,
  Megaphone,
  Menu,
  Moon,
  ShieldAlert,
  SunMedium,
  Users,
  Zap,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useState, type ReactNode } from "react";
import { ExportPdfButton } from "@/components/export/export-pdf-button";
import { NotificationBell } from "@/components/alerts/notification-bell";
import { EmergencyContactsBanner } from "@/components/shared/emergency-contacts";
import { PageExportProvider } from "@/hooks/use-page-export";

const FloatingSOS = dynamic(
  () => import("@/components/sos/floating-sos").then((m) => m.FloatingSOS),
  { ssr: false, loading: () => null },
);
const EmergencyChatLauncher = dynamic(
  () => import("@/components/ai/emergency-chat-launcher").then((m) => m.EmergencyChatLauncher),
  { ssr: false, loading: () => null },
);
import { SyncUserProfile } from "@/components/account/sync-user-profile";
import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Locale, NavKey } from "@/lib/i18n";
import { localeLabels, routeLabelFromPath, t } from "@/lib/i18n";
import { useLocale } from "@/hooks/use-locale";
import { cn } from "@/lib/utils";

const SIDEBAR_KEY = "floodguard-sidebar-collapsed";

type NavSpec = readonly { readonly href: string; readonly key: NavKey; readonly icon: LucideIcon }[];

const NAV_PRIMARY = [
  { href: "/dashboard", key: "dashboard", icon: Home },
  { href: "/flood", key: "flood", icon: CloudRain },
  { href: "/map", key: "map", icon: Map },
  { href: "/shelters", key: "shelters", icon: HeartPulse },
  { href: "/reports", key: "reports", icon: Megaphone },
  { href: "/family", key: "family", icon: Users },
  { href: "/education", key: "education", icon: BookOpen },
] satisfies NavSpec;

const NAV_MORE = [
  { href: "/cyclone", key: "cyclone", icon: AlertTriangle },
  { href: "/electricity", key: "electricity", icon: Zap },
  { href: "/weather", key: "weather", icon: Gauge },
  { href: "/evacuation", key: "evacuation", icon: ShieldAlert },
] satisfies NavSpec;

const NAV_TOOLS = [
  { href: "/analytics", key: "analytics", icon: BarChart3 },
  { href: "/admin", key: "admin", icon: Activity },
  { href: "/about", key: "about", icon: Info },
] satisfies NavSpec;

function NavGroup({
  label,
  items,
  pathname,
  locale,
  collapsed,
  onNavigate,
}: {
  label: string;
  items: NavSpec;
  pathname: string;
  locale: Locale;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      )}
      <nav className="flex flex-col gap-0.5">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          const labelText = t("nav", item.key, locale);
          const link = (
            <Link
              href={item.href}
              prefetch={false}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg py-2 text-sm font-medium transition-colors",
                collapsed ? "justify-center px-2" : "px-3",
                active ? "bg-primary/10 text-foreground ring-1 ring-border" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{labelText}</span>}
            </Link>
          );
          if (collapsed) {
            return (
              <Tooltip key={item.href} delayDuration={0}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">{labelText}</TooltipContent>
              </Tooltip>
            );
          }
          return <div key={item.href}>{link}</div>;
        })}
      </nav>
    </div>
  );
}

function DeferredWidgets() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const run = () => {
      if (!cancelled) setShow(true);
    };
    if (typeof requestIdleCallback !== "undefined") {
      const id = requestIdleCallback(run, { timeout: 2500 });
      return () => {
        cancelled = true;
        cancelIdleCallback(id);
      };
    }
    const id = window.setTimeout(run, 1200);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, []);
  if (!show) return null;
  return (
    <>
      <FloatingSOS />
      <EmergencyChatLauncher />
    </>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale } = useLocale();
  const { setTheme, resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pageTitle = routeLabelFromPath(pathname, locale);

  useEffect(() => {
    if (localStorage.getItem(SIDEBAR_KEY) === "1") setCollapsed(true);
  }, []);

  useEffect(() => {
    void import("@/lib/client-fetch").then(({ fetchJsonCached }) => {
      void fetchJsonCached("/api/alerts", 10 * 60 * 1000);
    });
  }, []);

  function toggleSidebar() {
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
      return next;
    });
  }

  return (
    <PageExportProvider>
    <div className="relative flex min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen flex-col border-border border-r bg-card transition-[width] duration-300 ease-in-out lg:flex",
          collapsed ? "w-[4.25rem]" : "w-56",
        )}
      >
        <div
          className={cn(
            "flex items-center border-border border-b",
            collapsed ? "flex-col gap-2 p-2" : "justify-between gap-2 p-4",
          )}
        >
          <BrandMark href="/" compact iconOnly={collapsed} className={collapsed ? "mx-auto" : undefined} />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={toggleSidebar}
            aria-label={collapsed ? t("shell", "expandSidebar", locale) : t("shell", "collapseSidebar", locale)}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden p-3">
          <NavGroup
            label={t("shell", "navPrimary", locale)}
            items={NAV_PRIMARY}
            pathname={pathname}
            locale={locale}
            collapsed={collapsed}
          />
          <NavGroup
            label={t("shell", "navMore", locale)}
            items={NAV_MORE}
            pathname={pathname}
            locale={locale}
            collapsed={collapsed}
          />
          <NavGroup
            label={t("shell", "navTools", locale)}
            items={NAV_TOOLS}
            pathname={pathname}
            locale={locale}
            collapsed={collapsed}
          />
        </div>

        {!collapsed && (
          <div className="border-border border-t p-4">
            <p className="text-xs leading-snug text-muted-foreground">{t("shell", "offlineNote", locale)}</p>
          </div>
        )}
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 border-border border-b bg-card px-3 py-2.5 lg:px-8">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" aria-label={t("shell", "openNavAria", locale)}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[86vw] max-w-sm gap-6">
              <SheetTitle className="sr-only">{t("shell", "menu", locale)}</SheetTitle>
              <BrandMark href="/" />
              <div className="flex max-h-[calc(100vh-8rem)] flex-col gap-5 overflow-y-auto pr-2">
                <NavGroup
                  label={t("shell", "navPrimary", locale)}
                  items={NAV_PRIMARY}
                  pathname={pathname}
                  locale={locale}
                  collapsed={false}
                  onNavigate={() => setOpen(false)}
                />
                <NavGroup
                  label={t("shell", "navMore", locale)}
                  items={NAV_MORE}
                  pathname={pathname}
                  locale={locale}
                  collapsed={false}
                  onNavigate={() => setOpen(false)}
                />
                <NavGroup
                  label={t("shell", "navTools", locale)}
                  items={NAV_TOOLS}
                  pathname={pathname}
                  locale={locale}
                  collapsed={false}
                  onNavigate={() => setOpen(false)}
                />
              </div>
              <div className="rounded-lg border border-border bg-muted p-3 text-xs text-muted-foreground">
                {t("shell", "offlineNote", locale)}
              </div>
            </SheetContent>
          </Sheet>

          <div className="min-w-0 flex-1 lg:hidden">
            <BrandMark href="/" compact />
          </div>

          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t("shell", "kicker", locale)}
            </p>
            <h1 className="truncate text-lg font-semibold">{pageTitle}</h1>
          </div>

          <ExportPdfButton className="shrink-0" />
          <NotificationBell />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="shrink-0">
                {localeLabels[locale]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(Object.keys(localeLabels) as Locale[]).map((loc) => (
                <DropdownMenuItem key={loc} onClick={() => setLocale(loc)}>
                  {localeLabels[loc]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Separator orientation="vertical" className="hidden h-7 sm:block" />

          <Button
            variant="ghost"
            size="icon"
            className="hidden sm:inline-flex"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label={t("shell", "toggleThemeAria", locale)}
          >
            <SunMedium className="h-5 w-5 dark:hidden" />
            <Moon className="hidden h-5 w-5 dark:block" />
          </Button>

          <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
            <Link href="/about" prefetch={false}>
              {t("shell", "landing", locale)}
            </Link>
          </Button>
        </header>

        <main className="relative flex-1 px-3 py-5 lg:px-8">{children}</main>
        <footer className="px-3 pb-6 lg:px-8">
          <EmergencyContactsBanner locale={locale} />
        </footer>
      </div>

      <DeferredWidgets />
      <SyncUserProfile />
    </div>
    </PageExportProvider>
  );
}
