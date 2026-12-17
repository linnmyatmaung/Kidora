import "server-only";

function firstHeaderValue(headers: Headers, name: string): string | undefined {
  const value = headers.get(name)?.split(",")[0]?.trim();
  return value || undefined;
}

function getExpectedOrigins(request: Request): Set<string> {
  const origins = new Set<string>();
  const requestUrl = new URL(request.url);
  origins.add(requestUrl.origin);

  const proto =
    firstHeaderValue(request.headers, "x-forwarded-proto") ??
    firstHeaderValue(request.headers, "cloudfront-forwarded-proto") ??
    requestUrl.protocol.replace(":", "");

  for (const headerName of ["x-forwarded-host", "host"] as const) {
    const host = firstHeaderValue(request.headers, headerName);
    if (!host) continue;
    try {
      origins.add(new URL(`${proto}://${host}`).origin);
    } catch {
      // Ignore malformed host headers.
    }
  }

  return origins;
}

export function isSameOriginRequest(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const requestOrigin = new URL(origin).origin;
    return getExpectedOrigins(request).has(requestOrigin);
  } catch {
    return false;
  }
}
