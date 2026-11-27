import React from "react";

interface SafeEmailLinkProps {
  email?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * SafeEmailLink renders an email mailto link wrapped in Cloudflare's `<!--email_off-->` tags.
 * This prevents Cloudflare Scrape Shield from rewriting the link into `/cdn-cgi/l/email-protection`
 * which causes 404 broken links in SEO crawlers (Ahrefs, Semrush, Screaming Frog, Googlebot).
 */
function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default function SafeEmailLink({
  email = "contact@agencemenage.ma",
  className = "",
  children,
}: SafeEmailLinkProps) {
  const safeEmail = /^[^\s<>"'`]+@[^\s<>"'`]+\.[^\s<>"'`]+$/.test(email.trim())
    ? email.trim()
    : "contact@agencemenage.ma";
  const rawLabel = typeof children === "string" ? children : safeEmail;
  const safeClass = className.replace(/["'<>]/g, "");
  const htmlContent = `<!--email_off--><a href="mailto:${escapeHtmlAttr(safeEmail)}" class="${escapeHtmlAttr(safeClass)}">${escapeHtmlAttr(rawLabel)}</a><!--/email_off-->`;

  return <span dangerouslySetInnerHTML={{ __html: htmlContent }} />;
}
