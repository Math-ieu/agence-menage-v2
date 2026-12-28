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
  const [adPersonalizationEnabled, setAdPersonalizationEnabled] = useState(false);

  useEffect(() => {
    const existing = getConsentPreferences();
    if (existing === null) {
      setAnalyticsEnabled(false);
      setAdvertisingEnabled(false);
      setAdPersonalizationEnabled(false);
      setVisible(true);
    } else {
      setAnalyticsEnabled(existing.analytics);
      setAdvertisingEnabled(existing.advertising);
      setAdPersonalizationEnabled(existing.adPersonalization);
    }

    const handleOpenSettings = () => {
      const current = getConsentPreferences();
      setAnalyticsEnabled(Boolean(current?.analytics));
      setAdvertisingEnabled(Boolean(current?.advertising));
      setAdPersonalizationEnabled(Boolean(current?.advertising && current?.adPersonalization));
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
    setAdPersonalizationEnabled(true);
    setConsentPreferences({ analytics: true, advertising: true, adPersonalization: true });
    setShowCustomize(false);
    setVisible(false);
  };

  const handleRejectAll = () => {
    setAnalyticsEnabled(false);
    setAdvertisingEnabled(false);
    setAdPersonalizationEnabled(false);
    setConsentPreferences({ analytics: false, advertising: false, adPersonalization: false });
    setShowCustomize(false);
    setVisible(false);
  };

  const handleSaveCustom = () => {
    setConsentPreferences({
      analytics: analyticsEnabled,
      advertising: advertisingEnabled,
      adPersonalization: advertisingEnabled && adPersonalizationEnabled,
    });
    setShowCustomize(false);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Gestion des cookies et consentement"
      className="fixed bottom-[calc(64px+env(safe-area-inset-bottom))] min-[1051px]:bottom-4 left-2.5 right-2.5 sm:left-4 sm:right-4 z-50 mx-auto max-w-4xl max-h-[calc(100dvh-88px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white/[0.97] p-3 sm:p-4 md:p-5 shadow-2xl backdrop-blur-md"
    >
      <div className="flex flex-col gap-2.5 sm:gap-3.5">
        <div className="flex items-start justify-between gap-2.5 sm:gap-4">
          <div className="flex items-start gap-2.5 sm:gap-3 pr-6 sm:pr-0">
            <div className="hidden sm:flex mt-0.5 rounded-full bg-primary/10 p-2 text-primary shrink-0">
              <Cookie className="h-4 w-4 md:h-5 md:w-5" strokeWidth={2} />
            </div>
            <div className="text-[12px] sm:text-sm text-slate-700 leading-snug sm:leading-relaxed">
              <p className="font-bold text-slate-900 mb-0.5 sm:mb-1 flex items-center gap-1.5">
                <Cookie className="h-3.5 w-3.5 text-primary sm:hidden shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Votre confidentialité</span>
              </p>
              <p className="m-0">
                Les cookies nécessaires assurent le fonctionnement du site. Avec votre accord, nous
                mesurons la fréquentation et nos campagnes (choix conservé 180 j max, sans
                prolongation auto, modifiable à tout moment).{" "}
                <Link
                  href="/confidentialite#cookies"
                  className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80 whitespace-nowrap"
                >
                  En savoir plus
                </Link>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRejectAll}
            aria-label="Fermer et refuser les cookies non essentiels"
            className="absolute top-1.5 right-1.5 inline-flex items-center justify-center h-11 w-11 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 sm:static sm:ml-1 shrink-0"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {showCustomize && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs sm:text-sm">
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 sm:p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Nécessaires</span>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                  Toujours actifs
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-snug m-0">
                Faire fonctionner le site, le protéger et mémoriser vos choix. Identifiants de
                session, préférences et informations techniques indispensables.
              </p>
            </div>

            <label className="rounded-lg border border-slate-200 bg-white p-2.5 sm:p-3 space-y-1 cursor-pointer flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Mesure d&apos;audience · facultatif</span>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="h-4 w-4 accent-primary rounded cursor-pointer"
                />
              </div>
              <p className="text-xs text-slate-600 leading-snug m-0">
                Comprendre les pages consultées et les difficultés de navigation sans établir de
                profil personnel (GA4).
              </p>
            </label>

            <div className="rounded-lg border border-slate-200 bg-white p-2.5 sm:p-3 space-y-1.5 flex flex-col justify-between">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="font-bold text-slate-900">Publicité et conversions · facultatif</span>
                <input
                  type="checkbox"
                  checked={advertisingEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAdvertisingEnabled(checked);
                    setAdPersonalizationEnabled(checked);
                  }}
                  className="h-4 w-4 accent-primary rounded cursor-pointer"
                />
              </label>
              <p className="text-xs text-slate-600 leading-snug m-0">
                Relier une publicité à une demande commerciale (hors SAV/RH) via identifiants
                d&apos;attribution limités à 30 jours.
              </p>
              {advertisingEnabled && (
                <label className="mt-1 pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2 cursor-pointer text-[11px] text-slate-700">
                  <span>Personnalisation publicitaire (Meta)</span>
                  <input
                    type="checkbox"
                    checked={adPersonalizationEnabled}
                    onChange={(e) => setAdPersonalizationEnabled(e.target.checked)}
                    className="h-3.5 w-3.5 accent-primary rounded cursor-pointer"
                  />
                </label>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRejectAll}
            className="min-h-[44px] h-11 rounded-full font-semibold text-xs sm:text-sm border-slate-300 text-slate-800 hover:bg-slate-100 sm:order-2 px-4"
          >
            Tout refuser
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleAcceptAll}
            className="min-h-[44px] h-11 rounded-full font-bold text-xs sm:text-sm bg-primary text-primary-foreground hover:bg-primary/90 sm:order-4 px-4"
          >
            Tout accepter
          </Button>
          {showCustomize && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleSaveCustom}
              className="col-span-2 sm:col-span-1 min-h-[44px] h-11 rounded-full font-semibold text-xs sm:text-sm sm:order-3 px-4"
            >
              Enregistrer mes choix
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowCustomize((prev) => !prev)}
            className="col-span-2 sm:col-span-1 min-h-[44px] h-11 rounded-full font-semibold text-xs sm:text-sm text-slate-700 hover:bg-slate-100 sm:mr-auto sm:order-1 px-4"
          >
            <SlidersHorizontal className="h-4 w-4 mr-1.5" strokeWidth={2} aria-hidden="true" />
            {showCustomize ? "Masquer les options" : "Personnaliser"}
          </Button>
        </div>
      </div>
    </div>
  );
}
