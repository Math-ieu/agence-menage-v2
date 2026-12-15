import { Metadata } from "next";
import Link from "next/link";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeEmailLink from "@/components/SafeEmailLink";

export const metadata: Metadata = {
  title: "Mentions légales | Agence Ménage",
  description:
    "Mentions légales du site www.agencemenage.ma édité par Agence Ménage — Casablanca, Rabat et Marrakech.",
  alternates: {
    canonical: "/mentions-legales",
  },
};

export default function MentionsLegalesPage() {
  const isPreprod = process.env.NEXT_PUBLIC_SITE_ENV !== "production";

  return (
    <div className="rc3-page">
      <Header />
      <main id="main-content" style={{ flex: 1, padding: "40px 0 64px" }}>
        <div className="rc3-container" style={{ maxWidth: 860 }}>
          <span className="rc3-eyebrow">Informations réglementaires</span>
          <h1 style={{ fontSize: "clamp(28px,3.5vw,40px)", fontWeight: 850, margin: "8px 0 18px" }}>
            Mentions légales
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
              <strong>Version de préproduction (projet) :</strong> ces mentions légales sont
              présentées pour validation finale par la direction et son conseil juridique avant mise
              en production.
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
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Éditeur</h2>
              <p style={{ margin: 0 }}>
                <strong>Agence Ménage SARL</strong> au capital social de{" "}
                <strong>100 000 DH</strong> (Groupe Agence PREMIUM Services) — Siège social :{" "}
                36, boulevard d’Anfa, Résidence Anafee A, n°78, 7e étage, Casablanca, Maroc.
              </p>
              <p style={{ margin: "8px 0 0" }}>
                <strong>Directeur de la publication :</strong> Mehdi HARIT.
              </p>
              <p style={{ margin: "8px 0 0" }}>
                <strong>RC :</strong> 704771 (Casablanca) · <strong>Patente :</strong> 35409085 ·{" "}
                <strong>IF :</strong> 71002832 · <strong>ICE :</strong> 003854034000063.
              </p>
              <p style={{ margin: "8px 0 0" }}>
                Bureaux et zones opérationnelles : Casablanca (36, boulevard d’Anfa, Résidence
                Anafee A, n°78, 7e étage, Casablanca), Rabat (Avenue Hassan II, Centre commercial
                REDA, porte G, appt. 49) et Marrakech (zone d’intervention opérationnelle).
              </p>
              <p style={{ margin: "8px 0 0" }}>
                Contact :{" "}
                <SafeEmailLink
                  email="contact@agencemenage.ma"
                  className="font-bold text-[#007e6d] underline"
                />{" "}
                · 06 64 22 67 90 · 05 22 20 02 39.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Hébergement</h2>
              <p style={{ margin: 0 }}>
                Site web : <strong>Vercel Inc.</strong> (440 N Barranca Ave #4133, Covina, CA 91723,
                États-Unis).
                <br />
                API applicative et base de données : <strong>Railway Corp.</strong> (548 Market St,
                San Francisco, CA 94104, États-Unis).
                <br />
                Stockage fichiers chiffré (S3) : <strong>Tigris Data</strong> · Sécurité réseau et
                DNS : <strong>Cloudflare Inc.</strong>
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Contenus</h2>
              <p style={{ margin: 0 }}>
                Les textes, marques, logos et photographies ne peuvent être reproduits sans
                autorisation des titulaires des droits. Les références clients sont présentées pour
                identifier les relations professionnelles autorisées.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
                Services et demandes
              </h2>
              <p style={{ margin: 0 }}>
                Les services proposés, leurs périmètres et conditions sont décrits sur les pages
                dédiées et nos{" "}
                <Link href="/conditions-generales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                  Conditions générales
                </Link>
                . L’envoi d’une demande ne vaut pas confirmation d’un créneau. Les prix et
                disponibilités sont confirmés selon le service. Voir également notre{" "}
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
