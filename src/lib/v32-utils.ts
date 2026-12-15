import { hasAnyOptionalConsent } from "@/lib/consent";

export type MarrakechStatus = "coming_soon" | "active" | "hidden";
export type AudienceType = "part" | "pro";

export const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps?cid=13731325659010635515";

const DEFAULT_PROMO_TARGET = "/services/particulier/menage-standard";
const DEMO_PROMO_CODES = new Set(["DEMO-BF26", "DEMO-NY27"]);

/**
 * Returns true ONLY for explicit non-production preview hosts.
 * Production domains (agencemenage.ma, www.agencemenage.ma) always return false.
 */
export function isNonProdHost(hostname: string): boolean {
  const host = (hostname || "").toLowerCase();
  if (host === "agencemenage.ma" || host === "www.agencemenage.ma") {
    return false;
  }
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "testsiteweb.agencemenage.ma" ||
    host.endsWith(".vercel.app")
  );
}

export function isBlockedDemoPromoCode(code: string): boolean {
  const normalized = (code || "").trim().toUpperCase();
  return DEMO_PROMO_CODES.has(normalized) || normalized.startsWith("DEMO");
}

export function pushDataLayer(payload: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  if (!hasAnyOptionalConsent()) return;
  const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(payload);
}

/**
 * Sanitizes targetUrl (only relative `/` paths — not `//` — or `https://` URLs)
 * and sets/replaces `promo_code` without duplicating query parameters.
 */
export function appendPromoCodeToUrl(targetUrl: string, code: string): string {
  const raw = (targetUrl || "").trim();
  const isSafeRelative = raw.startsWith("/") && !raw.startsWith("//");
  const isSafeHttps = raw.startsWith("https://");
  const safeBase = isSafeRelative || isSafeHttps ? raw : DEFAULT_PROMO_TARGET;

  const trimmedCode = (code || "").trim();
  if (!trimmedCode) return safeBase;

  try {
    if (isSafeHttps) {
      const parsed = new URL(safeBase);
      parsed.searchParams.set("promo_code", trimmedCode);
      return parsed.toString();
    }
    const parsed = new URL(safeBase, "https://www.agencemenage.ma");
    parsed.searchParams.set("promo_code", trimmedCode);
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return `${DEFAULT_PROMO_TARGET}?promo_code=${encodeURIComponent(trimmedCode)}`;
  }
}

export function resolveMarrakechStatus(
  configStatus?: MarrakechStatus,
  searchParams?: URLSearchParams | null,
  hostname?: string
): MarrakechStatus {
  const fallback: MarrakechStatus = configStatus || "coming_soon";
  if (hostname && isNonProdHost(hostname) && searchParams) {
    const override = searchParams.get("marrakech");
    if (override === "1" || override === "active") return "active";
    if (override === "0" || override === "hidden") return "hidden";
    if (override === "soon" || override === "coming_soon") return "coming_soon";
  }
  return fallback;
}
