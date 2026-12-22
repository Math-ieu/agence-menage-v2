import { Metadata } from "next";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ConditionsGeneralesClient from "./ConditionsGeneralesClient";

export const metadata: Metadata = {
  title: "Conditions générales de vente des particuliers (FR / AR) | Agence Ménage",
  description:
    "Conditions générales de vente des prestations particuliers d'AGENCE MENAGE SARL AU en français et en arabe, incluant le droit de rétractation (Loi n° 31-08).",
  alternates: {
    canonical: "/conditions-generales",
  },
};

export default function ConditionsGeneralesPage() {
  return (
    <div className="rc3-page">
      <Header />
      <main id="main-content" style={{ flex: 1, padding: "40px 0 64px" }}>
        <div className="rc3-container" style={{ maxWidth: 880 }}>
          <span className="rc3-eyebrow">Cadre contractuel consommateurs · FR / AR</span>
          <h1 style={{ fontSize: "clamp(28px,3.5vw,40px)", fontWeight: 850, margin: "8px 0 18px" }}>
            Conditions générales de vente des particuliers
          </h1>
          <ConditionsGeneralesClient />
        </div>
      </main>
      <Footer />
    </div>
  );
}
