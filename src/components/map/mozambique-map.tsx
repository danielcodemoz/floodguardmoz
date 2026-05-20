"use client";

import { useEffect } from "react";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";
import type { CycloneTrack, RiverGaugeReading, SatelliteLayerConfig } from "@/lib/geospatial-layers";
import type { MapLayerToggles } from "@/components/map/map-layer-controls";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  WMSTileLayer,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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

type Props = {
  provinces?: Record<string, unknown> | null;
  alerts: AlertMarker[];
  shelters: ShelterMarker[];
  layers: MapLayerToggles;
  cycloneTracks?: CycloneTrack[];
  riverGauges?: RiverGaugeReading[];
  satellite?: SatelliteLayerConfig | null;
  /** Turn-by-turn driving line (lat, lng) */
  navigationRoute?: [number, number][];
  focusPoint?: { lat: number; lng: number; label?: string } | null;
  userPoint?: { lat: number; lng: number } | null;
};

const evacuationRoute: [number, number][] = [
  [-25.9655, 32.5832],
  [-25.0519, 33.6442],
  [-19.8436, 34.8389],
  [-17.8786, 36.8883],
];

function riverColor(level: RiverGaugeReading["alertLevel"]): string {
  if (level === "high") return "#dc2626";
  if (level === "elevated") return "#f97316";
  return "#0ea5e9";
}

export function MozambiqueMap({
  provinces,
  alerts,
  shelters,
  layers,
  cycloneTracks = [],
  riverGauges = [],
  satellite,
  navigationRoute,
  focusPoint,
  userPoint,
}: Props) {
  const { locale } = useLocale();
  const center: [number, number] = focusPoint
    ? [focusPoint.lat, focusPoint.lng]
    : [-18.665695, 35.529562];
  const zoom = focusPoint ? 12 : 6;

  useEffect(() => {
    const proto = L.Icon.Default.prototype as unknown as { _getIconUrl?: string };
    delete proto._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });
  }, []);

  const showSatellite =
    layers.satellite && satellite?.available && satellite.wmsUrl && satellite.wmsLayers;

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      className="z-0 h-[520px] w-full overflow-hidden rounded-xl border border-border shadow-sm"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        crossOrigin="anonymous"
      />

      {showSatellite ? (
        <WMSTileLayer
          url={
            satellite.authToken
              ? `${satellite.wmsUrl!}${satellite.wmsUrl!.includes("?") ? "&" : "?"}access_token=${satellite.authToken}`
              : satellite.wmsUrl!
          }
          layers={satellite.wmsLayers!}
          format="image/png"
          transparent
          opacity={0.55}
          attribution={satellite.attribution ?? ""}
        />
      ) : null}

      {provinces ? (
        <GeoJSON
          data={provinces as never}
          style={() => ({
            color: "#38bdf8",
            weight: 1,
            fillOpacity: 0.08,
          })}
          onEachFeature={(feature, layer) => {
            layer.bindPopup(String(feature.properties?.name ?? t("map", "provinceFallback", locale)));
          }}
        />
      ) : null}

      {navigationRoute && navigationRoute.length > 1 ? (
        <Polyline
          positions={navigationRoute}
          pathOptions={{ color: "#16a34a", weight: 5, opacity: 0.9 }}
        />
      ) : null}

      {userPoint ? (
        <CircleMarker
          center={[userPoint.lat, userPoint.lng]}
          radius={12}
          pathOptions={{ color: "#2563eb", fillOpacity: 0.9, weight: 3 }}
        >
          <Tooltip>{t("map", "youAreHere", locale)}</Tooltip>
        </CircleMarker>
      ) : null}

      {focusPoint ? (
        <CircleMarker
          center={[focusPoint.lat, focusPoint.lng]}
          radius={16}
          pathOptions={{ color: "#dc2626", fillOpacity: 0.85, weight: 3 }}
        >
          <Popup>
            <p className="font-semibold">{focusPoint.label ?? t("map", "destination", locale)}</p>
          </Popup>
        </CircleMarker>
      ) : null}

      <Polyline
        positions={evacuationRoute}
        pathOptions={{ color: "#22d3ee", weight: 4, dashArray: "8 12", opacity: 0.85 }}
      />

      {layers.cyclones
        ? cycloneTracks.flatMap((track) => {
            const els = [
              <Polyline
                key={`${track.id}-line`}
                positions={track.coordinates}
                pathOptions={{
                  color: track.forecast ? "#f97316" : "#7c3aed",
                  weight: 4,
                  opacity: 0.9,
                  dashArray: track.forecast ? "6 8" : undefined,
                }}
              >
                <Tooltip sticky>{track.name}</Tooltip>
              </Polyline>,
            ];
            if (track.coordinates[0]) {
              els.push(
                <CircleMarker
                  key={`${track.id}-head`}
                  center={track.coordinates[0]}
                  radius={10}
                  pathOptions={{ color: "#7c3aed", fillOpacity: 0.9 }}
                >
                  <Popup>
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold">{track.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {t("map", "cycloneSource", locale)}: {track.source.toUpperCase()}
                      </p>
                      <p className="text-xs">{track.severity}</p>
                    </div>
                  </Popup>
                </CircleMarker>,
              );
            }
            return els;
          })
        : null}

      {layers.rivers
        ? riverGauges.map((gauge) => (
            <CircleMarker
              key={gauge.id}
              center={[gauge.lat, gauge.lng]}
              radius={gauge.alertLevel === "high" ? 16 : 12}
              pathOptions={{
                color: riverColor(gauge.alertLevel),
                fillOpacity: 0.85,
                weight: 2,
              }}
            >
              <Tooltip direction="top">{gauge.name}</Tooltip>
              <Popup>
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">{gauge.name}</p>
                  <p>{gauge.river}</p>
                  {gauge.dischargeM3s != null ? (
                    <p>
                      {t("map", "riverDischarge", locale)}: {gauge.dischargeM3s.toFixed(0)} m³/s
                    </p>
                  ) : (
                    <p className="text-muted-foreground">{t("map", "riverUnavailable", locale)}</p>
                  )}
                  <p className="text-xs uppercase">{gauge.alertLevel}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))
        : null}

      {alerts
        .filter((a) => typeof a.lat === "number" && typeof a.lng === "number")
        .map((alert) => (
          <CircleMarker
            key={alert.id}
            center={[alert.lat as number, alert.lng as number]}
            radius={alert.type === "blackout" ? 42 : alert.severity === "high" ? 38 : 26}
            pathOptions={{
              color: alert.type === "blackout" ? "#f97316" : "#ef4444",
              fillOpacity: alert.type === "blackout" ? 0.35 : 0.25,
              weight: 2,
            }}
          >
            <Tooltip direction="top" opacity={1}>
              {alert.title}
            </Tooltip>
            <Popup>
              <div className="space-y-1 text-sm">
                <p className="font-semibold">{alert.title}</p>
                <p className="text-muted-foreground">{alert.body}</p>
                <p className="text-xs uppercase tracking-wide text-primary">{alert.type}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

      {shelters.map((site) => (
        <CircleMarker
          key={site.id}
          center={[site.lat, site.lng]}
          radius={14}
          pathOptions={{
            color: site.hospital ? "#a855f7" : "#22c55e",
            fillOpacity: 0.85,
          }}
        >
          <Popup>
            <div className="space-y-1 text-sm">
              <p className="font-semibold">{site.name}</p>
              <p>{site.province}</p>
              <p className="text-xs">
                {site.hospital ? t("map", "hospitalPopup", locale) : t("map", "shelterPopup", locale)}
              </p>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
