"use client";

import React, { useCallback, useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useSiteConfig } from "@/context/SiteConfigContext";
import {
  resolveMarrakechStatus,
  type AudienceType,
  type MarrakechStatus,
} from "@/lib/v32-utils";
import HomeHeroV3 from "@/components/home/HomeHeroV3";
import StatsBand from "@/components/home/StatsBand";
import ServicesTabsSection from "@/components/home/ServicesTabsSection";
import ProComparisonSection from "@/components/home/ProComparisonSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import GoogleReviewsSection from "@/components/home/GoogleReviewsSection";
import TeamCompactSection from "@/components/home/TeamCompactSection";
import WhyAgenceMenageSection from "@/components/home/WhyAgenceMenageSection";
import ReferencesSection from "@/components/home/ReferencesSection";
import ZonesOfficesSection from "@/components/home/ZonesOfficesSection";
import HomeFaqSection from "@/components/home/HomeFaqSection";
import FinalCtaSection from "@/components/home/FinalCtaSection";
import MobileStickyBar from "@/components/home/MobileStickyBar";
import B2BQuoteModal from "@/components/home/B2BQuoteModal";

export default function HomeClient() {
  const { config } = useSiteConfig();
  const [audience, setAudience] = useState<AudienceType>("part");
  const [b2bModalOpen, setB2bModalOpen] = useState(false);
  const [b2bInitialService, setB2bInitialService] = useState<string>(
    "Entretien de bureaux"
  );
  const [marrakechStatus, setMarrakechStatus] = useState<MarrakechStatus>(
    config.marrakech_status || "coming_soon"
  );

  // Resolve dynamic Marrakech status & optional ?audience=pro / #services-entreprises deep link
  useEffect(() => {
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const hostname =
      typeof window !== "undefined" ? window.location.hostname : "";
    setMarrakechStatus(
      resolveMarrakechStatus(config.marrakech_status, params, hostname)
    );

    const syncAudienceFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      if (
        sp.get("audience") === "pro" ||
        window.location.hash === "#services-entreprises"
      ) {
        setAudience("pro");
      } else if (
        sp.get("audience") === "part" ||
        window.location.hash === "#services-particuliers"
      ) {
        setAudience("part");
      }
    };

    syncAudienceFromUrl();
    window.addEventListener("hashchange", syncAudienceFromUrl);
    return () => {
      window.removeEventListener("hashchange", syncAudienceFromUrl);
    };
  }, [config.marrakech_status]);

  // Listen to Header navigation clicks ("Particuliers" / "Entreprises")
  useEffect(() => {
    const handleAudienceEvent = (e: Event) => {
      const detail = (e as CustomEvent<AudienceType>).detail;
      if (detail === "part" || detail === "pro") {
        setAudience(detail);
      }
    };
    window.addEventListener("am:set-audience", handleAudienceEvent);
    return () => {
      window.removeEventListener("am:set-audience", handleAudienceEvent);
    };
  }, []);

  const handleOpenB2BModal = useCallback((service?: string) => {
    setB2bInitialService(service || "Entretien de bureaux");
    setB2bModalOpen(true);
  }, []);

  const handleCloseB2BModal = useCallback(() => {
    setB2bModalOpen(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-primary md:bg-[#f7faf9] pb-[calc(58px+env(safe-area-inset-bottom))] md:pb-0">
      <Header />

      <main id="accueil" className="font-v32 flex-1 text-[#153d38]">
        <HomeHeroV3
          marrakechStatus={marrakechStatus}
          onSelectAudience={setAudience}
          onOpenB2BModal={handleOpenB2BModal}
        />

        <StatsBand />

        <ServicesTabsSection
          audience={audience}
          onSelectAudience={setAudience}
          onOpenB2BModal={handleOpenB2BModal}
        />

        <ProComparisonSection onOpenB2BModal={handleOpenB2BModal} />

        <HowItWorksSection onOpenB2BModal={handleOpenB2BModal} />

        <GoogleReviewsSection />

        <TeamCompactSection />

        <WhyAgenceMenageSection />

        <ReferencesSection onOpenB2BModal={handleOpenB2BModal} />

        <ZonesOfficesSection marrakechStatus={marrakechStatus} />

        <HomeFaqSection />

        <FinalCtaSection onOpenB2BModal={handleOpenB2BModal} />
      </main>

      {/* Existing Footer preserved in its original style */}
      <Footer />

      <MobileStickyBar
        audience={audience}
        onOpenB2BModal={handleOpenB2BModal}
      />

      <B2BQuoteModal
        open={b2bModalOpen}
        initialService={b2bInitialService}
        onClose={handleCloseB2BModal}
      />
    </div>
  );
}
