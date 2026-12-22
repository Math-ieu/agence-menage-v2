import { Metadata } from "next";
import Link from "next/link";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeEmailLink from "@/components/SafeEmailLink";
import {
  OFFICIAL_CASA_ADDRESS,
  OFFICIAL_LEGAL_NAME,
  OFFICIAL_SIEGE_ADDRESS,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Mentions légales | Agence Ménage",
  description:
    "Mentions légales du site www.agencemenage.ma édité par AGENCE MENAGE SARL AU — Casablanca, Rabat et Marrakech.",
  alternates: {
    canonical: "/mentions-legales",
  },
};

export default function MentionsLegalesPage() {
  return (
    <div className="rc3-page">
      <Header />
      <main id="main-content" style={{ flex: 1, padding: "40px 0 64px" }}>
        <div className="rc3-container" style={{ maxWidth: 860 }}>
          <span className="rc3-eyebrow">Informations réglementaires</span>
          <h1 style={{ fontSize: "clamp(28px,3.5vw,40px)", fontWeight: 850, margin: "8px 0 18px" }}>
            Mentions légales
          </h1>

          <div
            style={{
              background: "#fff",
              border: "1px solid var(--line)",
              borderRadius: 18,
              padding: "28px 26px",
              display: "grid",
              gap: 22,
              fontSize: 14.5,
              lineHeight: 1.65,
            }}
          >
            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Éditeur de www.agencemenage.ma
              </h2>
              <p style={{ margin: 0 }}>
                <strong>{OFFICIAL_LEGAL_NAME}</strong>, société à responsabilité limitée à associé
                unique au capital de <strong>100 000 DH</strong>, immatriculée au Registre du
                Commerce de Casablanca sous le numéro <strong>704771</strong>.{" "}
                <strong>ICE :</strong> 003854034000063 · <strong>IF :</strong> 71002832.
              </p>
              <p style={{ margin: "10px 0 0" }}>
                <strong>Siège social et courrier :</strong> {OFFICIAL_SIEGE_ADDRESS}.
                <br />
                <strong>Accueil commercial :</strong> {OFFICIAL_CASA_ADDRESS}.
              </p>
              <p style={{ margin: "10px 0 0" }}>
                <strong>Gérant et directeur de publication :</strong> Mehdi HARIT.
                <br />
                <SafeEmailLink
                  email="contact@agencemenage.ma"
                  className="font-bold text-[#007e6d] underline"
                />{" "}
                · 05 22 20 02 39 · 06 64 22 67 90
                <br />
                <strong>WhatsApp :</strong> 06 64 33 14 63.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Hébergement</h2>
              <p style={{ margin: 0 }}>
                Le site web <strong>www.agencemenage.ma</strong> est hébergé par{" "}
                <strong>Vercel Inc.</strong> (440 N Barranca Ave #4133, Covina, CA 91723,
                États-Unis — région d&apos;exécution <strong>Paris, France — cdg1</strong> ; contact
                : privacy@vercel.com).
              </p>
              <p style={{ margin: "8px 0 0" }}>
                Les autres prestataires d&apos;hébergement et d&apos;infrastructure (API applicative,
                base de données, stockage fichiers et messagerie) sont détaillés dans notre{" "}
                <Link
                  href="/confidentialite"
                  style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}
                >
                  Politique de confidentialité
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Utilisation du site
              </h2>
              <p style={{ margin: 0 }}>
                Les textes, visuels et signes distinctifs appartiennent à leurs titulaires
                respectifs. Toute utilisation au-delà de ce que permet la loi nécessite leur
                autorisation. Les demandes transmises en ligne sont soumises à confirmation.
                Consultez nos{" "}
                <Link
                  href="/conditions-generales"
                  style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}
                >
                  conditions générales de vente
                </Link>
                , notre{" "}
                <Link
                  href="/confidentialite"
                  style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}
                >
                  politique de confidentialité
                </Link>{" "}
                et vos préférences de cookies (accessibles en pied de page).
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Conditions des particuliers en bref
              </h2>
              <p style={{ margin: 0 }}>
                Une demande ne vous engage pas. Nous confirmons le prix total et le créneau avant
                votre accord. L&apos;abonnement se renouvelle au mois par paiement avant le 25. Pour
                modifier votre passage, prévenez-nous au moins 24 h avant, ou 48 h pour une fin de
                chantier ou un post-sinistre. Vos droits légaux de rétractation restent applicables.{" "}
                <Link
                  href="/conditions-generales"
                  style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}
                >
                  Lire et télécharger les CGV complètes en français et en arabe
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
