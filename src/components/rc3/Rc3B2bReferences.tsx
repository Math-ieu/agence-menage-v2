"use client";

import React from "react";

const B2B_REFERENCES = [
  {
    name: "Auto Nejma",
    sector: "Distribution automobile",
    logo: "/assets/rc3/embedded/ac1f5e822fc1ac08d63f.png",
  },
  {
    name: "Swissport Maroc",
    sector: "Services aéroportuaires",
    logo: "/assets/rc3/embedded/969b491369d2fbfa1da9.png",
  },
  {
    name: "Glovo Maroc",
    sector: "Livraison et services numériques",
    logo: "/assets/rc3/embedded/1930d2c7c67e69fe8eb6.png",
  },
  {
    name: "Domaine Rosaroum",
    sector: "Hôtellerie et tourisme",
    logo: "/assets/rc3/embedded/92429cd0044a60c79239.png",
  },
  {
    name: "SUPEQUIP",
    sector: "Équipement hôtelier et restauration",
    logo: "/assets/rc3/embedded/4f6c6083cec720805bd6.png",
  },
  {
    name: "ASFOEX Logistics",
    sector: "Transport et logistique",
    logo: "/assets/rc3/embedded/4bf3be78f6c2f8574867.png",
  },
] as const;

export default function Rc3B2bReferences() {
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
                alt={ref.name}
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
