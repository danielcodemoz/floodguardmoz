"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";

export type MapLayerToggles = {
  cyclones: boolean;
  rivers: boolean;
  satellite: boolean;
};

type Props = {
  value: MapLayerToggles;
  onChange: (next: MapLayerToggles) => void;
  cycloneCount: number;
  riverCount: number;
  satelliteAvailable: boolean;
};

export function MapLayerControls({
  value,
  onChange,
  cycloneCount,
  riverCount,
  satelliteAvailable,
}: Props) {
  const { locale } = useLocale();

  return (
    <div className="flex flex-wrap gap-4 rounded-lg border border-border bg-muted/30 p-3">
      <div className="flex items-center gap-2">
        <Switch
          id="layer-cyclones"
          checked={value.cyclones}
          onCheckedChange={(cyclones) => onChange({ ...value, cyclones })}
        />
        <Label htmlFor="layer-cyclones" className="cursor-pointer text-sm">
          {t("map", "layerCyclones", locale)} ({cycloneCount})
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="layer-rivers"
          checked={value.rivers}
          onCheckedChange={(rivers) => onChange({ ...value, rivers })}
        />
        <Label htmlFor="layer-rivers" className="cursor-pointer text-sm">
          {t("map", "layerRivers", locale)} ({riverCount})
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="layer-satellite"
          checked={value.satellite}
          disabled={!satelliteAvailable}
          onCheckedChange={(satellite) => onChange({ ...value, satellite })}
        />
        <Label htmlFor="layer-satellite" className="cursor-pointer text-sm">
          {t("map", "layerSatellite", locale)}
        </Label>
      </div>
    </div>
  );
}
