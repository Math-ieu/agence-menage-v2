/**
 * Normalisation et validation téléphone V6 RC3 (AM51) :
 * - Convertit les chiffres arabes (٠-٩) et persans (۰-۹) en chiffres latins
 * - Accepte les numéros marocains nationaux (05/06/07xxxxxxxx) et internationaux (+212 / 00212 / 212)
 * - Accepte les numéros internationaux E.164 hors Maroc (+[1-9]...)
 */
export function normalizeRc3Phone(value: string): string {
  return value
    .trim()
    .replace(/[٠-٩۰-۹]/g, (c) =>
      String(c.charCodeAt(0) - (c.charCodeAt(0) < 1776 ? 1632 : 1776))
    )
    .replace(/[\s().-]/g, "")
    .replace(/^00/, "+");
}

export function isValidRc3Phone(value: string): boolean {
  const x = normalizeRc3Phone(value);
  return (
    /^(?:0[5-7]\d{8}|[5-7]\d{8}|(?:\+)?212[5-7]\d{8})$/.test(x) ||
    (/^\+[1-9]\d{7,14}$/.test(x) && !x.startsWith("+212"))
  );
}
