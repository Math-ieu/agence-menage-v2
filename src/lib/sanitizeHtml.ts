const ALLOWED_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s",
  "ul", "ol", "li",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "blockquote", "a", "img", "span", "div", "hr",
  "pre", "code",
  "table", "thead", "tbody", "tr", "th", "td",
]);

const VOID_TAGS = new Set(["br", "hr", "img"]);
const DROP_TAGS = new Set([
  "script", "style", "iframe", "object", "embed",
  "svg", "math", "noscript", "template", "form",
]);

function isSafeUrl(raw: string, allowContactSchemes: boolean): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed.charCodeAt(i) < 32) return false;
  }
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("https://") || lower.startsWith("http://")) return true;
  if (allowContactSchemes && (lower.startsWith("mailto:") || lower.startsWith("tel:"))) {
    return true;
  }
  return false;
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function filterAttributes(tag: string, rawAttrs: string): string {
  const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const kept: string[] = [];
  let hasBlankTarget = false;
  let match: RegExpExecArray | null;

  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    if (name.startsWith("on") || name === "style" || name === "srcdoc" || name === "formaction") {
      continue;
    }
    if (tag === "a" && name === "href") {
      if (isSafeUrl(val, true)) kept.push(`href="${escapeAttr(val.trim())}"`);
    } else if (tag === "a" && name === "target") {
      if (val === "_blank" || val === "_self") {
        kept.push(`target="${val}"`);
        if (val === "_blank") hasBlankTarget = true;
      }
    } else if (tag === "img" && name === "src") {
      if (isSafeUrl(val, false)) kept.push(`src="${escapeAttr(val.trim())}"`);
    } else if (name === "alt" || name === "title") {
      kept.push(`${name}="${escapeAttr(val)}"`);
    } else if (name === "class" && /^[A-Za-z0-9 _-]+$/.test(val)) {
      kept.push(`class="${escapeAttr(val)}"`);
    }
  }

  if (hasBlankTarget) {
    kept.push('rel="noopener noreferrer"');
  }
  return kept.length ? " " + kept.join(" ") : "";
}

/**
 * Sanitizes rich-text HTML from external/CMS sources while preserving safe formatting.
 */
export function sanitizeHtml(input: string): string {
  if (!input || typeof input !== "string") return "";

  let cleaned = input.replace(/<!--[\s\S]*?-->/g, "");

  for (const dropTag of DROP_TAGS) {
    const blockRe = new RegExp(`<${dropTag}\\b[^>]*>[\\s\\S]*?<\\/${dropTag}>`, "gi");
    const selfRe = new RegExp(`<${dropTag}\\b[^>]*\\/?>`, "gi");
    cleaned = cleaned.replace(blockRe, "").replace(selfRe, "");
  }

  return cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (full.startsWith("</")) {
      return VOID_TAGS.has(tag) ? "" : `</${tag}>`;
    }
    const attrs = filterAttributes(tag, rawAttrs || "");
    return `<${tag}${attrs}>`;
  });
}
