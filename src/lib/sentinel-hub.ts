const TOKEN_URL = "https://services.sentinel-hub.com/oauth/token";

let cachedToken: { token: string; expiresAt: number } | null = null;

export function isSentinelHubConfigured(): boolean {
  return Boolean(
    process.env.SENTINEL_HUB_INSTANCE_ID &&
      process.env.SENTINEL_HUB_CLIENT_ID &&
      process.env.SENTINEL_HUB_CLIENT_SECRET,
  );
}

/** OAuth2 client-credentials token for Sentinel Hub OGC services. */
export async function getSentinelHubAccessToken(): Promise<string | null> {
  if (!isSentinelHubConfigured()) return null;

  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }

  const clientId = process.env.SENTINEL_HUB_CLIENT_ID!;
  const clientSecret = process.env.SENTINEL_HUB_CLIENT_SECRET!;

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) return null;
    cachedToken = {
      token: json.access_token,
      expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
    };
    return cachedToken.token;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** WMS layer config for Leaflet (Sentinel-2 L2A true color or custom layer id). */
export async function getSentinelHubWmsConfig(): Promise<{
  url: string;
  layers: string;
  attribution: string;
  authToken?: string;
} | null> {
  const instanceId = process.env.SENTINEL_HUB_INSTANCE_ID;
  if (!instanceId) return null;

  const token = await getSentinelHubAccessToken();
  const layerId = process.env.SENTINEL_HUB_LAYER_ID ?? "TRUE-COLOR";

  return {
    url: `https://services.sentinel-hub.com/ogc/wms/${instanceId}`,
    layers: layerId,
    attribution: "Sentinel Hub / ESA Copernicus",
    authToken: token ?? undefined,
  };
}
