"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import {
  CONSENT_UPDATED_EVENT,
  ConsentStatus,
  getStoredConsent,
  updateGoogleConsentMode,
} from "@/lib/consent";

export default function TrackingScripts() {
  const [isProd, setIsProd] = useState(false);
  const [consent, setConsent] = useState<ConsentStatus>(null);
  const [loadScripts, setLoadScripts] = useState(false);

  useEffect(() => {
    const hostname = window.location.hostname;
    if (hostname === "agencemenage.ma" || hostname === "www.agencemenage.ma") {
      setIsProd(true);
    }

    const stored = getStoredConsent();
    setConsent(stored);
    if (stored === "accepted") {
      updateGoogleConsentMode(true);
    }

    const handleConsentUpdated = (event: Event) => {
      const detail = (event as CustomEvent<"accepted" | "rejected">).detail;
      const next = detail || getStoredConsent();
      setConsent(next);
      if (next === "accepted") {
        setLoadScripts(true);
      }
    };

    window.addEventListener(CONSENT_UPDATED_EVENT, handleConsentUpdated);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, handleConsentUpdated);
    };
  }, []);

  useEffect(() => {
    if (!isProd || consent !== "accepted" || loadScripts) return;

    const loadTracking = () => {
      setLoadScripts(true);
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
  }, [isProd, consent, loadScripts]);

  if (!isProd) {
    return null;
  }

  return (
    <>
      {/* Google Consent Mode v2 — refusé par défaut avant consentement explicite */}
      <Script
        id="google-consent-default"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = window.gtag || gtag;
            gtag('consent', 'default', {
              'ad_storage': 'denied',
              'ad_user_data': 'denied',
              'ad_personalization': 'denied',
              'analytics_storage': 'denied',
              'wait_for_update': 500
            });
          `,
        }}
      />

      {consent === "accepted" && loadScripts && (
        <>
          <Script
            id="gtm-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','GTM-MCPC5PJJ');
              `,
            }}
          />

          <Script
            id="google-ads-gtag-src"
            strategy="lazyOnload"
            src="https://www.googletagmanager.com/gtag/js?id=AW-17907112455"
          />
          <Script
            id="google-ads-gtag-config"
            strategy="lazyOnload"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = window.gtag || gtag;
                gtag('consent', 'update', {
                  'ad_storage': 'granted',
                  'ad_user_data': 'granted',
                  'ad_personalization': 'granted',
                  'analytics_storage': 'granted'
                });
                gtag('js', new Date());
                gtag('config', 'AW-17907112455');
              `,
            }}
          />
        </>
      )}
    </>
  );
}
