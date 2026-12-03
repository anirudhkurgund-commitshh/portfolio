/**
 * adminFetch — wrapper around fetch that always includes credentials (cookies).
 * Use this in all admin client components instead of bare fetch().
 */
export function adminFetch(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, { ...init, credentials: "include" });
}
