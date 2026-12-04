"use client";

import React from "react";
import MobileServiceDock from "@/components/MobileServiceDock";
import type { AudienceType } from "@/lib/v32-utils";

interface MobileStickyBarProps {
  audience: AudienceType;
}

export default function MobileStickyBar({ audience }: MobileStickyBarProps) {
  const isPro = audience === "pro";

  return (
    <MobileServiceDock
      mode="commercial"
      audience={audience}
      ctaLabel={isPro ? "Devis pro" : "Réserver"}
      ctaHref={isPro ? "/entreprise#devis" : "/services/particulier/menage-standard"}
      bookingService={isPro ? "b2b" : "menage-standard"}
    />
  );
}
