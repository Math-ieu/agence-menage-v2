"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import "@/styles/base.css";
import "@/styles/b2b.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FormPrivacyNotice from "@/components/FormPrivacyNotice";
import B2bReferences from "@/components/B2bReferences";
import { PhonePrefixSelect, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import { FieldErrorText } from "@/components/FieldErrorText";
import {
  buildErrorSummary,
  clearFieldErrorKey,
  focusFirstInvalidField,
  type FieldErrors,
} from "@/lib/form-a11y";
import { createContactLead } from "@/lib/api";
import { isValidPhone, normalizePhone } from "@/lib/phone-validation";

const SECTORS = [
  {
    name: "Santé",
    desc: "Cliniques, hôpitaux, laboratoires, cabinets médicaux",
    icon: <path d="M3 12h18M12 3v18M8 3h8v5h5v8h-5v5H8v-5H3V8h5z" />,
  },
  {
    name: "Hôtellerie",
    desc: "Hôtels, resorts, riads, résidences touristiques",
    icon: <path d="M3 19V5m18 14V9H3m0 7h18M7 9V6h5v3" />,
  },
  {
    name: "Entreprises",
    desc: "PME, sièges sociaux, centres d’appels, professions libérales",
    icon: <path d="M3 21h18M5 21V4h14v17M9 8h1m4 0h1M9 12h1m4 0h1M9 16h1m4 0h1" />,
  },
  {
    name: "Logistique",
    desc: "Entrepôts, hangars, plateformes et centres de distribution",
    icon: <path d="M3 21V8l9-5 9 5v13M7 21V11h10v10M7 15h10" />,
  },
  {
    name: "Industrie",
    desc: "Usines, sites de production, locaux sociaux",
    icon: <path d="M3 21V9l6 4V9l6 4V4h4l2 17z" />,
  },
  {
    name: "Banques et assurances",
    desc: "Agences bancaires, sièges et assurances",
    icon: <path d="M3 9h18L12 3 3 9zm2 3v6m5-6v6m4-6v6m5-6v6M3 21h18" />,
  },
  {
    name: "Automobile",
    desc: "Concessions, showrooms, ateliers et accueil",
    icon: <path d="M4 17h16V9l-3-5H7L4 9zM4 9h16M7 17v3m10-3v3" />,
  },
  {
    name: "Transport",
    desc: "Aéroports, salons VIP, gares et espaces voyageurs",
    icon: <path d="M2 12l20-8-7 16-4-6-9-2z" />,
  },
  {
    name: "Éducation",
    desc: "Écoles, universités, centres de formation",
    icon: <path d="M2 9l10-5 10 5-10 5zM6 11v6l6 3 6-3v-6" />,
  },
  {
    name: "Commerce",
    desc: "Magasins, supermarchés, centres commerciaux",
    icon: <path d="M4 8h16l1 13H3L4 8zm4 0V6a4 4 0 0 1 8 0v2" />,
  },
  {
    name: "Restauration",
    desc: "Restaurants, chaînes et espaces de consommation",
    icon: <path d="M5 3v8m3-8v8m-6-8v5a3 3 0 0 0 6 0M5 11v10M19 3v18m0-18c-4 3-4 8 0 10" />,
  },
  {
    name: "Immobilier",
    desc: "Immeubles, copropriétés, parkings et parties communes",
    icon: <path d="M3 21V7l9-4 9 4v14M9 21v-6h6v6" />,
  },
] as const;

const COMPARE_ROWS = [
  ["Recrutement", "Inclus", "Inclus"],
  ["Gestion administrative", "Incluse", "Incluse"],
  ["Paie et déclarations sociales", "Incluses", "Incluses"],
  ["Gestion des absences", "Incluse", "Incluse"],
  ["Remplacement du personnel*", "Inclus", "Inclus"],
  ["Organisation opérationnelle", "Client", "Agence"],
  ["Tenues professionnelles", "En option", "Incluses"],
  ["Produits de nettoyage", "Client", "Agence*"],
  ["Machines et matériel", "Client", "Agence*"],
  ["Supervision opérationnelle", "Client", "Agence"],
  ["Contrôle qualité", "Client", "Agence"],
  ["Reporting qualité hebdomadaire", "—", "Inclus"],
] as const;

export default function EntrepriseClient() {
  const [offer, setOffer] = useState("");
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("");
  const [cities, setCities] = useState("");
  const [name, setName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phone, setPhone] = useState("");
  const [contactMode, setContactMode] = useState<"telephone" | "whatsapp" | "email">("telephone");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  const scrollToDevis = () => {
    setSubmittedRef(null);
    setError("");
    const el = document.getElementById("devis");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectOffer = (selectedOffer: string) => {
    setOffer(selectedOffer);
    scrollToDevis();
  };

  const handleSelectSector = (selectedSector: string) => {
    setSector(selectedSector);
    scrollToDevis();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const errors: FieldErrors = {};
    if (!offer) errors.offer = "Veuillez choisir la solution recherchée.";
    if (!company.trim()) errors.company = "Veuillez renseigner le nom de votre entreprise.";
    if (!sector) errors.sector = "Veuillez sélectionner votre secteur d’activité.";
    if (!cities.trim()) errors.cities = "Veuillez préciser la ou les ville(s) d’intervention.";
    if (!name.trim()) errors.name = "Veuillez renseigner votre nom et prénom.";
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phone);
    if (!phone.trim() || !isValidPhone(fullPhone)) {
      errors.phone =
        "Vérifiez votre numéro de téléphone (format marocain ou international avec indicatif).";
    }
    if (contactMode === "email" && !email.trim()) {
      errors.email =
        "Veuillez indiquer votre e-mail professionnel pour être recontacté par e-mail.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, [
        "offer",
        "company",
        "sector",
        "cities",
        "name",
        "phone",
        "email",
      ]);
      return;
    }

    setSubmitting(true);
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `ent-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      // R-11 / A11 : secteur et mode de contact en champs dédiés CRM, notes libres réservées aux commentaires
      const res = await createContactLead({
        segment: "entreprise",
        channel: "contact_form",
        entity_name: company.trim(),
        contact_name: name.trim(),
        phone: normalizePhone(fullPhone),
        email: email.trim() || undefined,
        city: cities.trim(),
        service: offer,
        secteur_activite: sector,
        mode_contact_prefere: contactMode,
        notes: details.trim() || undefined,
        source_page: "/entreprise",
        idempotency_key: idempotencyKeyRef.current,
      });

      setSubmittedRef(res?.id ? `ENT-${res.id}` : "Confirmée");
      idempotencyKeyRef.current = null;
      const doneEl = document.getElementById("devis");
      if (doneEl) doneEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Votre demande n’a pas pu être enregistrée. Merci de réessayer ou de nous appeler."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        {/* 1. HERO ENTREPRISES */}
        <section className="entHero">
          <div className="container entHeroGrid">
            <div>
              <span className="tag">Entreprises · Déploiement national sur étude</span>
              <h1>Vos espaces sont notre responsabilité.</h1>
              <p className="lead">
                Externalisez la gestion de votre personnel de nettoyage ou confiez-nous
                intégralement la propreté de vos établissements.
              </p>
              <div className="selling">
                <span>Casablanca</span>
                <span>Rabat</span>
                <span>Marrakech</span>
                <span>Maroc sur étude</span>
              </div>
              <div className="entActions">
                <a className="btn" href="#devis">
                  Parlons de votre projet →
                </a>
                <a
                  className="btn secondary"
                  download="Presentation_B2B_Agence_Menage.pdf"
                  href="/assets/Presentation_B2B_Web.pdf"
                >
                  Télécharger la présentation PDF
                </a>
              </div>
            </div>
            <div className="entPhoto">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/assets/embedded/47003573bfa53fa5d416-480w.avif 480w, /assets/embedded/47003573bfa53fa5d416-800w.avif 800w"
                  sizes="(max-width: 760px) 100vw, 480px"
                />
                <source
                  type="image/webp"
                  srcSet="/assets/embedded/47003573bfa53fa5d416-480w.webp 480w, /assets/embedded/47003573bfa53fa5d416-800w.webp 800w"
                  sizes="(max-width: 760px) 100vw, 480px"
                />
                <img
                  alt="Équipe de nettoyage en tenue, illustration de notre activité professionnelle"
                  src="/assets/embedded/47003573bfa53fa5d416-800w.webp"
                  width={800}
                  height={1120}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
            </div>
          </div>
        </section>

        {/* 2. SOLUTIONS PRIORITAIRES */}
        <section className="sections white" id="prestations">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos solutions prioritaires</span>
              <h2>Deux solutions. Une même exigence.</h2>
              <p>Choisissez le niveau d’externalisation adapté à votre entreprise.</p>
            </div>
            <div className="entGrid">
              <article className="entCard">
                <span className="eyebrow">Externalisation</span>
                <h3>Personnel de ménage dédié</h3>
                <p>Vous pilotez les tâches. Nous gérons le personnel.</p>
                <ul>
                  <li>Recrutement et sélection</li>
                  <li>Paie et administration</li>
                  <li>Gestion des absences et remplacements selon contrat</li>
                </ul>
                <div className="entActions">
                  <Link className="btn secondary" href="/services/entreprise/gestion-rh">
                    Découvrir l’offre
                  </Link>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => handleSelectOffer("Personnel de ménage dédié")}
                  >
                    Demander un devis
                  </button>
                </div>
              </article>

              <article className="entCard">
                <span className="eyebrow">Externalisation</span>
                <h3>Nettoyage clé en main</h3>
                <p>Vous nous confiez l’ensemble de la propreté.</p>
                <ul>
                  <li>Personnel et organisation</li>
                  <li>Produits et matériel selon contrat</li>
                  <li>Supervision et reporting hebdomadaire</li>
                </ul>
                <div className="entActions">
                  <Link className="btn secondary" href="/services/entreprise/gestion-360">
                    Découvrir l’offre
                  </Link>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => handleSelectOffer("Nettoyage clé en main")}
                  >
                    Demander un devis
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 3. AUTRES PRESTATIONS PRO */}
        <section className="sections soft">
          <div className="container">
            <div className="heading">
              <h2>Nos autres prestations professionnelles</h2>
            </div>
            <div className="entGrid4">
              <article className="entCard">
                <h3>Ménage de bureaux</h3>
                <p>Entretien ponctuel ou régulier de vos espaces de travail.</p>
                <div className="entActions">
                  <Link href="/services/entreprise/menage-bureaux">Découvrir →</Link>
                  <button
                    className="btn secondary"
                    type="button"
                    onClick={() => handleSelectOffer("Ménage de bureaux")}
                  >
                    Demander un devis
                  </button>
                </div>
              </article>

              <article className="entCard">
                <h3>Fin de chantier</h3>
                <p>Remise en propreté après travaux, sur devis.</p>
                <div className="entActions">
                  <Link href="/services/entreprise/menage-fin-chantier">Découvrir →</Link>
                  <button
                    className="btn secondary"
                    type="button"
                    onClick={() => handleSelectOffer("Fin de chantier")}
                  >
                    Demander un devis
                  </button>
                </div>
              </article>

              <article className="entCard">
                <h3>Post-sinistre</h3>
                <p>Étude au cas par cas, après sécurisation.</p>
                <div className="entActions">
                  <Link href="/services/entreprise/menage-post-sinistre">Découvrir →</Link>
                  <button
                    className="btn secondary"
                    type="button"
                    onClick={() => handleSelectOffer("Post-sinistre")}
                  >
                    Demander un devis
                  </button>
                </div>
              </article>

              <article className="entCard">
                <h3>Airbnb / Conciergeries</h3>
                <p>Entretien des logements entre les rotations.</p>
                <div className="entActions">
                  <Link href="/services/menage-airbnb">Découvrir →</Link>
                  <button
                    className="btn secondary"
                    type="button"
                    onClick={() => handleSelectOffer("Airbnb / Conciergeries")}
                  >
                    Demander un devis
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 4. RÉFÉRENCES CLIENTS */}
        <B2bReferences />

        {/* 5. 12 SECTEURS D'INTERVENTION */}
        <section className="sections soft" id="secteurs">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos secteurs d’intervention</span>
              <h2>À chaque activité, sa solution de nettoyage</h2>
              <p>
                Nous étudions les contraintes de votre secteur, les compétences et les équipements
                nécessaires.
              </p>
            </div>
            <div className="sectorGrid">
              {SECTORS.map((s) => (
                <article key={s.name} className="sectorCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg
                      fill="none"
                      height="27"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      width="27"
                    >
                      {s.icon}
                    </svg>
                  </span>
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
                  <button
                    className="sector-select"
                    type="button"
                    onClick={() => handleSelectSector(s.name)}
                  >
                    Parler de mon projet →
                  </button>
                </article>
              ))}
            </div>
            <div className="sectorNote">
              <div>
                <h3>Des environnements spécifiques ?</h3>
                <p>
                  Les qualifications, protocoles et moyens requis pour les sites de santé,
                  industriels ou techniques sont étudiés avant tout engagement.
                </p>
              </div>
              <a className="btn secondary" href="#devis">
                Parler à un conseiller
              </a>
            </div>
          </div>
        </section>

        {/* 6. COMPARATIF RH / 360° */}
        <section className="sections white" id="comparatif">
          <div className="container">
            <div className="heading">
              <h2>Personnel de ménage dédié ou Nettoyage clé en main ?</h2>
            </div>
            <div className="rhTable">
              <table>
                <thead>
                  <tr>
                    <th>Prestations</th>
                    <th>Personnel de ménage dédié</th>
                    <th>Nettoyage clé en main</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map(([label, rh, g360]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>{rh}</td>
                      <td>{g360}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="micro rhMicro">
              * Remplacements selon les conditions contractuelles ; produits et équipements selon
              périmètre convenu.
            </p>
          </div>
        </section>

        {/* 7. NOTRE ADN */}
        <section className="sections soft">
          <div className="container">
            <div className="entDark">
              <span className="eyebrow" style={{ color: "#bce2d7" }}>
                Notre ADN
              </span>
              <h2>Le service commence par les bonnes personnes.</h2>
              <p>
                Agence Ménage s’appuie sur l’expérience développée avec Agence Premium dans la
                sélection et le recrutement du personnel auprès d’une clientèle marocaine et
                internationale exigeante.
              </p>
              <a href="https://www.agencepremium.ma/" rel="noopener noreferrer" target="_blank">
                Découvrir Agence Premium →
              </a>
            </div>
          </div>
        </section>

        {/* 8. NOS ENGAGEMENTS */}
        <section className="sections white">
          <div className="container">
            <div className="heading">
              <h2>Nos engagements</h2>
            </div>
            <div className="entGrid4">
              <article className="entCard">
                <h3>Personnel sélectionné</h3>
                <p>Profils recrutés selon vos besoins.</p>
              </article>
              <article className="entCard">
                <h3>Interlocuteur dédié</h3>
                <p>Un contact pour le suivi du contrat.</p>
              </article>
              <article className="entCard">
                <h3>Supervision adaptée</h3>
                <p>Contrôles, check-lists et reporting selon la formule Nettoyage clé en main.</p>
              </article>
              <article className="entCard">
                <h3>Continuité organisée</h3>
                <p>Remplacement sous 48 h selon les dispositions contractuelles.</p>
              </article>
            </div>
          </div>
        </section>

        {/* 9. MULTISITES MAROC */}
        <section className="sections soft">
          <div className="container">
            <div className="entGrid">
              <article className="entCard">
                <span className="eyebrow">Multisites · Maroc</span>
                <h2>Un partenaire unique pour tous vos établissements.</h2>
                <p>
                  De votre siège à votre réseau national, nous étudions un dispositif adapté à
                  chaque site.
                </p>
                <a href="#devis">Étudier mon projet multisite →</a>
              </article>
              <article className="entCard">
                <h3>Une organisation à votre mesure</h3>
                <ul>
                  <li>Centralisation des échanges et de la gestion administrative</li>
                  <li>Coordination locale des équipes</li>
                  <li>Reporting consolidé selon le contrat</li>
                  <li>Déploiement selon les capacités et le calendrier convenu</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* 10. MÉTHODE 5 ÉTAPES */}
        <section className="sections white">
          <div className="container">
            <div className="heading">
              <h2>Notre méthode d’accompagnement</h2>
            </div>
            <div className="entSteps">
              <article className="entStep">
                <strong>01</strong>
                <h3>Analyse</h3>
                <p>Comprendre votre organisation et vos contraintes.</p>
              </article>
              <article className="entStep">
                <strong>02</strong>
                <h3>Évaluation</h3>
                <p>Visite si nécessaire, effectifs et équipements.</p>
              </article>
              <article className="entStep">
                <strong>03</strong>
                <h3>Proposition</h3>
                <p>Offre technique et financière personnalisée.</p>
              </article>
              <article className="entStep">
                <strong>04</strong>
                <h3>Mobilisation</h3>
                <p>Sélection, préparation et démarrage.</p>
              </article>
              <article className="entStep">
                <strong>05</strong>
                <h3>Suivi</h3>
                <p>Interlocuteur dédié et contrôles selon formule.</p>
              </article>
            </div>
          </div>
        </section>

        {/* 11. FORMULAIRE DEVIS ENTREPRISES */}
        <section className="sections soft" id="devis">
          <div className="container">
            <div className="heading">
              <h2>Parlons de votre projet</h2>
              <p>Demandez une proposition personnalisée. Aucun engagement à cette étape.</p>
            </div>
            <div className="entForm">
              {submittedRef ? (
                <div className="entDone" role="status">
                  <h3>Votre demande a bien été enregistrée</h3>
                  <p>
                    Notre équipe entreprises étudie votre besoin et vous recontacte selon le canal
                    choisi.
                  </p>
                  <button
                    className="btn secondary"
                    type="button"
                    style={{ marginTop: 14 }}
                    onClick={() => {
                      setSubmittedRef(null);
                      setOffer("");
                      setCompany("");
                      setSector("");
                      setCities("");
                      setName("");
                      setPhone("");
                      setEmail("");
                      setDetails("");
                    }}
                  >
                    Envoyer une autre demande
                  </button>
                </div>
              ) : (
                <form id="entForm" onSubmit={handleSubmit} noValidate>
                  <div className="entFields">
                    <label className="wide">
                      Solution recherchée *
                      <select
                        id="offer"
                        value={offer}
                        aria-invalid={fieldErrors.offer ? "true" : undefined}
                        aria-describedby={fieldErrors.offer ? "err-offer" : undefined}
                        onChange={(e) => {
                          setOffer(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "offer"));
                        }}
                        required
                      >
                        <option value="">Choisir une solution</option>
                        <option>Personnel de ménage dédié</option>
                        <option>Nettoyage clé en main</option>
                        <option>Ménage de bureaux</option>
                        <option>Fin de chantier</option>
                        <option>Post-sinistre</option>
                        <option>Airbnb / Conciergeries</option>
                        <option>J’ai besoin d’être conseillé</option>
                      </select>
                      <FieldErrorText id="err-offer" message={fieldErrors.offer} />
                    </label>

                    <label>
                      Entreprise *
                      <input
                        id="company"
                        maxLength={150}
                        placeholder="Raison sociale"
                        value={company}
                        aria-invalid={fieldErrors.company ? "true" : undefined}
                        aria-describedby={fieldErrors.company ? "err-company" : undefined}
                        onChange={(e) => {
                          setCompany(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "company"));
                        }}
                        required
                      />
                      <FieldErrorText id="err-company" message={fieldErrors.company} />
                    </label>

                    <label>
                      Secteur d’activité *
                      <select
                        id="sector"
                        value={sector}
                        aria-invalid={fieldErrors.sector ? "true" : undefined}
                        aria-describedby={fieldErrors.sector ? "err-sector" : undefined}
                        onChange={(e) => {
                          setSector(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "sector"));
                        }}
                        required
                      >
                        <option value="">Votre secteur</option>
                        {SECTORS.map((s) => (
                          <option key={s.name} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                        <option value="Autre">Autre</option>
                      </select>
                      <FieldErrorText id="err-sector" message={fieldErrors.sector} />
                    </label>

                    <label className="wide">
                      Ville(s) d’intervention *
                      <input
                        id="cities"
                        maxLength={200}
                        placeholder="Ex. Casablanca, Rabat, Tanger"
                        value={cities}
                        aria-invalid={fieldErrors.cities ? "true" : undefined}
                        aria-describedby={fieldErrors.cities ? "err-cities" : undefined}
                        onChange={(e) => {
                          setCities(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "cities"));
                        }}
                        required
                      />
                      <FieldErrorText id="err-cities" message={fieldErrors.cities} />
                    </label>

                    <label>
                      Nom et prénom *
                      <input
                        autoComplete="name"
                        id="name"
                        maxLength={100}
                        value={name}
                        aria-invalid={fieldErrors.name ? "true" : undefined}
                        aria-describedby={fieldErrors.name ? "err-name" : undefined}
                        onChange={(e) => {
                          setName(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "name"));
                        }}
                        required
                      />
                      <FieldErrorText id="err-name" message={fieldErrors.name} />
                    </label>

                    <div>
                      <label htmlFor="phone">Téléphone professionnel *</label>
                      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                        <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                        <input
                          autoComplete="tel"
                          id="phone"
                          maxLength={25}
                          placeholder="06 XX XX XX XX"
                          type="tel"
                          value={phone}
                          aria-invalid={fieldErrors.phone ? "true" : undefined}
                          aria-describedby={fieldErrors.phone ? "err-phone" : undefined}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "phone"));
                            if (error) setError("");
                          }}
                          required
                        />
                      </div>
                      <FieldErrorText id="err-phone" message={fieldErrors.phone} />
                    </div>

                    <label>
                      Mode de contact préféré
                      <select
                        id="contactMode"
                        value={contactMode}
                        onChange={(e) => {
                          setContactMode(e.target.value as "telephone" | "whatsapp" | "email");
                          setFieldErrors((p) => clearFieldErrorKey(p, "email"));
                        }}
                      >
                        <option value="telephone">Appel téléphonique</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="email">E-mail</option>
                      </select>
                    </label>

                    <label>
                      E-mail professionnel {contactMode === "email" ? "*" : "(facultatif)"}
                      <input
                        autoComplete="email"
                        id="email"
                        type="email"
                        placeholder="prenom@entreprise.ma"
                        value={email}
                        aria-invalid={fieldErrors.email ? "true" : undefined}
                        aria-describedby={fieldErrors.email ? "err-email" : undefined}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "email"));
                        }}
                        required={contactMode === "email"}
                      />
                      <FieldErrorText id="err-email" message={fieldErrors.email} />
                    </label>

                    <label className="wide">
                      Précisions sur votre besoin (facultatif)
                      <textarea
                        id="details"
                        maxLength={2000}
                        placeholder="Effectif, superficie, nombre de sites, horaires…"
                        rows={4}
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                      />
                    </label>
                  </div>

                  <p className="micro">
                    * Champs obligatoires. Vos coordonnées sont utilisées pour traiter votre
                    demande.
                  </p>
                  {error && (
                    <p className="entError" role="alert">
                      {error}
                    </p>
                  )}
                  <FormPrivacyNotice variant="devis" className="mb-3" />
                  <button className="btn" type="submit" disabled={submitting}>
                    {submitting ? "Envoi en cours…" : "Demander une proposition"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* 12. FAQ ENTREPRISES */}
        <section className="sections white" id="faq">
          <div className="container entFaq">
            <div className="heading">
              <h2>Vos questions sur nos solutions entreprises</h2>
            </div>
            <details>
              <summary>Intervenez-vous partout au Maroc ?</summary>
              <p>
                Pour les contrats Personnel de ménage dédié et Nettoyage clé en main ainsi que le nettoyage de fin de chantier
                professionnel, nous étudions les projets à l’échelle nationale. Les autres services
                dépendent de la ville et des capacités disponibles.
              </p>
            </details>
            <details>
              <summary>Quelle différence entre Personnel de ménage dédié et Nettoyage clé en main ?</summary>
              <p>
                En Personnel de ménage dédié, vous pilotez le travail quotidien ; en Nettoyage clé en main, nous prenons également en charge
                l’organisation et la qualité selon contrat.
              </p>
            </details>
            <details>
              <summary>Combien coûte une prestation ?</summary>
              <p>
                Les contrats Personnel de ménage dédié, Nettoyage clé en main, fin de chantier et post-sinistre sont établis sur devis. Le
                ménage de bureaux dispose de ses propres tarifs HT.
              </p>
            </details>
            <details>
              <summary>La visite technique est-elle obligatoire ?</summary>
              <p>
                Elle dépend du projet et de sa complexité. Notre équipe vous indique les étapes
                nécessaires.
              </p>
            </details>
            <details>
              <summary>Pouvez-vous gérer plusieurs sites ?</summary>
              <p>Oui, sur étude du périmètre, des ressources et du calendrier.</p>
            </details>
          </div>
        </section>

        {/* 13. CTA FINAL */}
        <section className="seoCta">
          <div className="container">
            <h2>Construisons votre solution de propreté.</h2>
            <a className="btn" href="#devis">
              Demander un devis →
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
