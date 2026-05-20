/** Shared cache headers for public read APIs (browser + CDN). */
export const API_CACHE_SECONDS = 300;

export function apiCacheHeaders(maxAge = API_CACHE_SECONDS): HeadersInit {
  return {
    "Cache-Control": `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 2}`,
  };
}
