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
                Votre confidentialité
              </p>
              <p>
                Les cookies nécessaires assurent le fonctionnement du site. Avec votre accord, nous
                pouvons mesurer la fréquentation et évaluer nos campagnes commerciales. Votre choix
                (accord ou refus) est conservé au maximum 180 jours, sans prolongation automatique,
                et reste modifiable à tout moment dans « Gérer mes cookies ».{" "}
                <Link
                  href="/confidentialite#cookies"
                  className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                >
                  En savoir plus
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
                Faire fonctionner le site, le protéger et mémoriser vos choix. Identifiants de
                session, préférences et informations techniques. Ces fonctions indispensables
                restent actives.
              </p>
            </div>

            <label className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5 cursor-pointer flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Mesure d&apos;audience · facultatif</span>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="h-4 w-4 accent-primary rounded cursor-pointer"
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Comprendre les pages consultées et les difficultés de navigation à partir des
                visites et interactions, sans établir de profil personnel (GA4).
              </p>
            </label>

            <label className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5 cursor-pointer flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">Publicité et conversions · facultatif</span>
                <input
                  type="checkbox"
                  checked={advertisingEnabled}
                  onChange={(e) => setAdvertisingEnabled(e.target.checked)}
                  className="h-4 w-4 accent-primary rounded cursor-pointer"
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Relier une publicité à une demande commerciale (hors SAV/RH) grâce à des
                identifiants de clic, de navigateur et d&apos;événement (attribution limitée à 30
                jours).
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
