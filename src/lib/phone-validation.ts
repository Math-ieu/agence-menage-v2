import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

/**
 * Normalisation et validation téléphone V6 RC4 (C11 / C12 / Arbitrage A07 Option A) :
 * - Convertit les chiffres arabes (٠-٩) et persans (۰-۹) en chiffres latins
 * - Valide par pays via `libphonenumber-js` (+212 / Maroc par défaut)
 * - Normalise au format canonique E.164 (ex. +212612345678, +33612345678)
 */
export function normalizeArabicDigits(value: string): string {
  return (value || "").replace(/[٠-٩۰-۹]/g, (c) =>
    String(c.charCodeAt(0) - (c.charCodeAt(0) < 1776 ? 1632 : 1776))
  );
}

function preCleanPhone(value: string): string {
  let cleaned = normalizeArabicDigits(value || "")
    .trim()
    .replace(/[\s().-]+/g, "");

  if (cleaned.startsWith("00")) {
    cleaned = "+" + cleaned.slice(2);
  }
  if (/^\+2120[5-7]\d{8}$/.test(cleaned)) {
    cleaned = "+212" + cleaned.slice(5);
  } else if (/^212[5-7]\d{8}$/.test(cleaned)) {
    cleaned = "+" + cleaned;
  } else if (/^2120[5-7]\d{8}$/.test(cleaned)) {
    cleaned = "+212" + cleaned.slice(4);
  }
  return cleaned;
}

export function normalizePhone(value: string, defaultCountry: CountryCode = "MA"): string {
  const cleaned = preCleanPhone(value);
  if (!cleaned || !/^\+?\d+$/.test(cleaned)) {
    return cleaned;
  }
  const parsed = cleaned.startsWith("+")
    ? parsePhoneNumberFromString(cleaned)
    : parsePhoneNumberFromString(cleaned, defaultCountry);

  if (parsed && parsed.isValid()) {
    return parsed.number; // Format canonique E.164
  }
  return cleaned;
}

export function isValidPhone(value: string, defaultCountry: CountryCode = "MA"): boolean {
  const raw = normalizeArabicDigits(value || "").trim();
  if (!raw || !/^\+?[\d\s().-]+$/.test(raw)) {
    return false;
  }
  const cleaned = preCleanPhone(raw);
  const digitsOnly = cleaned.replace(/^\+/, "");
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return false;
  }

  const parsed = cleaned.startsWith("+")
    ? parsePhoneNumberFromString(cleaned)
    : parsePhoneNumberFromString(cleaned, defaultCountry);

  return Boolean(parsed && parsed.isValid());
}
