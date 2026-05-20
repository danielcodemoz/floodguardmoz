import type { Locale } from "@/lib/i18n";

type Trio = Record<Locale, string>;

const L = (en: string, pt: string, ch: string): Trio => ({ en, pt, ch });

const ACCESSIBILITY: Record<string, Trio> = {
  "Emergency department, referral centre": L(
    "Emergency department, referral centre",
    "Serviço de urgência, centro de referência",
    "Xibedlhele xa ku pfuka, ndhawu yo rhumela vanhu",
  ),
  "Trauma unit, generator backup": L(
    "Trauma unit, generator backup",
    "Unidade de trauma, gerador de reserva",
    "Xiyuniti ya ku pfuka, generator yo hlayisa",
  ),
  "Cyclone surge capacity, ICU": L(
    "Cyclone surge capacity, ICU",
    "Capacidade para ciclones, UCI",
    "Ku pfuxa muxomo, ICU",
  ),
  "Flood-prone district referral": L(
    "Flood-prone district referral",
    "Referência em distrito sujeito a cheias",
    "Ku rhumela vanhu eka tindhawu to tika hi miwufo",
  ),
  "Northern referral hub": L(
    "Northern referral hub",
    "Centro de referência do norte",
    "Ndhawu yo rhumela vanhu emisaveni",
  ),
  "Community shelter coordination point": L(
    "Community shelter coordination point",
    "Ponto comunitário de abrigos",
    "Ndhawu ya vanhu yo hlanganisa tindhawu",
  ),
  "Wheelchair ramp, assembly hall": L(
    "Wheelchair ramp, assembly hall",
    "Rampa para cadeiras de rodas, salão de reunião",
    "Rampu ya wo tshama hi wheelchair, holo yo hlangana",
  ),
  "Wheelchair ramp, generator backup": L(
    "Wheelchair ramp, generator backup",
    "Rampa para cadeiras de rodas, gerador de reserva",
    "Rampu ya wheelchair, generator yo hlayisa",
  ),
  "Cyclone shelter, dry floors above flood line": L(
    "Cyclone shelter, dry floors above flood line",
    "Abrigo para ciclones, piso seco acima da linha de cheia",
    "Ndhawu yo pfuxela muxomo, phansi yo helela hi ndhawu yo hlaya",
  ),
  "OpenStreetMap — confirm locally before travel": L(
    "OpenStreetMap — confirm locally before travel",
    "OpenStreetMap — confirme localmente antes de viajar",
    "OpenStreetMap — tiyisisa eka ndhawu u nga si famba",
  ),
};

const ALERT_PHRASES: Array<{ pattern: RegExp; trio: Trio }> = [
  {
    pattern: /grid instability.*northern feeder/i,
    trio: L(
      "Grid instability — northern feeders",
      "Instabilidade da rede — alimentadores do norte",
      "Ku nga tiyisi koriente emisaveni",
    ),
  },
  {
    pattern: /transformer maintenance.*storm surge/i,
    trio: L(
      "Transformer maintenance during storm exposure window.",
      "Manutenção de transformadores durante janela de tempestade.",
      "Ku lulamisa transformer loko ku na muxomo.",
    ),
  },
  {
    pattern: /maritime lows consolidating/i,
    trio: L(
      "Maritime lows consolidating; coastal districts on alert.",
      "Baixas marítimas a consolidar; distritos costeiros em alerta.",
      "Ku na ntiko wa muxomo ehandle; tindhawu ta le kusuhi na lwandle ti langutiwa.",
    ),
  },
  {
    pattern: /river gauge trending upward/i,
    trio: L(
      "River levels rising; localized flooding possible within 24h.",
      "Níveis fluviais a subir; inundação local possível em 24h.",
      "Migodi yi kuela; ku nga na miwufo eka 24 wa tiawara.",
    ),
  },
  {
    pattern: /elevated flood risk.*buzi/i,
    trio: L(
      "Elevated flood risk — Buzi corridor",
      "Risco elevado de cheias — corredor do Búzi",
      "Ntiko wo tika wa miwufo — corredor wa Buzi",
    ),
  },
];

export function translateAccessibility(text: string | null | undefined, locale: Locale): string {
  if (!text) return "";
  const hit = ACCESSIBILITY[text.trim()];
  if (hit) return hit[locale];
  if (/wheelchair ramp/i.test(text) && /generator backup/i.test(text)) {
    return L(
      "Wheelchair ramp, generator backup",
      "Rampa para cadeiras de rodas, gerador de reserva",
      "Rampu ya wheelchair, generator yo hlayisa",
    )[locale];
  }
  return text;
}

export function translateAlertTitle(title: string, locale: Locale): string {
  for (const { pattern, trio } of ALERT_PHRASES) {
    if (pattern.test(title)) return trio[locale];
  }
  return title;
}

export function translateAlertBody(body: string, locale: Locale): string {
  for (const { pattern, trio } of ALERT_PHRASES) {
    if (pattern.test(body)) return trio[locale];
  }
  if (/localized inundation/i.test(body)) {
    return L(
      "Localized inundation possible.",
      "Inundação localizada possível.",
      "Ku nga na miwufo eka tindhawu tin'wana.",
    )[locale];
  }
  if (/maritime alerts issued/i.test(body)) {
    return L(
      "Maritime alerts issued for coastal districts.",
      "Alertas marítimos emitidos para distritos costeiros.",
      "Ku rhumeriwe switsundzuxo swa lwandle.",
    )[locale];
  }
  return body;
}

export function translateProvince(name: string, locale: Locale): string {
  const map: Record<string, Trio> = {
    "Maputo City": L("Maputo City", "Cidade de Maputo", "Maputo"),
    Sofala: L("Sofala", "Sofala", "Sofala"),
    Gaza: L("Gaza", "Gaza", "Gaza"),
    Nampula: L("Nampula", "Nampula", "Nampula"),
    Zambézia: L("Zambézia", "Zambézia", "Zambézia"),
    Inhambane: L("Inhambane", "Inhambane", "Inhambane"),
    Manica: L("Manica", "Manica", "Manica"),
    Tete: L("Tete", "Tete", "Tete"),
    "Cabo Delgado": L("Cabo Delgado", "Cabo Delgado", "Cabo Delgado"),
    Niassa: L("Niassa", "Niassa", "Niassa"),
    Maputo: L("Maputo", "Maputo", "Maputo"),
    Mozambique: L("Mozambique", "Moçambique", "Mozambique"),
  };
  return map[name]?.[locale] ?? name;
}
