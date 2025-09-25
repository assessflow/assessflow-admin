export type JwtPayload = {
  sub?: string;
  email?: string;
  role?: string;
  iat?: number;
  exp?: number;
  [key: string]: unknown;
};

function base64UrlDecode(value: string): string {
  // Convert from base64url to base64
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  // Pad with '=' as needed
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "="
  );
  if (typeof window === "undefined") {
    return Buffer.from(padded, "base64").toString("utf-8");
  }
  // Browser
  try {
    return decodeURIComponent(escape(window.atob(padded)));
  } catch {
    return window.atob(padded);
  }
}

/** Parses and returns the JWT payload as a typed object or null on failure. */
export function decodeJwtPayload<T extends object = JwtPayload>(
  token: string
): T | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const json = base64UrlDecode(payload);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Returns true if the token is expired, allowing for a small positive clock skew.
 */
export function isJwtExpired(
  token: string,
  clockSkewMs: number = 5_000
): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload !== "object") return true;
  const exp = (payload as JwtPayload).exp;
  if (!exp) return true;
  const nowSeconds = Math.floor((Date.now() + clockSkewMs) / 1000);
  return nowSeconds >= exp;
}
