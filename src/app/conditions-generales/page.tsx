import { Metadata } from "next";
import Link from "next/link";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeEmailLink from "@/components/SafeEmailLink";

export const metadata: Metadata = {
  title: "Conditions générales — particuliers | Agence Ménage",
  description:
    "Conditions générales applicables aux prestations de ménage à domicile pour particuliers : tarifs, paiement, report, annulation, remplacement et réclamations.",
  alternates: {
    canonical: "/conditions-generales",
  },
};

export default function ConditionsGeneralesPage() {
  const isPreprod = process.env.NEXT_PUBLIC_SITE_ENV !== "production";

  return (
    <div className="rc3-page">
      <Header />
      <main id="main-content" style={{ flex: 1, padding: "40px 0 64px" }}>
        <div className="rc3-container" style={{ maxWidth: 860 }}>
          <span className="rc3-eyebrow">Conditions commerciales · Version 1.0 — 14 décembre 2026</span>
          <h1 style={{ fontSize: "clamp(28px,3.5vw,40px)", fontWeight: 850, margin: "8px 0 18px" }}>
            Conditions générales — particuliers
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
              <strong>Version de préproduction (projet) :</strong> ce document est en attente de
              validation définitive par la direction et son conseil juridique (identité légale,
              clauses CGV et juridiction compétente).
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
                1. Identité, champ et formation de la commande
              </h2>
              <p style={{ margin: 0 }}>
                Prestataire : <strong>Agence Ménage SARL</strong> au capital social de{" "}
                <strong>100 000 DH</strong> — Siège social : 36, boulevard d’Anfa, Résidence Anafee
                A, n°78, 7e étage, Casablanca, Maroc (Directeur de publication : Mehdi HARIT · RC
                704771 · Patente 35409085 · IF 71002832 · ICE 003854034000063, voir{" "}
                <Link href="/mentions-legales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  mentions légales
                </Link>
                ). Ces conditions s’appliquent aux services particuliers. Les offres entreprises font
                l’objet de devis et contrats distincts. Une demande en ligne est une demande de
                contact, réservation ou devis ; elle ne garantit pas l’intervention. Avant tout
                engagement, Agence Ménage adresse une confirmation durable (e-mail ou message écrit)
                précisant le périmètre, les dates, le montant total à payer, les éventuels
                suppléments, les conditions applicables et la disponibilité.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>2. Prix et paiements</h2>
              <p style={{ margin: 0 }}>
                Les prix sont en dirhams marocains. Espèces, virement et chèque. Standard et Grand
                Ménage ponctuels : paiement après intervention. Abonnement : premier mois au début
                de la période ; pour renouveler, facture envoyée entre le 15 et le 20, paiement
                avant le 25 (sans engagement au-delà du mois souscrit). Fin de chantier et
                Post-sinistre : 50 % avant intervention, solde à réception du service convenu. Le
                client assuré paie l’agence et demande lui-même son remboursement à son assureur.
                Airbnb : paiement par passage ou à la semaine, selon l’organisation convenue.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                3. Annulation et report
              </h2>
              <p style={{ margin: "0 0 10px" }}>
                <strong>Ponctuel Standard / Grand :</strong> prévenir au moins 24 h à l’avance ; en
                cas d’annulations tardives répétées, un acompte peut être demandé pour une future
                réservation.
              </p>
              <p style={{ margin: "0 0 10px" }}>
                <strong>Abonnement :</strong> prévenir au moins 24 h à l’avance ; report dans le
                mois selon disponibilité, deux reports client par mois (au-delà, accord exceptionnel
                du service client). Absence client : contact téléphone et WhatsApp, 30 minutes
                d’attente, passage facturé si accès impossible et client injoignable. Annulation
                agence : priorité au remplacement le jour même selon disponibilité, autre créneau
                sans supplément ; si aucun report possible, avoir ou remboursement au choix du
                client.
              </p>
              <p style={{ margin: 0 }}>
                <strong>Fin de chantier / Post-sinistre :</strong> annulation client au moins 48 h
                avant le début prévu, acompte intégralement remboursé ; premier report gratuit avec
                préavis d’au moins 48 h selon disponibilité.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                4. Qualité, sécurité et réclamations
              </h2>
              <p style={{ margin: 0 }}>
                Contactez le service client en cas de réclamation. Si une mauvaise exécution de la
                prestation convenue relève de notre responsabilité, une intervention corrective
                gratuite est organisée selon disponibilité (sous 24 h en Airbnb selon la garantie
                prévue). L’assurance spécifique casse est soumise au contrat, à ses garanties et
                exclusions ; pas d’indemnisation automatique.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                5. Remboursement et droits légaux
              </h2>
              <p style={{ margin: 0 }}>
                Tout remboursement dû est effectué sous sept jours ouvrés ou plus tôt lorsque la loi
                l’exige. Les règles impératives applicables au Maroc, notamment celles prévues par
                la loi n° 31-08 relative à la protection du consommateur (y compris en matière de
                contrats conclus à distance et d’exercice du droit de rétractation dans les cas
                prévus par la loi), prévalent sur les conditions d’annulation commerciale et ne sont
                jamais limitées par celles-ci. En cas de différend, le service client recherche
                prioritairement une solution amiable.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                6. Droit applicable, juridiction et contact
              </h2>
              <p style={{ margin: "0 0 10px" }}>
                Les présentes conditions générales (<strong>Version 1.0 — 14 décembre 2026</strong>)
                sont soumises au droit marocain. En l’absence de résolution amiable d’un différend,
                les juridictions compétentes du Royaume du Maroc sont saisies conformément aux règles
                impératives de compétence territoriale applicables aux consommateurs (notamment la
                loi n° 31-08) et, à défaut de disposition impérative contraire, les juridictions de
                Casablanca.
              </p>
              <p style={{ margin: 0 }}>
                Service client :{" "}
                <SafeEmailLink
                  email="contact@agencemenage.ma"
                  className="font-bold text-[#007e6d] underline"
                />{" "}
                · 06 64 22 67 90 · 05 22 20 02 39 ·{" "}
                <Link href="/contact?profil=existing" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  Accéder au service client
                </Link>{" "}
                ·{" "}
                <Link href="/confidentialite" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  Politique de confidentialité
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
