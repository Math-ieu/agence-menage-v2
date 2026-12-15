"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getConsentPreferences,
  setConsentPreferences,
  OPEN_COOKIE_SETTINGS_EVENT,
} from "@/lib/consent";

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [advertisingEnabled, setAdvertisingEnabled] = useState(false);

  useEffect(() => {
    const existing = getConsentPreferences();
    if (existing === null) {
      setAnalyticsEnabled(false);
      setAdvertisingEnabled(false);
      setVisible(true);
    } else {
      setAnalyticsEnabled(existing.analytics);
      setAdvertisingEnabled(existing.advertising);
    }

    const handleOpenSettings = () => {
      const current = getConsentPreferences();
      setAnalyticsEnabled(Boolean(current?.analytics));
      setAdvertisingEnabled(Boolean(current?.advertising));
      setShowCustomize(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    };
  }, []);

  if (!visible) {
    return null;
  }

  const handleAcceptAll = () => {
    setAnalyticsEnabled(true);
    setAdvertisingEnabled(true);
    setConsentPreferences({ analytics: true, advertising: true });
    setShowCustomize(false);
    setVisible(false);
  };

  const handleRejectAll = () => {
    setAnalyticsEnabled(false);
    setAdvertisingEnabled(false);
    setConsentPreferences({ analytics: false, advertising: false });
    setShowCustomize(false);
    setVisible(false);
  };

  const handleSaveCustom = () => {
    setConsentPreferences({
      analytics: analyticsEnabled,
      advertising: advertisingEnabled,
    });
    setShowCustomize(false);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Gestion des cookies et consentement"
      className="fixed bottom-[calc(68px+env(safe-area-inset-bottom))] md:bottom-4 left-3 right-3 md:left-4 md:right-4 z-50 mx-auto max-w-4xl max-h-[calc(100dvh-96px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white/95 p-4 md:p-5 shadow-2xl backdrop-blur-md"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-3 pr-6 md:pr-0">
            <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary shrink-0">
              <Cookie className="h-5 w-5" />
            </div>
            <div className="text-sm text-slate-700 leading-relaxed">
              <p className="font-bold text-slate-900 mb-1">
                Respect de votre vie privée (Loi 09-08 / CNDP)
              </p>
              <p>
                Nous utilisons des traceurs techniques indispensables au fonctionnement du site et,
                uniquement avec votre accord, des cookies de mesure d&apos;audience et de publicité.
                Votre choix est conservé 6 mois maximum et reste modifiable à tout moment en pied de
                page.{" "}
                <Link
                  href="/confidentialite"
                  className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                >
                  Politique de confidentialité
                </Link>
                .
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRejectAll}
            aria-label="Fermer et refuser les cookies non essentiels"
            className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 md:static md:ml-1 shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showCustomize && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs sm:text-sm">
            <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Nécessaires</span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                  Toujours actifs
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sécurité, enregistrement de votre demande et mémorisation de votre choix de
                consentement.
              </p>
            </div>

            <label className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5 cursor-pointer flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Mesure d&apos;audience</span>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="h-4 w-4 accent-primary rounded cursor-pointer"
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Statistiques anonymisées de fréquentation et performance des pages (GA4).
              </p>
            </label>

            <label className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5 cursor-pointer flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Publicité &amp; conversions</span>
                <input
                  type="checkbox"
                  checked={advertisingEnabled}
                  onChange={(e) => setAdvertisingEnabled(e.target.checked)}
                  className="h-4 w-4 accent-primary rounded cursor-pointer"
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mesure de l&apos;efficacité de nos campagnes (Google Ads, Meta Ads) et attribution
                de provenance.
              </p>
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowCustomize((prev) => !prev)}
            className="rounded-full font-semibold text-slate-700 hover:bg-slate-100 mr-auto"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" />
            {showCustomize ? "Masquer les options" : "Personnaliser"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRejectAll}
            className="rounded-full font-semibold border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Tout refuser
          </Button>
          {showCustomize && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleSaveCustom}
              className="rounded-full font-semibold"
            >
              Enregistrer mes choix
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={handleAcceptAll}
            className="rounded-full font-bold bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Tout accepter
          </Button>
        </div>
      </div>
    </div>
  );
}
