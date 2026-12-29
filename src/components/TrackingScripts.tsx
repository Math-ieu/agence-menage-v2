"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import {
  CONSENT_UPDATED_EVENT,
  ConsentPreferences,
  ensureGoogleConsentDefault,
  getBrowserTrackingChannelFlags,
  getConsentPreferences,
  updateGoogleConsentMode,
} from "@/lib/consent";

const GTM_PREVIEW_AUTH_KEY = "am_gtm_preview_auth_v2";
const LEGACY_GTM_PREVIEW_KEY = "am_gtm_preview_session";

const VALID_GTM_AUTH_RE = /^[A-Za-z0-9_-]{8,128}$/;
const VALID_GTM_PREVIEW_RE = /^env-\d{1,6}$/;
const VALID_TAG_ASSISTANT_DEBUG_RE = /^\d{10,16}$/;
const ALLOWED_PREVIEW_REFERRER_HOSTS = new Set([
  "tagassistant.google.com",
  "tagmanager.google.com",
]);

export interface AuthenticatedGtmPreview {
  mode: "env_share" | "tag_assistant";
  gtmAuth?: string;
  gtmPreview?: string;
  gtmCookiesWin?: string;
}

/**
 * TR02 — Détection stricte d'un aperçu GTM authentifié (JAMAIS sur un simple ?gtm_debug=1 nu !).
 * - Un paramètre nu `?gtm_debug=1` ou `?gtm_preview=1` sans jeton `gtm_auth` chargerait la version publiée V16 :
 *   il est donc strictement REJETÉ.
 * - Sont uniquement acceptés :
 *   1) Un lien de partage d'aperçu GTM authentifié contenant à la fois `gtm_auth` (jeton) et `gtm_preview=env-N`
 *      (injecté explicitement dans l'URL gtm.js, donc incapable de charger V16).
 *   2) Une session Google Tag Assistant liée (`gtm_debug=<epoch_ms>` numérique + referrer tagassistant.google.com).
 */
export function detectAuthenticatedGtmPreview(
  searchStr?: string,
  referrerStr?: string
): AuthenticatedGtmPreview | null {
  if (typeof window === "undefined") return null;
  try {
    // Purger l'ancien drapeau non authentifié s'il existait
    window.sessionStorage.removeItem(LEGACY_GTM_PREVIEW_KEY);

    const search = searchStr !== undefined ? searchStr : window.location.search;
    const referrer = referrerStr !== undefined ? referrerStr : document.referrer;
    const params = new URLSearchParams(search);

    const gtmAuth = (params.get("gtm_auth") || "").trim();
    const gtmPreview = (params.get("gtm_preview") || "").trim();
    const gtmCookiesWin = (params.get("gtm_cookies_win") || "x").trim() === "x" ? "x" : "x";

    if (VALID_GTM_AUTH_RE.test(gtmAuth) && VALID_GTM_PREVIEW_RE.test(gtmPreview)) {
      const payload: AuthenticatedGtmPreview = {
        mode: "env_share",
        gtmAuth,
        gtmPreview,
        gtmCookiesWin,
      };
      window.sessionStorage.setItem(GTM_PREVIEW_AUTH_KEY, JSON.stringify(payload));
      return payload;
    }

    const gtmDebug = (params.get("gtm_debug") || "").trim();
    if (VALID_TAG_ASSISTANT_DEBUG_RE.test(gtmDebug) && referrer) {
      try {
        const refHost = new URL(referrer).hostname.toLowerCase();
        if (ALLOWED_PREVIEW_REFERRER_HOSTS.has(refHost)) {
          const payload: AuthenticatedGtmPreview = { mode: "tag_assistant" };
          window.sessionStorage.setItem(GTM_PREVIEW_AUTH_KEY, JSON.stringify(payload));
          return payload;
        }
      } catch {
        // referrer invalide -> refuser
      }
    }

    const storedRaw = window.sessionStorage.getItem(GTM_PREVIEW_AUTH_KEY);
    if (!storedRaw) return null;
    const parsed = JSON.parse(storedRaw) as Partial<AuthenticatedGtmPreview>;
    if (
      parsed.mode === "env_share" &&
      parsed.gtmAuth &&
      parsed.gtmPreview &&
      VALID_GTM_AUTH_RE.test(parsed.gtmAuth) &&
      VALID_GTM_PREVIEW_RE.test(parsed.gtmPreview)
    ) {
      return {
        mode: "env_share",
        gtmAuth: parsed.gtmAuth,
        gtmPreview: parsed.gtmPreview,
        gtmCookiesWin: "x",
      };
    }
    if (parsed.mode === "tag_assistant") {
      return { mode: "tag_assistant" };
    }
    window.sessionStorage.removeItem(GTM_PREVIEW_AUTH_KEY);
    return null;
  } catch {
    return null;
  }
}

/**
 * TR08 — Applique les garde-fous navigateur sélectifs AVANT l'injection de gtm.js :
 * - Si Google Ads est désactivé : `gtm.blocklist: ['awct', 'gclidw']` (laisse GA4 `gaawe` intact).
 * - Si OpenAI Ads est désactivé : neutralise `window.oaiq` en no-op local (bloque la balise 430 `if(w.oaiq)return;`).
 * - Si Meta Ads est désactivé : `ad_personalization` reste `denied` dans Consent Mode (bloque la balise 420).
 */
function applySelectiveVendorBrowserGuards(preview: AuthenticatedGtmPreview | null): void {
  if (typeof window === "undefined") return;
  if (preview) return; // En aperçu G09 authentifié sous interception QA, laisser les balises évaluables

  const channels = getBrowserTrackingChannelFlags();
  window.dataLayer = window.dataLayer || [];

  if (!channels.googleAds) {
    window.dataLayer.push({ "gtm.blocklist": ["awct", "gclidw"] });
  }

  if (!channels.openai && typeof window.oaiq !== "function") {
    const blockedNoop = (() => {
      // TR08 : OpenAI Ads désactivé côté navigateur — aucune requête réseau ni chargement SDK
    }) as ((...args: unknown[]) => void) & { __amBlockedNoop?: boolean };
    blockedNoop.__amBlockedNoop = true;
    window.oaiq = blockedNoop;
  }
}

export default function TrackingScripts() {
  const [isProd, setIsProd] = useState(false);
  const [previewSession, setPreviewSession] = useState<AuthenticatedGtmPreview | null>(null);
  const [gtmAllowed, setGtmAllowed] = useState(false);
  const [hasOptionalConsent, setHasOptionalConsent] = useState(false);
  const [loadGtm, setLoadGtm] = useState(false);

  useEffect(() => {
    const hostname = window.location.hostname;
    const prodHost = hostname === "agencemenage.ma" || hostname === "www.agencemenage.ma";
    setIsProd(prodHost);

    const channels = getBrowserTrackingChannelFlags();
    const anyChannelEnabled = channels.ga4 || channels.googleAds || channels.meta || channels.openai;
    const authPreview = detectAuthenticatedGtmPreview();
    setPreviewSession(authPreview);

    const canLoadGtm = (channels.gtmPublicEnabled && anyChannelEnabled) || Boolean(authPreview);
    setGtmAllowed(canLoadGtm);

    ensureGoogleConsentDefault();
    const stored = getConsentPreferences();
    const allowed = Boolean(stored && (stored.analytics || stored.advertising));
    setHasOptionalConsent(allowed);
    if (stored) {
      updateGoogleConsentMode(stored, { ignoreChannelLocks: Boolean(authPreview) });
    }

    // En aperçu GTM authentifié (env_share ou Tag Assistant), connecter GTM immédiatement
    // après Consent Default (4× denied) pour permettre la recette de tous les états de consentement
    // (y compris refus initial, mesure seule, pub sans personnalisation et retrait).
    if (prodHost && authPreview) {
      applySelectiveVendorBrowserGuards(authPreview);
      setLoadGtm(true);
    }

    const handleConsentUpdated = (event: Event) => {
      const detail = (event as CustomEvent<ConsentPreferences>).detail;
      const next = detail || getConsentPreferences();
      const nextAllowed = Boolean(next && (next.analytics || next.advertising));
      setHasOptionalConsent(nextAllowed);
      if (authPreview && prodHost) {
        setLoadGtm(true);
      } else if (nextAllowed && canLoadGtm) {
        applySelectiveVendorBrowserGuards(authPreview);
        setLoadGtm(true);
      } else {
        setLoadGtm(false);
      }
    };

    window.addEventListener(CONSENT_UPDATED_EVENT, handleConsentUpdated);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, handleConsentUpdated);
    };
  }, []);

  useEffect(() => {
    if (!isProd || !gtmAllowed || !hasOptionalConsent || loadGtm) return;

    const loadTracking = () => {
      applySelectiveVendorBrowserGuards(previewSession);
      setLoadGtm(true);
      cleanup();
    };

    const cleanup = () => {
      window.removeEventListener("scroll", loadTracking);
      window.removeEventListener("click", loadTracking);
      window.removeEventListener("mousemove", loadTracking);
      window.removeEventListener("touchstart", loadTracking);
      window.removeEventListener("keydown", loadTracking);
      clearTimeout(timeoutId);
    };

    window.addEventListener("scroll", loadTracking, { passive: true });
    window.addEventListener("click", loadTracking, { passive: true });
    window.addEventListener("mousemove", loadTracking, { passive: true });
    window.addEventListener("touchstart", loadTracking, { passive: true });
    window.addEventListener("keydown", loadTracking, { passive: true });

    const timeoutId = setTimeout(loadTracking, 4000);
    return cleanup;
  }, [isProd, gtmAllowed, hasOptionalConsent, loadGtm, previewSession]);

  if (!isProd || !gtmAllowed) {
    return null;
  }

  // En mode aperçu authentifié par lien de partage (env_share), forcer gtm_auth + gtm_preview dans l'URL
  // afin de garantir que Google Tag Manager serve le workspace d'aperçu (G09) et JAMAIS la V16 publiée.
  const previewQuerySuffix =
    previewSession?.mode === "env_share" && previewSession.gtmAuth && previewSession.gtmPreview
      ? `&gtm_auth=${encodeURIComponent(previewSession.gtmAuth)}&gtm_preview=${encodeURIComponent(previewSession.gtmPreview)}&gtm_cookies_win=x`
      : "";

  return (
    <>
      {/* Point d'entrée unique GTM-MCPC5PJJ (Consent Mode v2 default est déjà initialisé en synchrone dans <head> — GTM-01) */}
      {gtmAllowed && loadGtm && (Boolean(previewSession) || hasOptionalConsent) && (
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i,q){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl+q;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-MCPC5PJJ',${JSON.stringify(previewQuerySuffix)});
            `,
          }}
        />
      )}
    </>
  );
}
