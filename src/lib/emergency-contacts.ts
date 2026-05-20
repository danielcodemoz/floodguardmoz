/**
 * Verified emergency contact numbers used in Mozambique.
 * Where two numbers exist, the short national code is preferred for `tel:` links
 * and the long landline appears as a secondary detail.
 */
export type EmergencyContact = {
  id: string;
  nameKey: string;
  /** Dial-able number (digits and + only) — used as the `tel:` href. */
  dialNumber: string;
  /** Pretty number shown to the user. */
  displayNumber: string;
  /** Short organisation acronym, optional. */
  orgKey?: string;
  /** Lucide icon name used to render the contact. */
  iconKey:
    | "police"
    | "fire"
    | "ambulance"
    | "civil-protection"
    | "weather"
    | "gbv"
    | "general";
  /** Highlights the most critical line (e.g. universal 112). */
  primary?: boolean;
};

/**
 * Sources (cross-checked May 2026):
 * - Mozambique PRM (police) — 119
 * - Bombeiros (fire) — 198
 * - Cruz Vermelha / Emergência médica — 117
 * - INGD (Disaster Risk Management) hotline — 1717
 * - GSM universal emergency — 112
 * - INAM (Meteorology, Maputo) — +258 21 491 150
 * - Linha verde — Violência contra mulher e criança — 1414
 */
export const MOZAMBIQUE_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: "universal",
    nameKey: "universal",
    orgKey: "universalOrg",
    dialNumber: "112",
    displayNumber: "112",
    iconKey: "general",
    primary: true,
  },
  {
    id: "police",
    nameKey: "police",
    orgKey: "policeOrg",
    dialNumber: "119",
    displayNumber: "119",
    iconKey: "police",
  },
  {
    id: "fire",
    nameKey: "fire",
    orgKey: "fireOrg",
    dialNumber: "198",
    displayNumber: "198",
    iconKey: "fire",
  },
  {
    id: "ambulance",
    nameKey: "ambulance",
    orgKey: "ambulanceOrg",
    dialNumber: "117",
    displayNumber: "117",
    iconKey: "ambulance",
  },
  {
    id: "ingd",
    nameKey: "civilProtection",
    orgKey: "civilProtectionOrg",
    dialNumber: "1717",
    displayNumber: "1717",
    iconKey: "civil-protection",
  },
  {
    id: "gbv",
    nameKey: "gbv",
    orgKey: "gbvOrg",
    dialNumber: "1414",
    displayNumber: "1414",
    iconKey: "gbv",
  },
  {
    id: "inam",
    nameKey: "inam",
    orgKey: "inamOrg",
    dialNumber: "+25821491150",
    displayNumber: "+258 21 491 150",
    iconKey: "weather",
  },
];
