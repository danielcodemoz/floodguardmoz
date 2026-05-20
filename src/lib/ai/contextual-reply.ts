import type { Locale } from "@/lib/i18n";
import { mapLinksPayload, resolvePlacesFromMessage } from "@/lib/assistant-places";
import { KNOWN_SHELTERS, MOZAMBIQUE_WEATHER_SITES } from "@/lib/mozambique-sites";
import { prisma } from "@/lib/prisma";
import { fetchLiveWeather } from "@/lib/external-apis";

const CITY_ALIASES: Record<string, string[]> = {
  maputo: ["maputo", "matola"],
  beira: ["beira"],
  nampula: ["nampula"],
  pemba: ["pemba"],
  quelimane: ["quelimane"],
  chimoio: ["chimoio"],
  "xai-xai": ["xai-xai", "xai xai", "xaixai"],
  inhambane: ["inhambane", "maxixe"],
  tete: ["tete"],
  lichinga: ["lichinga"],
};

function detectCity(message: string): string | null {
  const lower = message.toLowerCase();
  for (const [key, aliases] of Object.entries(CITY_ALIASES)) {
    if (aliases.some((a) => lower.includes(a))) return key;
  }
  return null;
}

function formatReply(
  sections: { summary: string; actions: string[]; help: string },
  mapLinks?: ReturnType<typeof resolvePlacesFromMessage>,
): string {
  const base = `SUMMARY:\n${sections.summary}\n\nWHAT TO DO NOW:\n${sections.actions.map((a) => `- ${a}`).join("\n")}\n\nWHEN TO SEEK HELP:\n${sections.help}`;
  return mapLinks?.length ? `${base}${mapLinksPayload(mapLinks)}` : base;
}

const COPY = {
  en: {
    shelterIntro: (city: string, count: number) =>
      `Yes — there ${count === 1 ? "is" : "are"} ${count} shelter/hospital listing(s) near ${city} in FloodGuard:`,
    openShelters: "Open the Shelters page in the app for maps and capacity.",
    confirmLocal: "Confirm with local authorities (ward leader / INAM) before travelling.",
    noShelter: (city: string) =>
      `No shelters are listed exactly in ${city} right now, but nearby facilities may still accept evacuees.`,
    weatherIntro: (city: string, temp: number, rain: number, wind: number) =>
      `Current conditions near ${city} (Open-Meteo): about ${Math.round(temp)}°C, ${rain.toFixed(1)} mm rain now, wind ~${Math.round(wind)} km/h.`,
    weatherDisclaimer: "This is a forecast snapshot — check INAM for official warnings.",
    helpUrgent: "If someone is trapped or injured, call 119 or use SOS in the app.",
  },
  pt: {
    shelterIntro: (city: string, count: number) =>
      `Sim — há ${count} abrigo(s)/hospital(is) registado(s) perto de ${city} no FloodGuard:`,
    openShelters: "Abra a página Abrigos na app para ver o mapa e lotação.",
    confirmLocal: "Confirme com autoridades locais (bairro / INAM) antes de se deslocar.",
    noShelter: (city: string) =>
      `Não há abrigos listados exatamente em ${city} neste momento, mas unidades próximas podem receber evacuados.`,
    weatherIntro: (city: string, temp: number, rain: number, wind: number) =>
      `Condições atuais perto de ${city} (Open-Meteo): cerca de ${Math.round(temp)}°C, ${rain.toFixed(1)} mm de chuva, vento ~${Math.round(wind)} km/h.`,
    weatherDisclaimer: "Isto é uma leitura de previsão — confirme com o INAM.",
    helpUrgent: "Se alguém estiver preso ou ferido, ligue 119 ou use SOS na app.",
  },
  ch: {
    shelterIntro: (city: string, count: number) =>
      `Ina — ku na ${count} tindhawu/sibedlhele leswi kombisiweke kusuhi na ${city} eka FloodGuard:`,
    openShelters: "Pfula pheji ya Tindhawu ku vona mapa.",
    confirmLocal: "Tiyisisa na vathori va le kaya / INAM u nga si famba.",
    noShelter: (city: string) =>
      `Ku nga ri na tindhawu to kombisiwa eka ${city} sweswi, kambe swin'wana leswi nga kusuhi swi nga amukela vanhu.`,
    weatherIntro: (city: string, temp: number, rain: number, wind: number) =>
      `Ntengu ya ${city}: mahahani ~${Math.round(temp)}°C, mvula ${rain.toFixed(1)} mm, mupepo ~${Math.round(wind)} km/h.`,
    weatherDisclaimer: "Leswi i xikombiso — landzela INAM.",
    helpUrgent: "Loko munhu a tshame endzeni kumbe a gongile, biza 119 kumbe SOS.",
  },
} as const;

export async function tryContextualReply(locale: Locale, userMessage: string): Promise<string | null> {
  const msg = userMessage.toLowerCase();
  const cityKey = detectCity(msg);
  const copy = COPY[locale];
  const places = resolvePlacesFromMessage(userMessage);

  if (places.length) {
    const lines = places.map((p) => {
      const kind = p.hospital
        ? locale === "pt"
          ? "Hospital"
          : locale === "ch"
            ? "Sibedlhele"
            : "Hospital"
        : locale === "pt"
          ? "Abrigo"
          : locale === "ch"
            ? "Ndhawu"
            : "Shelter";
      return `${kind}: ${p.name} (${p.province}) — ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`;
    });
    const mapAction =
      locale === "pt"
        ? "Use os botões abaixo para abrir o mapa e ver direções desde a sua posição."
        : locale === "ch"
          ? "Tirhisa tinoboto leti ta le hansi ku pfula mapa ni ku vona ndlela ku suka laha u nga kona."
          : "Use the buttons below to open the map and trace directions from your location.";
    return formatReply(
      {
        summary: `${lines.join("\n")}`,
        actions: [
          mapAction,
          locale === "pt"
            ? "Confirme o endereço com moradores locais antes de viajar."
            : locale === "ch"
              ? "Tiyisisa ndhawu na vanhu va le kaya u famba."
              : "Confirm the exact entrance with locals before travelling.",
          copy.openShelters,
        ],
        help: copy.helpUrgent,
      },
      places,
    );
  }

  const wantsShelter = /(shelter|shelters|abrig|abrigo|ndhawu|hospital|sibedlhele|evacuat|pfux|any\s+.*(place|site)|is there)/i.test(msg);
  const wantsWeather = /(weather|temp|rain|wind|ntengu|chuva|mvula|hot|cold)/i.test(msg);

  if (wantsShelter) {
    const cityLabel = cityKey ? cityKey.charAt(0).toUpperCase() + cityKey.slice(1) : "Mozambique";

    let rows = await prisma.shelter.findMany({ take: 40 });
    if (rows.length < 3) {
      rows = KNOWN_SHELTERS.map((s, i) => ({
        id: `known-${i}`,
        name: s.name,
        province: s.province,
        lat: s.lat,
        lng: s.lng,
        capacity: s.capacity,
        occupied: Math.floor(s.capacity * 0.3),
        accessibility: s.accessibility,
        hospital: s.hospital,
      }));
    }

    const filtered = cityKey
      ? rows.filter(
          (s) =>
            s.province.toLowerCase().includes(cityKey) ||
            s.name.toLowerCase().includes(cityKey) ||
            (cityKey === "maputo" && /maputo|matola/i.test(`${s.name} ${s.province}`)),
        )
      : rows.slice(0, 5);

    if (!filtered.length) {
      return formatReply({
        summary: copy.noShelter(cityLabel),
        actions: [copy.openShelters, copy.confirmLocal],
        help: copy.helpUrgent,
      });
    }

    const lines = filtered.slice(0, 5).map((s) => {
      const kind = s.hospital ? (locale === "pt" ? "Hospital" : locale === "ch" ? "Sibedlhele" : "Hospital") : locale === "pt" ? "Abrigo" : locale === "ch" ? "Ndhawu" : "Shelter";
      return `${kind}: ${s.name} (${s.province}) — ~${s.occupied}/${s.capacity} ${locale === "pt" ? "lugares" : locale === "ch" ? "vanhu" : "places"}`;
    });

    return formatReply(
      {
        summary: `${copy.shelterIntro(cityLabel, filtered.length)}\n${lines.join("\n")}`,
        actions: [
          copy.openShelters,
          copy.confirmLocal,
          locale === "pt"
            ? "Leve água, documentos e medicamentos."
            : locale === "ch"
              ? "Rhwala mati, ID ni miehleketo."
              : "Bring water, ID, and medicines.",
        ],
        help: copy.helpUrgent,
      },
      filtered.slice(0, 3).map((s) => ({
        id: s.id,
        name: s.name,
        province: s.province,
        lat: s.lat,
        lng: s.lng,
        hospital: s.hospital,
      })),
    );
  }

  if (wantsWeather && cityKey) {
    const site =
      MOZAMBIQUE_WEATHER_SITES.find((s) => s.name.toLowerCase().includes(cityKey)) ??
      MOZAMBIQUE_WEATHER_SITES.find((s) => cityKey === "maputo" && s.province === "Maputo City");

    if (site) {
      try {
        const weather = await fetchLiveWeather();
        const row = weather.find(
          (w) => w.district.toLowerCase().includes(cityKey) || w.province.toLowerCase().includes(cityKey),
        );
        if (row) {
          const cityLabel = site.name;
          return formatReply({
            summary: `${copy.weatherIntro(cityLabel, row.temperature, row.rainfallMm, row.windSpeed)}\n${copy.weatherDisclaimer}`,
            actions: [
              locale === "pt" ? "Evite áreas baixas se a chuva continuar." : locale === "ch" ? "Tibilika tindhawu ta hansi loko mvula yi ya emahlweni." : "Avoid low areas if rain continues.",
              locale === "pt" ? "Carregue telemóvel e rádio." : locale === "ch" ? "Chaja foni ni rediyo." : "Charge phone and radio.",
            ],
            help: copy.helpUrgent,
          });
        }
      } catch {
        // fall through
      }
    }
  }

  return null;
}
