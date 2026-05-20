import { KNOWN_SHELTERS } from "@/lib/mozambique-sites";

export type AssistantPlace = {
  id: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  hospital: boolean;
};

const PLACES: AssistantPlace[] = KNOWN_SHELTERS.map((s, i) => ({
  id: `place-${i}`,
  name: s.name,
  province: s.province,
  lat: s.lat,
  lng: s.lng,
  hospital: s.hospital,
}));

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreMatch(query: string, name: string): number {
  const q = normalize(query);
  const n = normalize(name);
  if (!q || !n) return 0;
  if (n.includes(q) || q.includes(n)) return 100;
  const qTokens = q.split(" ");
  const hits = qTokens.filter((t) => t.length > 2 && n.includes(t)).length;
  return hits * 20;
}

/** Resolve hospitals / shelters mentioned in a user message. */
export function resolvePlacesFromMessage(message: string): AssistantPlace[] {
  const msg = normalize(message);
  const wantsPlace =
    /(where|located|location|direction|how do i get|how to get|map|find|nearest|hospital|shelter|abrig|sibedlhele|localiza|onde|ndi lwihi|camino|route)/i.test(
      message,
    );

  const scored = PLACES.map((p) => ({
    place: p,
    score: Math.max(scoreMatch(msg, p.name), scoreMatch(msg, p.province) * 0.5),
  }))
    .filter((x) => x.score >= 40)
    .sort((a, b) => b.score - a.score);

  if (scored.length) return scored.slice(0, 3).map((s) => s.place);

  if (!wantsPlace) return [];

  const cityHints: Record<string, RegExp> = {
    maputo: /maputo|matola/i,
    beira: /beira/i,
    nampula: /nampula/i,
    pemba: /pemba/i,
    quelimane: /quelimane/i,
    chimoio: /chimoio/i,
    tete: /tete/i,
    "xai-xai": /xai.?xai|gaza/i,
    inhambane: /inhambane|maxixe/i,
  };

  for (const [city, re] of Object.entries(cityHints)) {
    if (re.test(message)) {
      return PLACES.filter(
        (p) =>
          normalize(p.province).includes(city) ||
          normalize(p.name).includes(city) ||
          (city === "maputo" && /maputo|matola/i.test(`${p.name} ${p.province}`)),
      ).slice(0, 3);
    }
  }

  if (/hospital|sibedlhele|hopital/i.test(message)) {
    return PLACES.filter((p) => p.hospital).slice(0, 3);
  }

  return [];
}

export function mapLinksPayload(places: AssistantPlace[]): string {
  if (!places.length) return "";
  return `\n\nMAP_LINKS:${JSON.stringify(
    places.map((p) => ({ name: p.name, lat: p.lat, lng: p.lng, hospital: p.hospital })),
  )}`;
}

export function buildMapUrl(place: { lat: number; lng: number; name: string }, route = true): string {
  const params = new URLSearchParams({
    to: `${place.lat},${place.lng}`,
    name: place.name,
  });
  if (route) params.set("route", "1");
  return `/map?${params.toString()}`;
}
