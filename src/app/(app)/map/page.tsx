"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useGeolocation } from "@/hooks/use-geolocation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { severityLabel } from "@/lib/severity";
import { translateAlertBody, translateAlertTitle } from "@/lib/translate-content";
import type { CycloneTrack, RiverGaugeReading, SatelliteLayerConfig } from "@/lib/geospatial-layers";
import {
  MapLayerControls,
  type MapLayerToggles,
} from "@/components/map/map-layer-controls";

const MozambiqueMap = dynamic(
  () => import("@/components/map/mozambique-map").then((mod) => mod.MozambiqueMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[520px] w-full rounded-xl" />,
  },
);

type AlertMarker = {
  id: string;
  title: string;
  body: string;
  severity: string;
  type: string;
  lat?: number | null;
  lng?: number | null;
};

type ShelterMarker = {
  id: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  hospital: boolean;
};

type LayersPayload = {
  cycloneTracks: CycloneTrack[];
  riverGauges: RiverGaugeReading[];
  satellite: SatelliteLayerConfig;
};

function MapPageContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const geo = useGeolocation();
  const [provinces, setProvinces] = useState<Record<string, unknown> | null>(null);
  const [navigationRoute, setNavigationRoute] = useState<[number, number][] | undefined>();
  const [alerts, setAlerts] = useState<AlertMarker[]>([]);
  const [shelters, setShelters] = useState<ShelterMarker[]>([]);
  const [mapLayers, setMapLayers] = useState<LayersPayload | null>(null);
  const [layerToggles, setLayerToggles] = useState<MapLayerToggles>({
    cyclones: true,
    rivers: true,
    satellite: false,
  });

  useEffect(() => {
    void fetch("/geo/mozambique-provinces.geo.json")
      .then((res) => res.json())
      .then((data: Record<string, unknown>) => setProvinces(data))
      .catch(() => setProvinces(null));

    void Promise.all([
      fetchJsonCached<{ alerts: AlertMarker[] }>("/api/alerts"),
      fetchJsonCached<{ shelters: ShelterMarker[] }>("/api/shelters"),
      fetchJsonCached<LayersPayload>("/api/map/layers"),
    ]).then(([alertsData, sheltersData, layersData]) => {
      setAlerts(alertsData.alerts);
      setShelters(sheltersData.shelters);
      setMapLayers(layersData);
      if (layersData.satellite?.available) {
        setLayerToggles((prev) => ({ ...prev, satellite: false }));
      }
    });
  }, []);

  const destParam = searchParams.get("to");
  const destName = searchParams.get("name") ?? undefined;
  const wantsRoute = searchParams.get("route") === "1";

  const focusPoint = useMemo(() => {
    if (!destParam) return null;
    const [latS, lngS] = destParam.split(",");
    const lat = Number(latS);
    const lng = Number(lngS);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng, label: destName };
  }, [destParam, destName]);

  const userLat = geo.status === "ready" ? geo.lat : null;
  const userLng = geo.status === "ready" ? geo.lng : null;
  const userPoint = useMemo(
    () => (userLat != null && userLng != null ? { lat: userLat, lng: userLng } : null),
    [userLat, userLng],
  );

  const focusLat = focusPoint?.lat ?? null;
  const focusLng = focusPoint?.lng ?? null;

  useEffect(() => {
    if (!wantsRoute || focusLat == null || focusLng == null || userLat == null || userLng == null) {
      setNavigationRoute(undefined);
      return;
    }
    let cancelled = false;
    const url = `/api/directions?fromLat=${userLat}&fromLng=${userLng}&toLat=${focusLat}&toLng=${focusLng}`;
    void fetch(url)
      .then((r) => r.json())
      .then((data: { coordinates?: [number, number][] }) => {
        if (cancelled) return;
        if (data.coordinates?.length) setNavigationRoute(data.coordinates);
      })
      .catch(() => {
        if (!cancelled) setNavigationRoute(undefined);
      });
    return () => {
      cancelled = true;
    };
  }, [focusLat, focusLng, wantsRoute, userLat, userLng]);

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/map", locale),
        [
          {
            heading: t("dashboard", "alertsTitle", locale),
            lines: alerts.length
              ? alerts.map(
                  (a) =>
                    `${severityLabel(a.severity, locale)} — ${translateAlertTitle(a.title, locale)}: ${translateAlertBody(a.body, locale)}`,
                )
              : [t("map", "caption", locale)],
          },
          {
            heading: t("shelters", "title", locale),
            lines: shelters.length
              ? shelters.map(
                  (s) =>
                    `${s.name} (${s.province})${s.hospital ? ` · ${t("shelters", "typeHospital", locale)}` : ""}`,
                )
              : [t("shelters", "subtitle", locale)],
          },
          {
            heading: t("map", "layerCyclones", locale),
            lines: mapLayers?.cycloneTracks?.length
              ? mapLayers.cycloneTracks.map((c) => c.name)
              : [t("map", "caption", locale)],
          },
        ],
        t("map", "subtitle", locale),
        [{ selector: "#map-capture-target", caption: t("map", "captureCaption", locale) }],
      ),
    [locale, alerts, shelters, mapLayers],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 pb-16">
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">{t("map", "title", locale)}</CardTitle>
          <CardDescription>{t("map", "subtitle", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">{t("map", "layersHint", locale)}</p>
          <MapLayerControls
            value={layerToggles}
            onChange={setLayerToggles}
            cycloneCount={mapLayers?.cycloneTracks?.length ?? 0}
            riverCount={mapLayers?.riverGauges?.length ?? 0}
            satelliteAvailable={mapLayers?.satellite?.available ?? false}
          />
          {focusPoint && wantsRoute ? (
            <p className="text-sm text-primary">{t("map", "routeHint", locale)}</p>
          ) : null}
          <div id="map-capture-target">
            <MozambiqueMap
              provinces={provinces}
              alerts={alerts}
              shelters={shelters}
              layers={layerToggles}
              cycloneTracks={mapLayers?.cycloneTracks}
              riverGauges={mapLayers?.riverGauges}
              satellite={mapLayers?.satellite}
              navigationRoute={navigationRoute}
              focusPoint={focusPoint}
              userPoint={userPoint}
            />
          </div>
          <p className="text-xs text-muted-foreground">{t("map", "caption", locale)}</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-[520px] max-w-6xl rounded-xl" />}>
      <MapPageContent />
    </Suspense>
  );
}
