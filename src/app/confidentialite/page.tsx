import { Metadata } from "next";
import Link from "next/link";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeEmailLink from "@/components/SafeEmailLink";

export const metadata: Metadata = {
  title: "Confidentialité et cookies | Agence Ménage",
  description:
    "Protection des données personnelles (demandes clients, candidatures, cookies et traceurs publicitaires) conforme à la Loi n° 09-08.",
  alternates: {
    canonical: "/confidentialite",
  },
};

export default function ConfidentialitePage() {
  const isPreprod = process.env.NEXT_PUBLIC_SITE_ENV !== "production";

  return (
    <div className="rc3-page">
      <Header />
      <main id="main-content" style={{ flex: 1, padding: "40px 0 64px" }}>
        <div className="rc3-container" style={{ maxWidth: 860 }}>
          <span className="rc3-eyebrow">Protection des données · Loi 09-08 · CNDP</span>
          <h1 style={{ fontSize: "clamp(28px,3.5vw,40px)", fontWeight: 850, margin: "8px 0 18px" }}>
            Confidentialité et cookies
          </h1>

          {isPreprod && (
            <div
              role="note"
              style={{
                background: "#fffbeb",
                border: "1px solid #f59e0b",
                color: "#92400e",
                borderRadius: 12,
                padding: "12px 16px",
                marginBottom: 18,
                fontSize: 13.5,
                lineHeight: 1.5,
              }}
            >
              <strong>Version de préproduction (projet) :</strong> la constitution du dossier CNDP
              (Loi n° 09-08 et transferts à l’étranger) et la validation juridique finale sont en
              cours par la direction. Aucune collecte commerciale réelle n’est opérée sur cet
              environnement isolé.
            </div>
          )}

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
                Responsable du traitement et formalités CNDP
              </h2>
              <p style={{ margin: 0 }}>
                <strong>Agence Ménage SARL</strong> au capital social de 100 000 DH — 36, boulevard
                d’Anfa, Résidence Anafee A, n°78, 7e étage, Casablanca, Maroc (Directeur de
                publication : Mehdi HARIT · RC 704771 · Patente 35409085 · IF 71002832 · ICE
                003854034000063). Contact droits et protection des données :{" "}
                <SafeEmailLink
                  email="contact@agencemenage.ma"
                  className="font-bold text-[#007e6d] underline"
                />
                . Les traitements de données personnelles sont réalisés dans le respect de la loi
                marocaine n° 09-08 et des délibérations de la CNDP (Commission Nationale de contrôle
                de la protection des Données à caractère Personnel).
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
                Destinataires, transferts, conservation et sécurité
              </h2>
              <p style={{ margin: "0 0 10px" }}>
                Les données sont destinées uniquement aux équipes habilitées d’Agence Ménage SARL
                (service client, opérations, ressources humaines) et hébergées ou traitées par nos
                sous-traitants techniques (hébergement et traitement situés aux États-Unis / Union
                européenne, encadrés au titre des formalités CNDP applicables) :{" "}
                <strong>Vercel Inc.</strong> (site public), <strong>Railway Corp.</strong> (API
                applicative, base de données PostgreSQL et worker), <strong>Tigris Data</strong>{" "}
                (stockage objet S3 privé), <strong>Cloudflare Inc.</strong> (DNS, TLS et protection
                réseau), <strong>Resend</strong> (e-mails transactionnels) et{" "}
                <strong>360Dialog</strong> (notifications WhatsApp Business). Uniquement si vous y
                consentez explicitement dans le gestionnaire de cookies, des signaux de mesure
                d’audience ou de conversions publicitaires hachés (SHA-256) peuvent être transmis à{" "}
                <strong>Google</strong> (GA4 / Google Ads Data Manager), <strong>Meta</strong> et{" "}
                <strong>OpenAI</strong>.
              </p>
              <p style={{ margin: 0 }}>
                Les pièces jointes et CV sont stockés de façon privée avec accès authentifié et
                jamais exposés par URL publique. Durées de conservation appliquées :{" "}
                <strong>3 ans</strong> après le dernier contact pour les demandes prospects non
                converties ; durée de la relation contractuelle augmentée des obligations légales
                comptables et fiscales (<strong>10 ans</strong>) pour les clients et factures ;{" "}
                <strong>90 jours</strong> pour les pièces jointes des demandes commerciales et SAV ;{" "}
                <strong>180 jours</strong> pour les fichiers CV stockés (et jusqu’à 2 ans pour les
                dossiers de candidature, sauf demande de suppression anticipée) ;{" "}
                <strong>30 jours maximum</strong> pour les données de provenance publicitaire ; et{" "}
                <strong>6 mois maximum</strong> pour la mémorisation de vos préférences cookies
                (délibération CNDP D-939-2025).
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Vos droits</h2>
              <p style={{ margin: 0 }}>
                Vous disposez, conformément à la loi 09-08, de droits d’accès, de rectification et
                d’opposition pour motifs légitimes en écrivant à{" "}
                <SafeEmailLink
                  email="contact@agencemenage.ma"
                  className="font-bold text-[#007e6d] underline"
                />{" "}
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
                mémorisation de votre choix via <code style={{ fontSize: 13 }}>am_cookie_consent_v2</code>,
                conservée 6 mois maximum) sont distingués des finalités facultatives (« Mesure
                d’audience » et « Publicité &amp; conversions »). Par défaut (Google Consent Mode
                v2), l’ensemble des traceurs statistiques et publicitaires est refusé tant que vous
                n’avez pas exprimé votre accord explicite par finalité.
              </p>
              <p style={{ margin: 0 }}>
                Uniquement après acceptation de la finalité correspondante, les balises Google Tag
                Manager / GA4 / Google Ads / Meta / OpenAI et la mesure de provenance (
                <code style={{ fontSize: 13 }}>am_attribution_v1</code>) sont activées. Vous pouvez
                refuser, personnaliser ou retirer votre consentement à tout moment depuis le lien «
                Gérer mes cookies » en pied de page ; le retrait bloque immédiatement les traceurs
                navigateur ainsi que toute transmission serveur en attente.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
