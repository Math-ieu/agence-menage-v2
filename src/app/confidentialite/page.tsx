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
              <p style={{ margin: "0 0 10px" }}>
                Les données sont destinées uniquement aux équipes habilitées d’Agence Ménage SARL
                (service client, opérations, ressources humaines) et hébergées ou traitées par nos
                prestataires techniques situés aux États-Unis : <strong>Vercel Inc.</strong> (site
                public), <strong>Railway Corp.</strong> (API applicative et base de données), ainsi
                que nos prestataires de notification transactionnelle (Resend pour les e-mails de
                suivi et 360Dialog / WhatsApp pour les confirmations client).
              </p>
              <p style={{ margin: 0 }}>
                Les pièces jointes et CV sont stockés de façon privée avec accès authentifié et
                jamais exposés par URL publique. Durées techniques de rétention appliquées aux
                fichiers et traceurs : <strong>90 jours</strong> pour les pièces jointes des demandes
                commerciales et SAV, <strong>180 jours</strong> pour les CV et pièces de
                candidature, et <strong>30 jours maximum</strong> pour les données de provenance
                publicitaire soumises au consentement.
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
              <p style={{ margin: "0 0 10px" }}>
                Les cookies et stockages strictement nécessaires au fonctionnement (notamment la
                mémorisation de votre choix via <code style={{ fontSize: 13 }}>am_cookie_consent_v1</code>)
                sont distingués des traceurs statistiques et publicitaires. Par défaut (Google
                Consent Mode v2), l’ensemble des traceurs publicitaires et analytiques est refusé
                tant que vous n’avez pas exprimé votre accord.
              </p>
              <p style={{ margin: 0 }}>
                Uniquement après acceptation explicite, les balises Google Tag Manager / Google Ads
                et la mesure de provenance (<code style={{ fontSize: 13 }}>am_attribution_v1</code>)
                sont activées sans aucune transmission de donnée personnelle nominative. Vous pouvez
                refuser ou modifier votre choix à tout moment depuis le lien « Gérer mes cookies » en
                pied de page.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
