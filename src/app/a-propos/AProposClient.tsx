"use client";

import React from "react";
import Link from "next/link";
import "@/styles/base.css";
import "@/styles/b2b.css";
import "@/styles/pages.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import B2bReferences from "@/components/B2bReferences";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { TEAM_MEMBERS } from "@/constants/team-members";
import { DEFAULT_KEY_FIGURES, DEFAULT_KEY_FIGURES_PERIOD } from "@/lib/site-config";

const STATS = [
  {
    value: "450",
    label: "Demandes de particuliers par mois",
    meta: "Donnée interne · nov. 2026",
  },
  {
    value: "25",
    label: "Conciergeries clientes",
    meta: "Donnée interne · nov. 2026",
  },
  {
    value: "75",
    label: "Logements Airbnb entretenus",
    meta: "Donnée interne · nov. 2026",
  },
  {
    value: "3",
    label: "Villes opérationnelles",
    meta: "Casablanca, Rabat, Marrakech",
  },
  {
    value: "Nationale",
    label: "Couverture Personnel dédié, Clé en main et fin de chantier entreprises",
    meta: "Sur étude du projet",
  },
  {
    value: "48 h",
    label: "Remplacement Personnel de ménage dédié",
    meta: "Selon conditions contractuelles",
  },
];

const TEAM_POLES = [
  {
    num: "01",
    title: "Équipe commerciale",
    desc: "Conseil, qualification et accompagnement.",
  },
  {
    num: "02",
    title: "Équipe recrutement",
    desc: "Recherche, sélection et mobilisation.",
  },
  {
    num: "03",
    title: "Équipe opérationnelle et qualité",
    desc: "Organisation, suivi et contrôle.",
  },
  {
    num: "04",
    title: "Équipes de nettoyage",
    desc: "Interventions auprès des particuliers et des entreprises.",
  },
];

const METHOD_STEPS = [
  {
    num: "01",
    title: "Écouter",
    desc: "Comprendre vos besoins et votre environnement.",
  },
  {
    num: "02",
    title: "Sélectionner",
    desc: "Mobiliser les profils et moyens adaptés.",
  },
  {
    num: "03",
    title: "Organiser",
    desc: "Préparer le planning et les conditions de prestation.",
  },
  {
    num: "04",
    title: "Suivre",
    desc: "Assurer le suivi et traiter les demandes d’ajustement.",
  },
];

const VALUES = [
  {
    num: "01",
    title: "Confiance",
    desc: "Une sélection attentive des personnes.",
  },
  {
    num: "02",
    title: "Professionnalisme",
    desc: "Des prestations organisées et adaptées.",
  },
  {
    num: "03",
    title: "Transparence",
    desc: "Des conditions clairement communiquées.",
  },
  {
    num: "04",
    title: "Réactivité",
    desc: "Une équipe à l’écoute des besoins.",
  },
  {
    num: "05",
    title: "Responsabilité",
    desc: "Le respect des engagements convenus.",
  },
  {
    num: "06",
    title: "Amélioration continue",
    desc: "Une organisation qui évolue avec nos clients.",
  },
];

export default function AProposClient() {
  const { config } = useSiteConfig();
  const phoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const keyFigures =
    Array.isArray(config.key_figures) && config.key_figures.length > 0
      ? config.key_figures
      : DEFAULT_KEY_FIGURES;
  const keyFiguresPeriod = (config.key_figures_period || DEFAULT_KEY_FIGURES_PERIOD).trim();

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        <section className="hero about-hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">CASABLANCA · RABAT · MARRAKECH</span>
              <h1>Le service commence par les bonnes personnes.</h1>
              <p className="lead">
                Agence Ménage associe expertise du recrutement, organisation du nettoyage et suivi
                humain pour les particuliers et les entreprises.
              </p>

              <div className="selling">
                <span>Une équipe réelle</span>
                <span>Des solutions adaptées</span>
                <span>Un suivi humain</span>
              </div>

              <div className="about-actions">
                <a className="btn" href="#services">
                  Découvrir nos services →
                </a>
                <Link className="btn secondary" href="/contact">
                  Nous contacter
                </Link>
              </div>
            </div>

            <figure className="about-hero-photo">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/assets/embedded/30c8d403a78447488dd6-480w.avif 480w, /assets/embedded/30c8d403a78447488dd6-800w.avif 800w"
                  sizes="(max-width: 760px) 100vw, 640px"
                />
                <source
                  type="image/webp"
                  srcSet="/assets/embedded/30c8d403a78447488dd6-480w.webp 480w, /assets/embedded/30c8d403a78447488dd6-800w.webp 800w"
                  sizes="(max-width: 760px) 100vw, 640px"
                />
                <img
                  src="/assets/embedded/30c8d403a78447488dd6-800w.webp"
                  alt="Intervenante Agence Ménage en situation de travail"
                  width={640}
                  height={350}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <figcaption>Une photographie authentique de notre activité.</figcaption>
            </figure>
          </div>
        </section>

        <section className="sections white" id="histoire">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre histoire</span>
              <h2>Une expertise humaine au service de la propreté</h2>
            </div>

            <div className="about-story">
              <div>
                <p>
                  Agence Ménage est née d’une conviction simple : la qualité d’une prestation de
                  nettoyage repose avant tout sur la qualité des personnes qui la réalisent.
                </p>
                <p>
                  Forte de l’expérience développée avec Agence Premium dans le recrutement et la
                  sélection du personnel auprès d’une clientèle marocaine et internationale
                  exigeante, Agence Ménage apporte une nouvelle approche du nettoyage professionnel.
                </p>
                <p>
                  Nous associons expertise humaine, organisation opérationnelle et suivi qualité pour
                  proposer des solutions adaptées aux particuliers comme aux entreprises.
                </p>
                <p>
                  Du ménage à domicile à l’externalisation complète de la propreté de grands
                  établissements, notre ambition reste la même : offrir un service fiable,
                  professionnel et adapté aux besoins de chaque client.
                </p>
              </div>

              <aside className="premium" aria-label="Présentation Agence Premium">
                <div className="premium-brand">Agence Premium</div>
                <h3>Une expertise complémentaire</h3>
                <p>
                  Recrutement et sélection de personnel de maison au Maroc. Une expérience qui
                  nourrit notre approche humaine du nettoyage professionnel.
                </p>
                <a
                  className="btn secondary"
                  href="https://www.agencepremium.ma/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Découvrir Agence Premium ↗
                </a>
              </aside>
            </div>
          </div>
        </section>

        <section className="sections soft" id="chiffres">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Chiffres clés · {keyFiguresPeriod}</span>
              <h2>Une activité qui se développe</h2>
              <p>
                Repères d’activité Agence Ménage — {keyFiguresPeriod}.
              </p>
            </div>
            <div className="about-stats">
              {keyFigures.map((stat) => (
                <article key={stat.key || stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                  <small>{keyFiguresPeriod}</small>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sections white" id="equipe">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre équipe</span>
              <h2>Des personnes derrière chaque prestation</h2>
              <p>Des métiers complémentaires, une même exigence de service.</p>
            </div>

            <div className="about-team-grid">
              {TEAM_MEMBERS.map((member) => (
                <article key={member.slug} className="about-team-card">
                  <picture className="about-team-media">
                    <source srcSet={`/assets/equipe/${member.slug}.avif`} type="image/avif" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/assets/equipe/${member.slug}.webp`}
                      alt={`${member.name} — ${member.role}, Agence Ménage`}
                      width={640}
                      height={640}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                  <div className="about-team-body">
                    <h3>{member.name}</h3>
                    <p className="about-team-role">{member.role}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="about-grid four about-poles-grid">
              {TEAM_POLES.map((pole) => (
                <article key={pole.num} className="about-card">
                  <span className="about-num">{pole.num}</span>
                  <h3>{pole.title}</h3>
                  <p>{pole.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sections soft" id="methode">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre méthode</span>
              <h2>Une organisation à chaque étape</h2>
            </div>
            <div className="about-grid four">
              {METHOD_STEPS.map((step) => (
                <article key={step.num} className="about-card">
                  <span className="about-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sections white" id="valeurs">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos engagements</span>
              <h2>Ce qui guide notre travail</h2>
            </div>
            <div className="about-grid">
              {VALUES.map((value) => (
                <article key={value.num} className="about-card">
                  <span className="about-num">{value.num}</span>
                  <h3>{value.title}</h3>
                  <p>{value.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <B2bReferences />

        <section className="sections soft" id="zones">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre présence</span>
              <h2>Trois villes opérationnelles, des solutions nationales</h2>
            </div>
            <div className="about-grid">
              <article className="about-card">
                <span className="about-num">01</span>
                <h3>Casablanca</h3>
                <p>Services selon les quartiers couverts.</p>
              </article>
              <article className="about-card">
                <span className="about-num">02</span>
                <h3>Rabat</h3>
                <p>Services selon les quartiers couverts.</p>
              </article>
              <article className="about-card">
                <span className="about-num">03</span>
                <h3>Marrakech</h3>
                <p>Zone d’intervention opérationnelle (services selon les quartiers couverts).</p>
              </article>
            </div>

            <div className="about-national">
              <h3>Entreprises : projets nationaux sur étude</h3>
              <p>
                Personnel de ménage dédié, Nettoyage clé en main et Fin de chantier entreprises, sur étude de votre projet.
                Les autres services suivent leur couverture locale.
              </p>
              <Link href="/services/entreprise/gestion-rh">Personnel de ménage dédié →</Link> ·{" "}
              <Link href="/services/entreprise/gestion-360">Nettoyage clé en main →</Link> ·{" "}
              <Link href="/services/entreprise/menage-fin-chantier">
                Fin de chantier entreprises
              </Link>
            </div>
          </div>
        </section>

        <section className="sections white" id="services">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos solutions</span>
              <h2>Pour votre maison ou votre entreprise</h2>
            </div>
            <div className="about-grid two">
              <article className="about-card">
                <h3>Particuliers</h3>
                <p>Du ménage courant à la remise en état sur devis.</p>
                <div className="about-links">
                  <Link href="/services/particulier/menage-standard">Ménage standard →</Link>
                  <Link href="/services/particulier/grand-menage">Grand ménage →</Link>
                  <Link href="/services/particulier/menage-fin-chantier">Fin de chantier →</Link>
                  <Link href="/services/menage-airbnb">Ménage Airbnb →</Link>
                  <Link href="/services/particulier/menage-post-sinistre">Post-sinistre →</Link>
                </div>
              </article>
              <article className="about-card">
                <h3>Entreprises</h3>
                <p>De l’entretien ponctuel à l’externalisation intégrale.</p>
                <div className="about-links">
                  <Link href="/services/entreprise/menage-bureaux">Ménage de bureaux →</Link>
                  <Link href="/services/entreprise/gestion-rh">Personnel de ménage dédié →</Link>
                  <Link href="/services/entreprise/gestion-360">Nettoyage clé en main →</Link>
                  <Link href="/services/menage-airbnb">Conciergeries →</Link>
                  <Link href="/services/entreprise/menage-post-sinistre">
                    Post-sinistre entreprises →
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="sections soft" id="recrutement">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Carrières</span>
              <h2>Rejoignez nos équipes</h2>
            </div>
            <div className="about-national" style={{ marginTop: 0 }}>
              <p>
                Vous souhaitez travailler dans le domaine de la propreté ? Notre espace recrutement
                est dédié aux candidatures.
              </p>
              <Link className="btn secondary" href="/espace-employe">
                Accéder au recrutement →
              </Link>
            </div>
          </div>
        </section>

        <section className="seoCta">
          <div className="container">
            <h2>Parlons de vos besoins.</h2>
            <div className="rhActions" style={{ marginTop: 0 }}>
              <Link className="btn" href="/contact">
                Nous contacter →
              </Link>
              <a className="btn secondary" href={phoneHref}>
                Appeler
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
