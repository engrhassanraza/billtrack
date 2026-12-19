/** Accept only same-site, in-app paths for post-login redirects (blocks open redirects and loops). */
export function safeNext(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value === "/" || value.startsWith("/login") || value.startsWith("/signup")) return fallback;
  return value;
}
