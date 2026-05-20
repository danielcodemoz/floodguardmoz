"use client";

import Link from "next/link";
import { MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { buildMapUrl } from "@/lib/assistant-places";

const MARKERS = ["SUMMARY:", "WHAT TO DO NOW:", "WHEN TO SEEK HELP:"] as const;

type Marker = (typeof MARKERS)[number];

type MapLink = { name: string; lat: number; lng: number; hospital?: boolean };

function parseMapLinks(text: string): { body: string; links: MapLink[] } {
  const idx = text.indexOf("MAP_LINKS:");
  if (idx < 0) return { body: text, links: [] };
  const body = text.slice(0, idx).trim();
  const jsonPart = text.slice(idx + "MAP_LINKS:".length).trim();
  try {
    const links = JSON.parse(jsonPart) as MapLink[];
    return { body, links: Array.isArray(links) ? links : [] };
  } catch {
    return { body: text, links: [] };
  }
}

function splitByMarkers(text: string): { marker: Marker; body: string }[] | null {
  const hits: { idx: number; marker: Marker }[] = [];
  for (const m of MARKERS) {
    const idx = text.indexOf(m);
    if (idx >= 0) hits.push({ idx, marker: m });
  }
  if (hits.length < 3) return null;
  hits.sort((a, b) => a.idx - b.idx);

  const sections: { marker: Marker; body: string }[] = [];
  for (let i = 0; i < hits.length; i++) {
    const cur = hits[i]!;
    const next = hits[i + 1];
    const slice = next ? text.slice(cur.idx, next.idx) : text.slice(cur.idx);
    sections.push({
      marker: cur.marker,
      body: slice.replace(cur.marker, "").trim(),
    });
  }
  return sections;
}

function BulletList({ block }: { block: string }) {
  const lines = block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const bullets = lines
    .map((line) =>
      /^[-•*]\s+/u.test(line)
        ? line.replace(/^[-•*]\s+/u, "")
        : /^\d{1,2}\.\s+/u.test(line)
          ? line.replace(/^\d{1,2}\.\s+/u, "")
          : null,
    )
    .filter((line): line is string => !!line?.length);

  if (!bullets.length) {
    return <p className="whitespace-pre-wrap py-2 text-[13px] leading-relaxed text-foreground">{block}</p>;
  }

  return (
    <ul className="ml-5 mt-3 list-disc space-y-1.5 text-[13px] leading-relaxed text-foreground marker:text-current">
      {bullets.map((it, idx) => (
        <li key={`${idx}-${it}`}>{it}</li>
      ))}
    </ul>
  );
}

function MapLinkActions({ links, locale }: { links: MapLink[]; locale: Locale }) {
  if (!links.length) return null;
  return (
    <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
        {t("assistant", "mapLinksTitle", locale)}
      </p>
      {links.map((place) => (
        <div key={`${place.name}-${place.lat}`} className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="default" className="gap-1.5">
            <Link href={buildMapUrl(place, true)}>
              <Navigation className="h-3.5 w-3.5" />
              {t("assistant", "directionsBtn", locale)}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={buildMapUrl(place, false)}>
              <MapPin className="h-3.5 w-3.5" />
              {place.name.length > 28 ? `${place.name.slice(0, 26)}…` : place.name}
            </Link>
          </Button>
        </div>
      ))}
    </div>
  );
}

/** Renders assistant output when it uses the English section labels (content can be any language). */
export function StructuredAssistantMessage({ content, locale }: { content: string; locale: Locale }) {
  const { body, links } = parseMapLinks(content.replace(/\r/g, ""));
  const sections = splitByMarkers(body);

  if (!sections?.length) {
    return (
      <div className="space-y-3">
        <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/90">{body}</p>
        <MapLinkActions links={links} locale={locale} />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sections.map(({ marker, body: sectionBody }) => {
        const title =
          marker === "SUMMARY:"
            ? t("assistant", "sectionSummary", locale).replace(/:\s*$/, "")
            : marker === "WHAT TO DO NOW:"
              ? t("assistant", "sectionActions", locale).replace(/:\s*$/, "")
              : t("assistant", "sectionHelp", locale).replace(/:\s*$/, "");
        const isActions = marker === "WHAT TO DO NOW:";

        return (
          <section key={marker} className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
            {isActions ? (
              <BulletList block={sectionBody} />
            ) : (
              <p className="whitespace-pre-wrap pt-2 text-[13px] leading-relaxed text-foreground/95">{sectionBody}</p>
            )}
          </section>
        );
      })}
      <MapLinkActions links={links} locale={locale} />
    </div>
  );
}
