export type FloodRiskLevel = "safe" | "moderate" | "high" | "extreme";

export type FloodRiskSnapshot = {
  level: FloodRiskLevel;
  probability: number;
  etaHours: number;
  rainfallMm: number;
  riverLevelM: number;
  stormIntensity: number;
  drainageStress: number;
  headline: string;
  explanation: string;
  preparation: string;
  emergency: string;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function seededNoise(lat: number, lng: number) {
  const x = Math.sin(lat * 12.9898 + lng * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function computeFloodRisk(lat: number, lng: number): FloodRiskSnapshot {
  const seasonal = seededNoise(lat, lng);
  const rainfallMm = clamp(35 + seasonal * 140 + Math.abs(lat + 19) * 4, 10, 220);
  const riverLevelM = clamp(4 + seasonal * 4 + rainfallMm / 55, 3.5, 9);
  const stormIntensity = clamp(35 + seededNoise(lng, lat) * 110, 20, 160);
  const drainageStress = clamp(30 + seededNoise(lat + 2, lng - 1) * 70, 15, 98);

  let probability =
    rainfallMm * 0.35 +
    riverLevelM * 8 +
    stormIntensity * 0.25 +
    drainageStress * 0.15;
  probability = clamp(probability / 12, 8, 96);

  let level: FloodRiskLevel = "safe";
  if (probability > 82) level = "extreme";
  else if (probability > 62) level = "high";
  else if (probability > 42) level = "moderate";

  const etaHours =
    level === "extreme"
      ? 6 + Math.round(seededNoise(lat, lng + 3) * 8)
      : level === "high"
        ? 12 + Math.round(seededNoise(lat + 1, lng) * 18)
        : level === "moderate"
          ? 24 + Math.round(seededNoise(lat - 1, lng + 2) * 24)
          : 48;

  const headline =
    level === "extreme"
      ? "Extreme inundation pressure detected"
      : level === "high"
        ? "High flood probability — staged evacuation advised"
        : level === "moderate"
          ? "Moderate risk — monitoring drainage response"
          : "Community basin stable — maintain readiness";

  const explanation =
    level === "safe"
      ? "River gauges within tolerance and rainfall trending manageable."
      : "Weighted composite from rainfall persistence, river slope loading, cyclonic feeder moisture, and modeled drainage backlog.";

  const preparation =
    level === "safe"
      ? "Refresh go-bags, verify contacts, screenshot offline routes."
      : "Charge devices, elevate valuables, align with ward bulletin timings.";

  const emergency =
    level === "extreme" || level === "high"
      ? "Move to marked shelters along inland corridors; avoid crossing live waterways."
      : "Avoid basement-level shelters if saturation worsens within ETA window.";

  return {
    level,
    probability: Math.round(probability),
    etaHours,
    rainfallMm: Math.round(rainfallMm),
    riverLevelM: Number(riverLevelM.toFixed(1)),
    stormIntensity: Math.round(stormIntensity),
    drainageStress: Math.round(drainageStress),
    headline,
    explanation,
    preparation,
    emergency,
  };
}
