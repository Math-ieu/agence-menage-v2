"use client";

import React from "react";
import MobileServiceDock from "@/components/MobileServiceDock";
import type { AudienceType } from "@/lib/v32-utils";

interface MobileStickyBarProps {
  audience: AudienceType;
  onOpenB2BModal: (service?: string) => void;
}

export default function MobileStickyBar({
  audience,
  onOpenB2BModal,
}: MobileStickyBarProps) {
  const isPro = audience === "pro";

  return (
    <MobileServiceDock
      mode="commercial"
      audience={audience}
      ctaLabel={isPro ? "Devis pro" : "Réserver"}
      ctaHref="/services/particulier/menage-standard"
      onCtaClick={isPro ? () => onOpenB2BModal("Entretien de bureaux") : undefined}
      bookingService={isPro ? "b2b" : "menage-standard"}
    />
  );
}
