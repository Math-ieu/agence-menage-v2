"use client";

import React from "react";

const B2B_REFERENCES = [
  {
    name: "Auto Nejma",
    sector: "Distribution automobile",
    logo: "/assets/logos-clients/auto-nejma.png",
  },
  {
    name: "Swissport Maroc",
    sector: "Services aéroportuaires",
    logo: "/assets/logos-clients/swissport.png",
  },
  {
    name: "Glovo Maroc",
    sector: "Livraison et services numériques",
    logo: "/assets/logos-clients/glovo.png",
  },
  {
    name: "Domaine Rosaroum",
    sector: "Hôtellerie et tourisme",
    logo: "/assets/logos-clients/domaine-rosaroum.png",
  },
  {
    name: "SUPEQUIP",
    sector: "Équipement hôtelier et restauration",
    logo: "/assets/logos-clients/supequip.png",
  },
  {
    name: "ASFOEX Logistics",
    sector: "Transport et logistique",
    logo: "/assets/logos-clients/asfoex.png",
  },
] as const;

export default function B2bReferences() {
  return (
    <section className="sections white" id="references-b2b">
      <div className="container">
        <h2 style={{ fontSize: "clamp(22px, 2.6vw, 30px)", fontWeight: 800, margin: "0 0 8px" }}>
          Ils nous font confiance
        </h2>
        <p>Des entreprises de secteurs différents nous confient leurs besoins de propreté.</p>
        <div className="v51-refs" aria-label="Références professionnelles Agence Ménage">
          {B2B_REFERENCES.map((ref) => (
            <article key={ref.name} className="v51-ref">
              <img
                src={ref.logo}
                alt=""
                width={160}
                height={64}
                loading="lazy"
                decoding="async"
              />
              <strong>{ref.name}</strong>
              <small>{ref.sector}</small>
            </article>
          ))}
        </div>
        <p className="v51-ref-note">
          Références clients Agence Ménage, toutes offres confondues.
        </p>
      </div>
    </section>
  );
}
