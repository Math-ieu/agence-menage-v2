"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getStoredConsent,
  setStoredConsent,
  OPEN_COOKIE_SETTINGS_EVENT,
} from "@/lib/consent";

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const existing = getStoredConsent();
    if (existing === null) {
      setVisible(true);
    }

    const handleOpenSettings = () => setVisible(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    };
  }, []);

  if (!visible) {
    return null;
  }

  const handleChoice = (choice: "accepted" | "rejected") => {
    setStoredConsent(choice);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Gestion des cookies et consentement"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-4 md:p-5 shadow-2xl backdrop-blur-md"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 pr-6 md:pr-0">
          <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary shrink-0">
            <Cookie className="h-5 w-5" />
          </div>
          <div className="text-sm text-slate-700 leading-relaxed">
            <p className="font-bold text-slate-900 mb-1">
              Respect de votre vie privée (Loi 09-08 / CNDP)
            </p>
            <p>
              Nous utilisons des traceurs techniques indispensables et, avec votre accord, des cookies de mesure d&apos;audience et publicitaires pour améliorer nos services.{" "}
              <Link
                href="/politique-de-confidentialite"
                className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
              >
                En savoir plus
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleChoice("rejected")}
            className="rounded-full font-semibold border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Tout refuser
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => handleChoice("accepted")}
            className="rounded-full font-bold bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Tout accepter
          </Button>
          <button
            type="button"
            onClick={() => handleChoice("rejected")}
            aria-label="Fermer et refuser les cookies non essentiels"
            className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 md:static md:ml-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
