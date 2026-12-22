"use client";

import React, { useState } from "react";
import Link from "next/link";

export type PrivacyNoticeVariant =
  | "contact"
  | "devis"
  | "reservation"
  | "abonnement"
  | "sav"
  | "whatsapp";

const VARIANT_LEAD_LINES: Record<PrivacyNoticeVariant, string> = {
  contact: "Agence Ménage utilise vos coordonnées pour répondre à votre message.",
  devis: "Agence Ménage utilise vos informations pour préparer votre devis et vous recontacter.",
  reservation:
    "Agence Ménage utilise vos informations pour organiser votre intervention. Votre demande reste à confirmer.",
  abonnement:
    "Agence Ménage utilise vos informations pour préparer votre abonnement et vous rappeler.",
  sav: "Agence Ménage utilise votre message et votre référence pour suivre votre réclamation.",
  whatsapp:
    "Agence Ménage utilise vos messages WhatsApp pour traiter votre demande. Évitez d’envoyer des documents sensibles.",
};

interface FormPrivacyNoticeProps {
  variant: PrivacyNoticeVariant;
  className?: string;
}

/**
 * Notice courte obligatoire avant collecte (CNDP-03 / CNDP-04 — 02_Textes_site_FR_AR.html p. 10) :
 * - Visible avant l'envoi (desktop et mobile), sans case de consentement publicitaire forcée.
 * - Volet dépliable « En savoir plus » + lien direct vers /confidentialite et canal unique contact@agencemenage.ma.
 */
export default function FormPrivacyNotice({ variant, className = "" }: FormPrivacyNoticeProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={className}
      style={{
        background: "#f4faf7",
        border: "1px solid #cce3da",
        borderRadius: 12,
        padding: "11px 14px",
        fontSize: 12.5,
        lineHeight: 1.55,
        color: "#1e3a34",
      }}
    >
      <p style={{ margin: 0 }}>
        {VARIANT_LEAD_LINES[variant]}{" "}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          style={{
            background: "transparent",
            border: 0,
            padding: 0,
            color: "#006b69",
            fontWeight: 700,
            textDecoration: "underline",
            cursor: "pointer",
            fontSize: "inherit",
          }}
        >
          {expanded ? "Masquer les détails" : "En savoir plus"}
        </button>
      </p>

      <p style={{ margin: "6px 0 0", color: "#33534c" }}>
        <strong>AGENCE MENAGE SARL AU</strong> · Les champs marqués d&apos;un astérisque (*) sont
        nécessaires au traitement de votre demande ; les autres sont facultatifs. Aucun accord
        publicitaire n&apos;est requis pour envoyer votre demande. Accès, rectification et
        opposition auprès de{" "}
        <a
          href="mailto:contact@agencemenage.ma"
          style={{ color: "#006b69", fontWeight: 700, textDecoration: "underline" }}
        >
          contact@agencemenage.ma
        </a>
        .
      </p>

      {expanded && (
        <div
          style={{
            marginTop: 8,
            paddingTop: 8,
            borderTop: "1px solid #cce3da",
            color: "#33534c",
            display: "grid",
            gap: 6,
          }}
        >
          <p style={{ margin: 0 }}>
            Les équipes concernées et nos prestataires techniques habilités reçoivent uniquement les
            informations utiles au traitement de votre demande (hébergement site Paris, France ·
            API et base de données Amsterdam, Pays-Bas · stockage fichiers San Jose, États-Unis ·
            e-mails transactionnels Dublin, Irlande). Pour une intervention, seules les consignes
            nécessaires sont transmises à l&apos;équipe affectée.
          </p>
          <p style={{ margin: 0 }}>
            Demandes sans suite conservées jusqu&apos;à 3 ans après le dernier échange utile ;
            photos qualité, devis et SAV supprimées sous 90 jours maximum. Sur un réseau ouvert,
            des tiers non autorisés peuvent intercepter des données : n&apos;envoyez aucun document
            sensible (CIN, coordonnées bancaires, données de santé) par ce formulaire.{" "}
            <Link
              href="/confidentialite"
              style={{ color: "#006b69", fontWeight: 700, textDecoration: "underline" }}
            >
              Lire la politique de confidentialité complète
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
