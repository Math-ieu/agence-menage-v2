import { Metadata } from "next";
import Link from "next/link";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeEmailLink from "@/components/SafeEmailLink";
import CookieSettingsButton from "./CookieSettingsButton";
import { OFFICIAL_LEGAL_NAME, OFFICIAL_SIEGE_ADDRESS } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Politique de confidentialité et cookies | Agence Ménage",
  description:
    "Politique de confidentialité, durées de conservation, transferts et gestion des cookies d'AGENCE MENAGE SARL AU (Loi 09-08 / CNDP).",
  alternates: {
    canonical: "/confidentialite",
  },
};

export default function ConfidentialitePage() {
  return (
    <div className="rc3-page">
      <Header />
      <main id="main-content" style={{ flex: 1, padding: "40px 0 64px" }}>
        <div className="rc3-container" style={{ maxWidth: 900 }}>
          <span className="rc3-eyebrow">Protection des données · Loi 09-08</span>
          <h1 style={{ fontSize: "clamp(28px,3.5vw,40px)", fontWeight: 850, margin: "8px 0 18px" }}>
            Politique de confidentialité et cookies
          </h1>

          <div
            style={{
              background: "#fff",
              border: "1px solid var(--line)",
              borderRadius: 18,
              padding: "28px 26px",
              display: "grid",
              gap: 24,
              fontSize: 14.5,
              lineHeight: 1.65,
            }}
          >
            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Responsable de traitement
              </h2>
              <p style={{ margin: 0 }}>
                <strong>{OFFICIAL_LEGAL_NAME}</strong>, {OFFICIAL_SIEGE_ADDRESS}, utilise vos
                données pour répondre à vos demandes, préparer et exécuter les prestations ou
                étudier votre candidature.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 10 }}>
                Finalités, données utilisées et destinataires
              </h2>
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: 13.5,
                    lineHeight: 1.5,
                  }}
                >
                  <thead>
                    <tr style={{ background: "#deefeb", color: "#075951", textAlign: "left" }}>
                      <th style={{ padding: "10px 12px", borderBottom: "1px solid #ccd9dc", width: "28%" }}>
                        Ce que vous faites
                      </th>
                      <th style={{ padding: "10px 12px", borderBottom: "1px solid #ccd9dc" }}>
                        Données, utilisation et destinataires
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 700, verticalAlign: "top" }}>
                        Demander un devis ou nous contacter
                      </td>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>
                        Nos équipes commerciales utilisent votre nom, vos coordonnées, votre ville
                        et vos besoins pour vous répondre. Les demandes peuvent venir du site, des
                        réseaux sociaux, d&apos;un appel, de WhatsApp ou d&apos;un partenaire.
                      </td>
                    </tr>
                    <tr style={{ background: "#f8fafb" }}>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 700, verticalAlign: "top" }}>
                        Réserver ou vous abonner
                      </td>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>
                        Notre équipe organise les passages, gère le paiement, la facturation, les
                        réclamations et la qualité. L&apos;équipe affectée reçoit uniquement les
                        horaires, l&apos;adresse et les instructions utiles. Évitez toute
                        information privée inutile dans les photos et messages.
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 700, verticalAlign: "top" }}>
                        Postuler
                      </td>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>
                        Notre équipe recrutement examine votre expérience, votre disponibilité et
                        votre CV facultatif. Si vous intervenez chez un client, une fiche limitée à
                        votre prénom, matricule interne, âge, expérience et photo peut lui être
                        communiquée pour la mission. La photo exige votre accord distinct. Si vous
                        refusez, la fiche est envoyée sans photo. Les portraits publics font
                        l&apos;objet de choix séparés par support (site, publications organiques,
                        campagnes publicitaires et imprimés).
                      </td>
                    </tr>
                    <tr style={{ background: "#f8fafb" }}>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 700, verticalAlign: "top" }}>
                        Naviguer
                      </td>
                      <td style={{ padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>
                        Nos prestataires techniques assurent le fonctionnement et la sécurité. Les
                        mesures facultatives et publicitaires dépendent de vos choix. Une demande de
                        service ou une candidature ne vaut pas accord publicitaire.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p style={{ margin: "12px 0 0" }}>
                Sans les champs obligatoires (*), nous pourrions ne pas pouvoir répondre ou
                organiser la prestation. Les autres sont facultatifs. Nous utilisons les
                informations nécessaires aux mesures que vous demandez, au contrat, à nos
                obligations légales et à la sécurité, ou votre accord lorsque requis. Sur un réseau
                ouvert, des tiers non autorisés peuvent intercepter des informations. N&apos;envoyez
                aucun document sensible par un formulaire général.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Durées de conservation
              </h2>
              <p style={{ margin: 0 }}>
                Demandes sans suite jusqu&apos;à trois ans après le dernier échange utile si
                nécessaire. Clients pendant le contrat, puis archives obligatoires ou justificatifs
                nécessaires, notamment dix ans pour les pièces comptables et fiscales concernées.
                Photos de devis, SAV et qualité jusqu&apos;à 90 jours dès la prise (ou moins si
                inutiles), hors preuve isolée de litige. Codes d&apos;accès retirés dès la fin du
                besoin. CV et copies supprimés au plus tard 180 jours après réception. Pour un
                dossier de candidature non retenu, suppression à la clôture sans accord futur ; avec
                accord explicite, données utiles hors CV conservées jusqu&apos;à deux ans maximum
                après le dépôt (sans prolongation automatique), avec retrait possible à tout moment.
                Journaux techniques jusqu&apos;à 90 jours.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 10 }}>
                Prestataires techniques, hébergement et localisation
              </h2>
              <p style={{ margin: "0 0 10px" }}>
                Pour exécuter le service et sécuriser les plateformes, nous faisons appel aux
                prestataires techniques suivants (les formalités et autorisations CNDP applicables
                sont gérées directement par la direction d&apos;{OFFICIAL_LEGAL_NAME}) :
              </p>
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: 13,
                    lineHeight: 1.45,
                  }}
                >
                  <thead>
                    <tr style={{ background: "#deefeb", color: "#075951", textAlign: "left" }}>
                      <th style={{ padding: "8px 10px", borderBottom: "1px solid #ccd9dc" }}>Rôle / Finalité</th>
                      <th style={{ padding: "8px 10px", borderBottom: "1px solid #ccd9dc" }}>Prestataire</th>
                      <th style={{ padding: "8px 10px", borderBottom: "1px solid #ccd9dc" }}>Localisation effective</th>
                      <th style={{ padding: "8px 10px", borderBottom: "1px solid #ccd9dc" }}>Condition</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Hébergement site web &amp; back-office</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Vercel Inc.</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Exécution serveur : Paris, France (cdg1) · diffusion CDN mondiale (UE/US)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Nécessaire</td>
                    </tr>
                    <tr style={{ background: "#f8fafb" }}>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Stockage privé des nouveaux CV de candidature</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Vercel Blob (Vercel Inc.)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Paris, France (cdg1) · accès authentifié CRM uniquement, sans pièce jointe par e-mail</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Nécessaire (≤ 180 j)</td>
                    </tr>
                    <tr>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>API applicative &amp; base PostgreSQL</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Railway Corp.</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Amsterdam, Pays-Bas (europe-west4) · sauvegardes 6 j / 27 j / 89 j</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Nécessaire</td>
                    </tr>
                    <tr style={{ background: "#f8fafb" }}>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Autres fichiers techniques &amp; médias chiffrés (S3)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Tigris Data (via Railway)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>San Jose, États-Unis (sjc)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Nécessaire</td>
                    </tr>
                    <tr>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>E-mails transactionnels &amp; messagerie pro</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Resend (Plus Five Five Inc.) &amp; CrocWeb</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Dublin, Irlande (eu-west-1) / API US · Canada (MX)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Nécessaire</td>
                    </tr>
                    <tr style={{ background: "#f8fafb" }}>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Sécurité DNS / réseau &amp; WhatsApp Business</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Cloudflare Inc. &amp; 360dialog GmbH</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Réseau mondial (UE/US) · Allemagne (UE) / Meta</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Nécessaire / demande client</td>
                    </tr>
                    <tr>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Mesure d&apos;audience facultative</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Google Analytics 4 (Google LLC)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>UE / États-Unis</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Uniquement après consentement « Mesure d&apos;audience »</td>
                    </tr>
                    <tr style={{ background: "#f8fafb" }}>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Publicité et conversions commerciales (hors SAV et RH)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Google Ads, Meta Platforms, OpenAI (signaux navigateur &amp; serveur hachés SHA-256)</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>États-Unis / UE</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0" }}>Uniquement après consentement « Publicité et conversions »</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section id="cookies">
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Politique de cookies et gestion de vos choix
              </h2>
              <p style={{ margin: "0 0 10px" }}>
                Les cookies nécessaires assurent le fonctionnement du site, sa sécurité et la
                mémorisation de vos préférences. Aucun traceur facultatif n&apos;est déposé ni
                activé avant votre choix explicite. Vos choix (acceptation ou refus) sont conservés
                au maximum <strong>180 jours</strong> (dans la limite de six mois) et sans
                prolongation automatique. L&apos;attribution publicitaire est limitée à{" "}
                <strong>30 jours</strong>.
              </p>

              <div style={{ overflowX: "auto", marginBottom: 14 }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: 13.5,
                    lineHeight: 1.5,
                  }}
                >
                  <thead>
                    <tr style={{ background: "#deefeb", color: "#075951", textAlign: "left" }}>
                      <th style={{ padding: "9px 12px", borderBottom: "1px solid #ccd9dc", width: "28%" }}>
                        Catégorie
                      </th>
                      <th style={{ padding: "9px 12px", borderBottom: "1px solid #ccd9dc" }}>
                        Utilité et données concernées
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: "9px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 700 }}>
                        Nécessaires
                      </td>
                      <td style={{ padding: "9px 12px", borderBottom: "1px solid #e2e8f0" }}>
                        Faire fonctionner le site, le protéger et mémoriser vos choix. Identifiants
                        de session, préférences et informations techniques. Ces fonctions
                        indispensables restent actives.
                      </td>
                    </tr>
                    <tr style={{ background: "#f8fafb" }}>
                      <td style={{ padding: "9px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 700 }}>
                        Mesure d&apos;audience · facultatif
                      </td>
                      <td style={{ padding: "9px 12px", borderBottom: "1px solid #e2e8f0" }}>
                        Comprendre les pages consultées et les difficultés de navigation à partir
                        des visites et des interactions, sans établir de profil personnel.
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: "9px 12px", borderBottom: "1px solid #e2e8f0", fontWeight: 700 }}>
                        Publicité et conversions · facultatif
                      </td>
                      <td style={{ padding: "9px 12px", borderBottom: "1px solid #e2e8f0" }}>
                        Relier une publicité à une demande commerciale (hors SAV et recrutement)
                        grâce à des identifiants de clic, de navigateur et d&apos;événement, y
                        compris des coordonnées hachées SHA-256 transmises uniquement lorsque vous
                        avez donné votre accord.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p style={{ margin: "0 0 12px" }}>
                Vous pouvez refuser les usages facultatifs et modifier ou retirer votre décision à
                tout moment. Cela n&apos;empêche ni la demande de prestation ni la candidature.
              </p>

              <CookieSettingsButton />
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Vos droits</h2>
              <p style={{ margin: 0 }}>
                Pour accéder à vos données, les rectifier, vous opposer dans les conditions
                légales, retirer un accord ou demander l&apos;effacement de données traitées
                irrégulièrement, écrivez à{" "}
                <SafeEmailLink
                  email="contact@agencemenage.ma"
                  className="font-bold text-[#007e6d] underline"
                />{" "}
                ou par courrier au siège social ({OFFICIAL_SIEGE_ADDRESS}). Vous pouvez également
                saisir la CNDP sur{" "}
                <a
                  href="https://www.cndp.ma"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}
                >
                  www.cndp.ma
                </a>
                .
              </p>
              <p style={{ margin: "10px 0 0", fontSize: 13.5 }}>
                Voir également nos{" "}
                <Link href="/mentions-legales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  Mentions légales
                </Link>{" "}
                et nos{" "}
                <Link href="/conditions-generales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  Conditions générales de vente des particuliers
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
