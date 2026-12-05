import { Metadata } from "next";
import Link from "next/link";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Confidentialité et cookies | Agence Ménage",
  description:
    "Protection des données personnelles (demandes clients, candidatures, cookies et traceurs publicitaires) conforme à la Loi n° 09-08.",
  alternates: {
    canonical: "/confidentialite",
  },
};

export default function ConfidentialitePage() {
  return (
    <div className="rc3-page">
      <Header />
      <main id="main-content" style={{ flex: 1, padding: "40px 0 64px" }}>
        <div className="rc3-container" style={{ maxWidth: 860 }}>
          <span className="rc3-eyebrow">Protection des données · Loi 09-08</span>
          <h1 style={{ fontSize: "clamp(28px,3.5vw,40px)", fontWeight: 850, margin: "8px 0 18px" }}>
            Confidentialité et cookies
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
                Responsable du traitement
              </h2>
              <p style={{ margin: 0 }}>
                <strong>Agence Ménage SARL</strong> — 36 Boulevard d’Anfa, Résidence Anafee A, Num
                78, Casablanca, Maroc (RC 704771 · IF 71002832 · ICE 003854034000063). Contact
                droits et protection des données :{" "}
                <a href="mailto:contact@agencemenage.ma" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  contact@agencemenage.ma
                </a>
                . Les traitements de données personnelles sont réalisés dans le respect de la loi
                marocaine n° 09-08.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Demandes clients et entreprises
              </h2>
              <p style={{ margin: 0 }}>
                Les informations de contact, de localisation, de prestation et les pièces
                facultatives servent à étudier et traiter votre demande, organiser l’intervention et
                assurer le suivi. Les champs signalés comme obligatoires sont nécessaires au
                traitement ; les autres sont facultatifs. Évitez de joindre des informations
                sensibles, documents d’identité ou données de tiers non nécessaires.
              </p>
            </section>

            <section id="recrutement">
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Candidatures</h2>
              <p style={{ margin: "0 0 10px" }}>
                Les coordonnées, compétences, disponibilités et CV facultatif servent uniquement à
                étudier la candidature et proposer des missions si adaptées. Le dépôt ne garantit
                pas un emploi. Le traitement des candidatures est distinct de l’acquisition
                commerciale.
              </p>
              <p style={{ margin: 0, fontWeight: 600 }} dir="rtl" lang="ar">
                المعلومات ديالك كتستعمل باش ندرسو طلب الخدمة ديالك. السيرة الذاتية اختيارية، وما
                كاين حتى ضمان ديال الخدمة.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Destinataires, conservation et sécurité
              </h2>
              <p style={{ margin: 0 }}>
                Les données sont destinées uniquement aux équipes habilitées d’Agence Ménage SARL
                (service client, opérations, ressources humaines) et hébergées auprès de nos
                prestataires techniques (Vercel Inc. pour le site public, Railway Corp. pour l’API
                et la base de données). Les pièces jointes et CV ne sont pas publics. Les données de
                provenance publicitaire soumises au consentement sont conservées 30 jours maximum.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Vos droits</h2>
              <p style={{ margin: 0 }}>
                Vous disposez, conformément à la loi 09-08, de droits d’accès, de rectification et
                d’opposition pour motifs légitimes en écrivant à{" "}
                <a href="mailto:contact@agencemenage.ma" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  contact@agencemenage.ma
                </a>{" "}
                ou via la page{" "}
                <Link href="/contact" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  Contact
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Cookies et mesure publicitaire
              </h2>
              <p style={{ margin: 0 }}>
                Les cookies nécessaires au fonctionnement sont distingués des traceurs statistiques
                et publicitaires. Les traceurs soumis au consentement ne sont pas activés avant
                votre choix. Vous pouvez refuser ou modifier ce choix à tout moment depuis le lien
                « Gérer mes cookies » en pied de page.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
