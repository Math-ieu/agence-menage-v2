"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSiteConfig } from "@/context/SiteConfigContext";
import type { ActivePromoBanner } from "@/lib/site-config";
import {
  appendPromoCodeToUrl,
  isBlockedDemoPromoCode,
  pushDataLayer,
} from "@/lib/v32-utils";

export default function PromoCodeBanner() {
  const { config } = useSiteConfig();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "fallback">("idle");
  const impressionSentRef = useRef<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // V6 RC3 : aucune campagne active par défaut, ni code DEMO, ni affichage par paramètre URL.
  // Seule une campagne validée et servie par le serveur peut s'afficher.
  const banner = useMemo<ActivePromoBanner | null>(() => {
    const active = config.active_promo_banner;
    if (active && active.code && active.code.trim()) {
      if (isBlockedDemoPromoCode(active.code)) {
        return null;
      }
      return active;
    }
    return null;
  }, [config.active_promo_banner]);

  const buildTrackPayload = useCallback(
    (event: string, activeBanner: ActivePromoBanner): Record<string, unknown> => {
      const payload: Record<string, unknown> = {
        event,
        campaign_id: activeBanner.campaign_id,
        promo_code: activeBanner.code,
        placement: "header",
      };
      if (activeBanner.audience) payload.audience = activeBanner.audience;
      if (activeBanner.services && activeBanner.services.length > 0) {
        payload.service = activeBanner.services[0];
      }
      if (activeBanner.cities && activeBanner.cities.length > 0) {
        payload.city = activeBanner.cities[0];
      }
      return payload;
    },
    []
  );

  useEffect(() => {
    if (!banner) return;
    const key = `${banner.campaign_id}:${banner.code}`;
    if (impressionSentRef.current === key) return;
    impressionSentRef.current = key;

    pushDataLayer(buildTrackPayload("promo_banner_impression", banner));
  }, [banner, buildTrackPayload]);

  if (!banner) return null;

  const targetHref = appendPromoCodeToUrl(
    banner.target_url || "/services/particulier/menage-standard",
    banner.code
  );

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(banner.code);
      } else {
        const ta = document.createElement("textarea");
        ta.value = banner.code;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopyStatus("copied");
    } catch {
      setCopyStatus("fallback");
    }

    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyStatus("idle"), 1700);

    pushDataLayer(buildTrackPayload("promo_code_copy", banner));
  };

  const handleCtaClick = () => {
    pushDataLayer(buildTrackPayload("promo_banner_click", banner));
  };

  return (
    <div
      id="promoCodeStrip"
      role="region"
      aria-label="Bandeau code promotionnel"
      className="font-v32 bg-[#e8f6ef] border-b border-[#b8e0d0] text-[#124d42] text-[12px] relative z-[55]"
    >
      <div className="max-w-[1160px] mx-auto px-[10px] py-[6px] sm:px-[18px] sm:py-[7px] flex items-center justify-center gap-x-[8px] gap-y-[5px] sm:gap-[10px] flex-wrap min-h-[46px] sm:min-h-[42px]">
        <span className="text-[10px] sm:text-[11px] bg-[#006b5a] text-white rounded-full px-[7px] py-[4px] sm:px-[10px] sm:py-[5px] font-extrabold tracking-[0.02em] leading-none uppercase">
          {banner.label}
        </span>

        {banner.text && (
          <span className="hidden sm:inline text-[12px] text-[#124d42]">
            {banner.text}
          </span>
        )}

        <code className="bg-white border border-dashed border-[#008773] rounded-[5px] px-[9px] py-[4px] sm:py-[5px] font-mono font-extrabold text-[11px] sm:text-[13px] text-[#006f5d] leading-none">
          {banner.code}
        </code>

        <button
          type="button"
          onClick={handleCopy}
          className="bg-white border border-[#b7d9cc] rounded-[7px] px-[7px] py-[5px] sm:px-[10px] sm:py-[6px] text-[#005a4c] font-extrabold text-[11px] sm:text-[12px] min-h-[30px] leading-none hover:bg-[#f4fbf8] transition-colors cursor-pointer"
        >
          {copyStatus === "copied"
            ? "Copié ✓"
            : copyStatus === "fallback"
              ? "Code affiché"
              : "Copier"}
        </button>

        <Link
          href={targetHref}
          onClick={handleCtaClick}
          className="font-extrabold text-[#006b5a] underline underline-offset-[3px] hover:text-[#004f43] whitespace-nowrap text-[12px]"
        >
          {banner.cta_label || "En profiter ↗"}
        </Link>
      </div>
    </div>
  );
}
