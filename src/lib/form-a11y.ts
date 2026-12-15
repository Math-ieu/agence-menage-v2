/**
 * Utilitaires d'accessibilité et de validation simultanée des formulaires (C28).
 * Permet de collecter toutes les erreurs pertinentes en une passe, d'associer
 * aria-invalid / aria-describedby à chaque champ, de placer le focus sur la
 * première erreur et de préserver intégralement la saisie utilisateur.
 */

export type FieldErrors = Record<string, string>;

export function focusFirstInvalidField(
  errors: FieldErrors,
  fieldOrder: readonly string[]
): void {
  if (typeof document === "undefined") return;
  for (const fieldId of fieldOrder) {
    if (errors[fieldId]) {
      const el = document.getElementById(fieldId);
      if (el) {
        if (typeof el.focus === "function") {
          el.focus({ preventScroll: true });
        }
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
  }
}

export function buildErrorSummary(errors: FieldErrors): string {
  const messages = Object.values(errors).filter(Boolean);
  if (messages.length === 0) return "";
  if (messages.length === 1) return messages[0];
  return `Veuillez corriger les ${messages.length} champs indiqués ci-dessus.`;
}

export function clearFieldErrorKey(
  prev: FieldErrors,
  key: string
): FieldErrors {
  if (!prev[key]) return prev;
  const next = { ...prev };
  delete next[key];
  return next;
}
