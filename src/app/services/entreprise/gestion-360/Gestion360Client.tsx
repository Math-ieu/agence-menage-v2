"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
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
import { createDemande } from "@/lib/api";
import { getTodayCasablancaISO } from "@/lib/v6-pricing";
import { isValidPhone, normalizePhone } from "@/lib/phone-validation";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { trackBookingStart, trackPhoneClick } from "@/lib/analytics";

const SECTORS_360 = [
  { name: "Santé", desc: "Cliniques, hôpitaux, laboratoires, cabinets médicaux", icon: <path d="M3 12h18M12 3v18M8 3h8v5h5v8h-5v5H8v-5H3V8h5z" /> },
  { name: "Hôtellerie", desc: "Hôtels, resorts, riads, résidences touristiques", icon: <path d="M3 19V5m18 14V9H3m0 7h18M7 9V6h5v3" /> },
  { name: "Entreprises", desc: "PME, sièges sociaux, centres d’appels, professions libérales", icon: <path d="M3 21h18M5 21V4h14v17M9 8h1m4 0h1M9 12h1m4 0h1M9 16h1m4 0h1" /> },
  { name: "Logistique", desc: "Entrepôts, hangars, plateformes et centres de distribution", icon: <path d="M3 21V8l9-5 9 5v13M7 21V11h10v10M7 15h10" /> },
  { name: "Industrie", desc: "Usines, sites de production, locaux sociaux", icon: <path d="M3 21V9l6 4V9l6 4V4h4l2 17z" /> },
  { name: "Banques et assurances", desc: "Agences bancaires, sièges et assurances", icon: <path d="M3 9h18L12 3 3 9zm2 3v6m5-6v6m4-6v6m5-6v6M3 21h18" /> },
  { name: "Automobile", desc: "Concessions, showrooms, ateliers et accueil", icon: <path d="M4 17h16V9l-3-5H7L4 9zM4 9h16M7 17v3m10-3v3" /> },
  { name: "Transport", desc: "Aéroports, salons VIP, gares et espaces voyageurs", icon: <path d="M2 12l20-8-7 16-4-6-9-2z" /> },
  { name: "Éducation", desc: "Écoles, universités, centres de formation", icon: <path d="M2 9l10-5 10 5-10 5zM6 11v6l6 3 6-3v-6" /> },
  { name: "Commerce", desc: "Magasins, supermarchés, centres commerciaux", icon: <path d="M4 8h16l1 13H3L4 8zm4 0V6a4 4 0 0 1 8 0v2" /> },
  { name: "Restauration", desc: "Restaurants, chaînes et espaces de consommation", icon: <path d="M5 3v8m3-8v8m-6-8v5a3 3 0 0 0 6 0M5 11v10M19 3v18m0-18c-4 3-4 8 0 10" /> },
  { name: "Immobilier", desc: "Immeubles, copropriétés, parkings et parties communes", icon: <path d="M3 21V7l9-4 9 4v14M9 21v-6h6v6" /> },
] as const;

const PILLARS_360 = [
  { title: "Personnel dédié", desc: "Recrutement, sélection et mobilisation des équipes adaptées." },
  { title: "Gestion RH complète", desc: "Contrats, salaires, déclarations sociales, absences et remplacements." },
  { title: "Organisation opérationnelle", desc: "Plan de nettoyage, tâches, fréquences, horaires et plannings." },
  { title: "Produits et consommables", desc: "Sélection, approvisionnement et gestion des stocks selon le contrat." },
  { title: "Machines et équipements", desc: "Matériel professionnel adapté aux surfaces et besoins techniques." },
  { title: "Encadrement des équipes", desc: "Supervision fixe ou tournante selon les besoins et le contrat." },
  { title: "Contrôle qualité", desc: "Check-lists, inspections, actions correctives et suivi des réclamations." },
  { title: "Reporting et pilotage", desc: "Compte rendu hebdomadaire, indicateurs convenus et amélioration continue." },
] as const;

const PROFILES_360 = [
  "Agents de nettoyage",
  "Agents polyvalents",
  "Vitriers",
  "Machinistes",
  "Chefs d’équipe",
  "Superviseurs",
  "Personnel housekeeping",
  "Gouvernantes",
  "Personnel spécialisé",
] as const;

const COMPARE_ROWS = [
  ["Personnel dédié et gestion RH", "Inclus", "Inclus"],
  ["Paie et déclarations sociales", "Inclus", "Inclus"],
  ["Remplacements", "Inclus", "Inclus"],
  ["Tenues professionnelles", "En option", "Incluses"],
  ["Produits et consommables", "Client", "Inclus*"],
  ["Machines et matériel", "Client", "Inclus*"],
  ["Management opérationnel", "Client", "Inclus"],
  ["Supervision et contrôle qualité", "Client", "Inclus"],
  ["Reporting opérationnel", "Client", "Hebdomadaire"],
  ["Pilotage global de la propreté", "Client", "Inclus"],
] as const;

export default function Gestion360Client() {
  const { config } = useSiteConfig();
  const phoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const todayISO = useMemo(() => getTodayCasablancaISO(), []);

  const [step, setStep] = useState<1 | 2>(1);
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("");
  const [cities, setCities] = useState("");
  const [agents, setAgents] = useState("");
  const [sites, setSites] = useState("");
  const [surface, setSurface] = useState("");
  const [siteType, setSiteType] = useState("");
  const [hours, setHours] = useState("");
  const [startDate, setStartDate] = useState("");

  const [contact, setContact] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackBookingStart("gestion_360", "entreprise");
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById("devis");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNext = () => {
    const errors: FieldErrors = {};
    if (!company.trim()) errors.company = "Veuillez renseigner le nom de votre entreprise.";
    if (!sector) errors.sector = "Veuillez choisir un secteur d’activité.";
    if (!cities.trim()) errors.cities = "Veuillez préciser la ou les ville(s) d’intervention.";
    if (startDate && startDate < todayISO) {
      errors.start = "La date souhaitée ne peut pas être dans le passé.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["company", "sector", "cities", "start"]);
      return;
    }
    setError("");
    setStep(2);
    scrollToForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleNext();
      return;
    }
    const errors: FieldErrors = {};
    if (!contact.trim()) {
      errors.contact = "Veuillez renseigner le nom et prénom du responsable.";
    }
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phone);
    if (!phone.trim() || !isValidPhone(fullPhone)) {
      errors.phone =
        "Veuillez renseigner un numéro de téléphone valide (marocain ou international).";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["contact", "phone"]);
      return;
    }
    setError("");

    setSubmitting(true);
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `g360-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const res = await createDemande({
        service: "Nettoyage clé en main",
        segment: "entreprise",
        audience: "entreprise",
        client_nom: contact.trim(),
        client_entity: company.trim(),
        client_phone: normalizePhone(fullPhone),
        client_email: email.trim() || null,
        client_ville: cities.trim(),
        date_intervention: startDate || null,
        is_devis: true,
        prix: null,
        idempotency_key: idempotencyKeyRef.current,
        formulaire_data: {
          service_code: "gestion_360",
          tax_mode: "HT",
          company: company.trim(),
          sector,
          cities: cities.trim(),
          agents: agents ? Number(agents) : "À définir",
          sites: sites ? Number(sites) : null,
          surface_m2: surface ? Number(surface) : null,
          site_type: siteType.trim() || null,
          hours: hours.trim() || null,
          start_date: startDate || null,
          notes: notes.trim() || null,
        },
      });

      setSubmittedRef(res?.id ? `G360-${res.id}` : "Confirmée");
      idempotencyKeyRef.current = null;
      scrollToForm();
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

  const resetForm = () => {
    setSubmittedRef(null);
    setStep(1);
    setCompany("");
    setSector("");
    setCities("");
    setAgents("");
    setSites("");
    setSurface("");
    setSiteType("");
    setHours("");
    setStartDate("");
    setContact("");
    setPhone("");
    setEmail("");
    setNotes("");
    setError("");
  };

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        {/* 1. HERO + FORMULAIRE DEVIS 360° */}
        <section className="hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">Entreprises • Déploiement national sur étude</span>
              <h1>Nettoyage clé en main de vos locaux professionnels</h1>
              <p className="lead">
                Concentrez-vous sur votre activité. Nous prenons en charge votre propreté :
                personnel, produits, machines, organisation et contrôle qualité.
              </p>
              <div className="selling">
                <span>Solution clé en main</span>
                <span>Supervision adaptée</span>
                <span>Sur devis</span>
              </div>
              <a className="btn" href="#devis">
                Demander un devis →
              </a>
              <p className="micro rhMicro">
                Déploiement national sur étude. Périmètre et durée adaptés à votre projet.
              </p>
              <div className="heroPhoto">
                <picture>
                  <source
                    media="(max-width: 1023px)"
                    srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                  />
                  <source
                    type="image/webp"
                    srcSet="/assets/photos/photo-11b-gestion-360-640w.webp 640w, /assets/photos/photo-11b-gestion-360-1200w.webp 1200w"
                    sizes="(max-width: 1023px) 1px, 520px"
                  />
                  <img
                    alt="Responsable opérationnelle et équipe Agence Ménage lors d'un suivi qualité clé en main"
                    src="/assets/photos/photo-11b-gestion-360.jpg"
                    width={1200}
                    height={675}
                    style={{ objectPosition: "50% 30%" }}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <small>Visuel illustratif — encadrement opérationnel et suivi qualité</small>
              </div>
            </div>

            <div className="booking" id="devis">
              <div className="bookHead">
                <span className="eyebrow">Étude personnalisée · sans tarif automatique</span>
                <h2>Étudions votre projet clé en main</h2>
                <p aria-live="polite" className="micro">
                  {submittedRef
                    ? "Demande enregistrée"
                    : step === 1
                      ? "Étape 1 sur 2 — Votre entreprise"
                      : "Étape 2 sur 2 — Vos coordonnées"}
                </p>
                <div aria-label="Progression de la demande" className="am-stepper">
                  <div className={`am-step ${step === 1 && !submittedRef ? "current" : "done"}`}>
                    <span className="am-step-num">1</span>
                    <span>Votre entreprise</span>
                  </div>
                  <div className={`am-step-line ${step === 2 || submittedRef ? "done" : ""}`} />
                  <div className={`am-step ${step === 2 || submittedRef ? "current" : ""}`}>
                    <span className="am-step-num">2</span>
                    <span>Vos coordonnées</span>
                  </div>
                </div>
              </div>

              {submittedRef ? (
                <div className="success" role="status">
                  <div className="done" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                    <Check size={42} strokeWidth={2} />
                  </div>
                  <h2>Demande enregistrée</h2>
                  <p>Notre équipe commerciale vous contactera pour étudier votre projet de nettoyage clé en main.</p>
                  <button className="btn secondary" type="button" onClick={resetForm}>
                    Nouvelle demande
                  </button>
                </div>
              ) : (
                <form id="rhForm" onSubmit={handleSubmit} noValidate>
                  {step === 1 ? (
                    <div className="bookBody" id="step1">
                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="company">
                          Nom de l’entreprise *
                        </label>
                        <input
                          autoComplete="organization"
                          className="field"
                          id="company"
                          value={company}
                          aria-invalid={fieldErrors.company ? "true" : undefined}
                          aria-describedby={fieldErrors.company ? "err-company" : undefined}
                          onChange={(e) => {
                            markStarted();
                            setCompany(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "company"));
                          }}
                          required
                        />
                        <FieldErrorText id="err-company" message={fieldErrors.company} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="sector">
                          Secteur d’activité *
                        </label>
                        <select
                          className="field"
                          id="sector"
                          value={sector}
                          aria-invalid={fieldErrors.sector ? "true" : undefined}
                          aria-describedby={fieldErrors.sector ? "err-sector" : undefined}
                          onChange={(e) => {
                            markStarted();
                            setSector(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "sector"));
                          }}
                          required
                        >
                          <option value="">Choisir un secteur</option>
                          {SECTORS_360.map((s) => (
                            <option key={s.name} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                          <option value="Autre secteur">Autre secteur</option>
                        </select>
                        <FieldErrorText id="err-sector" message={fieldErrors.sector} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="cities">
                          Ville(s) d’intervention *
                        </label>
                        <input
                          className="field"
                          id="cities"
                          placeholder="Ex. Casablanca, Rabat, Tanger…"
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
                        <p className="micro" style={{ marginTop: 4 }}>
                          Plusieurs villes possibles, partout au Maroc sur étude.
                        </p>
                      </div>

                      <div className="row2">
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="agents">
                            Effectif estimé (facultatif)
                          </label>
                          <input
                            className="field"
                            id="agents"
                            min={1}
                            placeholder="Si connu"
                            step={1}
                            type="number"
                            value={agents}
                            onChange={(e) => setAgents(e.target.value)}
                          />
                        </div>
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="sites">
                            Nombre de sites (facultatif)
                          </label>
                          <input
                            className="field"
                            id="sites"
                            min={1}
                            placeholder="Ex. 3"
                            step={1}
                            type="number"
                            value={sites}
                            onChange={(e) => setSites(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="row2">
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="surface">
                            Surface totale (m², facultatif)
                          </label>
                          <input
                            className="field"
                            id="surface"
                            min={1}
                            placeholder="Si connue"
                            step={1}
                            type="number"
                            value={surface}
                            onChange={(e) => setSurface(e.target.value)}
                          />
                        </div>
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="siteType">
                            Type de locaux (facultatif)
                          </label>
                          <input
                            className="field"
                            id="siteType"
                            placeholder="Ex. bureaux, entrepôt"
                            value={siteType}
                            onChange={(e) => setSiteType(e.target.value)}
                          />
                        </div>
                      </div>

                      <details className="accordion">
                        <summary>Préciser les horaires et le démarrage (facultatif)</summary>
                        <div className="inside">
                          <div className="fieldset">
                            <label className="fieldlabel" htmlFor="hours">
                              Jours et horaires
                            </label>
                            <input
                              className="field"
                              id="hours"
                              placeholder="Ex. lundi–samedi, 8h–17h"
                              value={hours}
                              onChange={(e) => setHours(e.target.value)}
                            />
                          </div>
                          <label className="fieldlabel" htmlFor="start">
                            Date souhaitée
                          </label>
                          <input
                            className="field"
                            id="start"
                            type="date"
                            min={todayISO}
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                          />
                        </div>
                      </details>

                      {error && (
                        <p className="error" role="alert">
                          {error}
                        </p>
                      )}

                      <button className="btn full" type="button" onClick={handleNext}>
                        Continuer →
                      </button>
                    </div>
                  ) : (
                    <div className="bookBody" id="step2">
                      <button
                        className="back"
                        type="button"
                        onClick={() => {
                          setStep(1);
                          setError("");
                        }}
                      >
                        ← Modifier mon besoin
                      </button>

                      <div aria-live="polite" className="summaryBox">
                        <div className="sumRow">
                          <span>Entreprise</span>
                          <b>{company}</b>
                        </div>
                        <div className="sumRow">
                          <span>Secteur</span>
                          <b>{sector}</b>
                        </div>
                        <div className="sumRow">
                          <span>Ville(s)</span>
                          <b>{cities}</b>
                        </div>
                        <div className="sumRow">
                          <span>Agents</span>
                          <b>{agents.trim() || "À définir"}</b>
                        </div>
                        <div className="sumRow">
                          <span>Sites</span>
                          <b>{sites.trim() || "À définir"}</b>
                        </div>
                        <div className="sumRow">
                          <span>Surface (m²)</span>
                          <b>{surface.trim() || "À définir"}</b>
                        </div>
                        <div className="sumRow">
                          <span>Type de locaux</span>
                          <b>{siteType.trim() || "À définir"}</b>
                        </div>
                      </div>

                      <div className="fieldset rhMicro">
                        <label className="fieldlabel" htmlFor="contact">
                          Nom et prénom du responsable *
                        </label>
                        <input
                          autoComplete="name"
                          className="field"
                          id="contact"
                          value={contact}
                          aria-invalid={fieldErrors.contact ? "true" : undefined}
                          aria-describedby={fieldErrors.contact ? "err-contact" : undefined}
                          onChange={(e) => {
                            setContact(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "contact"));
                          }}
                          required
                        />
                        <FieldErrorText id="err-contact" message={fieldErrors.contact} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="phone">
                          Téléphone professionnel *
                        </label>
                        <div style={{ display: "flex", gap: 6 }}>
                          <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                          <input
                            autoComplete="tel"
                            className="field"
                            id="phone"
                            placeholder="06 XX XX XX XX"
                            type="tel"
                            value={phone}
                            aria-invalid={fieldErrors.phone ? "true" : undefined}
                            aria-describedby={fieldErrors.phone ? "err-phone" : undefined}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "phone"));
                            }}
                            required
                          />
                        </div>
                        <FieldErrorText id="err-phone" message={fieldErrors.phone} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="email">
                          E-mail professionnel (facultatif)
                        </label>
                        <input
                          autoComplete="email"
                          className="field"
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="notes">
                          Informations complémentaires (facultatif)
                        </label>
                        <textarea
                          className="field"
                          id="notes"
                          placeholder="Contraintes, revêtements, organisation actuelle, exigences qualité…"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>

                      {error && (
                        <p className="error" role="alert">
                          {error}
                        </p>
                      )}

                      <FormPrivacyNotice variant="devis" className="mb-3" />
                      <p style={{ margin: "0 0 10px", fontSize: 12, color: "#475569" }}>
                        Prestation professionnelle B2B : régie par devis et contrat professionnel distinct (hors CGV des particuliers).
                      </p>

                      <button className="btn full" type="submit" disabled={submitting}>
                        {submitting ? "Envoi en cours…" : "Envoyer ma demande de devis"}
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </section>

        {/* RÉFÉRENCES */}
        <B2bReferences />

        {/* 12 SECTEURS */}
        <section className="sections soft" id="secteurs">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos secteurs d’intervention</span>
              <h2>À chaque activité, sa solution de propreté</h2>
              <p>
                Nous adaptons le plan de nettoyage, les équipements et la supervision aux
                contraintes de votre secteur.
              </p>
            </div>
            <div className="sectorGrid">
              {SECTORS_360.map((s) => (
                <article key={s.name} className="sectorCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {s.icon}
                    </svg>
                  </span>
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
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

        {/* 8 PILIERS 360° */}
        <section className="sections white" id="prestations">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nettoyage clé en main</span>
              <h2>Huit piliers, un seul partenaire</h2>
              <p>Une organisation complète de la propreté, dimensionnée à votre établissement.</p>
            </div>
            <div className="rhGrid">
              {PILLARS_360.map((p, idx) => (
                <article key={p.title} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {SECTORS_360[idx % SECTORS_360.length].icon}
                    </svg>
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 9 PROFILS */}
        <section className="sections soft" id="profils">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos ressources</span>
              <h2>Des profils adaptés à vos établissements</h2>
              <p>La sélection et les qualifications sont définies avec vous selon le poste.</p>
            </div>
            <div className="rhProfiles">
              {PROFILES_360.map((p, idx) => (
                <div key={p} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {SECTORS_360[idx % SECTORS_360.length].icon}
                    </svg>
                  </span>
                  <strong>{p}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* QUI FAIT QUOI 360° */}
        <section className="sections white" id="responsabilites">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Une responsabilité opérationnelle claire</span>
              <h2>Nous pilotons la propreté. Vous pilotez votre activité.</h2>
              <p>Le périmètre et les responsabilités sont définis dans le contrat.</p>
            </div>
            <div className="infoCols">
              <article className="info plus">
                <h3>Agence Ménage</h3>
                <ul>
                  <li>Personnel, gestion RH et tenues professionnelles incluses</li>
                  <li>Produits, consommables, machines et équipements selon contrat</li>
                  <li>Organisation quotidienne et supervision</li>
                  <li>Contrôle qualité et reporting hebdomadaire</li>
                </ul>
              </article>
              <article className="info">
                <h3>Votre entreprise</h3>
                <ul>
                  <li>Communication des contraintes, accès et règles du site</li>
                  <li>Validation du périmètre et des objectifs de qualité</li>
                  <li>Coordination avec les interlocuteurs du site</li>
                  <li>Retour sur les prestations et besoins évolutifs</li>
                </ul>
              </article>
            </div>
            <p className="micro rhMicro">
              Les responsabilités en matière de sécurité et les obligations légales des parties sont
              définies conformément au cadre applicable.
            </p>
          </div>
        </section>

        {/* MÉTHODE 6 ÉTAPES + AGENCE PREMIUM */}
        <section className="sections soft" id="deploiement">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre méthode</span>
              <h2>De l’étude à l’amélioration continue</h2>
              <p>Six étapes pour déployer une solution adaptée à votre établissement.</p>
            </div>
            <div className="rhGrid">
              {[
                { title: "1. Étude des besoins", desc: "Surfaces, fréquentation, horaires, contraintes et objectifs." },
                { title: "2. Visite technique", desc: "Selon le projet et la localisation ; modalités définies avec vous." },
                { title: "3. Proposition technique et financière", desc: "Effectifs, planning, produits, machines, supervision et devis HT." },
                { title: "4. Mobilisation des ressources", desc: "Recrutement, préparation des équipes, tenues et moyens matériels." },
                { title: "5. Démarrage des prestations", desc: "Déploiement et ajustement des procédures aux réalités du site." },
                { title: "6. Suivi et amélioration continue", desc: "Contrôles, reporting hebdomadaire et actions correctives." },
              ].map((stepItem, idx) => (
                <article key={stepItem.title} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {SECTORS_360[idx % SECTORS_360.length].icon}
                    </svg>
                  </span>
                  <h3>{stepItem.title}</h3>
                  <p>{stepItem.desc}</p>
                </article>
              ))}
            </div>
            <div className="rhDark">
              <span className="eyebrow">Notre différence</span>
              <h3>La force du recrutement. L’expertise de la propreté.</h3>
              <p>
                Agence Ménage s’appuie sur l’expérience d’Agence Premium en matière de recrutement
                et de sélection du personnel : vivier diversifié, capacité de recrutement à grande
                échelle et déploiement multisite selon vos besoins.
              </p>
            </div>
          </div>
        </section>

        {/* COMPARATIF */}
        <section className="sections white" id="comparatif">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos solutions entreprises</span>
              <h2>Personnel de ménage dédié ou Nettoyage clé en main ?</h2>
              <p>Choisissez le niveau d’externalisation adapté à votre organisation.</p>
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
              *Produits, consommables et équipements définis selon le périmètre contractuel.
            </p>
            <div className="rhActions">
              <Link className="btn secondary" href="/services/entreprise/gestion-rh">
                Découvrir le Personnel de ménage dédié
              </Link>
              <a className="btn" href="#devis">
                Devis Nettoyage clé en main
              </a>
            </div>
          </div>
        </section>

        {/* ENGAGEMENTS 360° */}
        <section className="sections soft" id="engagements">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nettoyage clé en main</span>
              <h2>Des engagements adaptés à vos sites</h2>
              <p>Un interlocuteur unique et un pilotage régulier de la qualité.</p>
            </div>
            <div className="rhGrid">
              {[
                { title: "Supervision adaptée", desc: "Superviseur fixe ou tournant selon le contrat." },
                { title: "Reporting hebdomadaire", desc: "Compte rendu des prestations, contrôles et actions correctives." },
                { title: "Couverture nationale", desc: "Mobilisation sur étude, selon les besoins et la faisabilité." },
                { title: "Tenues professionnelles incluses", desc: "Dotation prévue dans l’offre Nettoyage clé en main." },
                { title: "Chargé de compte dédié", desc: "Coordination, suivi et traitement des demandes." },
                { title: "Maîtrise budgétaire", desc: "Proposition technique et financière sur devis HT." },
              ].map((item, idx) => (
                <article key={item.title} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {SECTORS_360[idx % SECTORS_360.length].icon}
                    </svg>
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ 360° */}
        <section className="sections white" id="faq">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Questions fréquentes</span>
              <h2>Vos questions sur le Nettoyage clé en main</h2>
              <p>Les réponses essentielles avant de nous confier votre propreté.</p>
            </div>
            <div className="faqCols">
              <details>
                <summary>Combien coûte un contrat de nettoyage clé en main ?</summary>
                <p>
                  Le prix est établi sur devis HT selon les surfaces, les horaires, les effectifs,
                  les équipements et les exigences de qualité.
                </p>
              </details>
              <details>
                <summary>Existe-t-il un effectif minimal ?</summary>
                <p>Aucun minimum public : chaque projet est étudié selon ses besoins.</p>
              </details>
              <details>
                <summary>Intervenez-vous partout au Maroc ?</summary>
                <p>
                  Nous étudions les projets à Casablanca, Rabat, Marrakech et partout au Maroc selon
                  la faisabilité.
                </p>
              </details>
              <details>
                <summary>La visite technique est-elle incluse ?</summary>
                <p>Ses modalités sont définies selon le projet et la localisation.</p>
              </details>
              <details>
                <summary>Qui encadre les équipes ?</summary>
                <p>
                  Agence Ménage organise les prestations avec une supervision fixe ou tournante
                  selon le contrat.
                </p>
              </details>
              <details>
                <summary>Les produits, machines et tenues sont-ils inclus ?</summary>
                <p>
                  Les tenues sont incluses. Les produits, consommables et machines sont dimensionnés
                  et définis dans le contrat.
                </p>
              </details>
              <details>
                <summary>Comment suivez-vous la qualité ?</summary>
                <p>Check-lists, contrôles, actions correctives et compte rendu hebdomadaire.</p>
              </details>
              <details>
                <summary>Quelle est la durée minimale du contrat ?</summary>
                <p>La durée est négociée selon le projet, sans minimum public.</p>
              </details>
              <details>
                <summary>Quelle différence avec le Personnel de ménage dédié ?</summary>
                <p>
                  Le Personnel de ménage dédié couvre la gestion du personnel. Le Nettoyage clé en main couvre également
                  l’organisation, les produits, les machines, la supervision et le contrôle qualité.
                </p>
              </details>
              <details>
                <summary>Prenez-vous en charge les sites médicaux et industriels ?</summary>
                <p>
                  Nous étudions les contraintes et les qualifications nécessaires avant tout
                  engagement, notamment pour le bionettoyage et les prestations techniques.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="seoCta">
          <div className="container">
            <h2>Construisons votre solution de nettoyage clé en main.</h2>
            <a className="btn" href="#devis">
              Demander un devis →
            </a>
            <a
              className="btn secondary"
              href={phoneHref}
              onClick={() => trackPhoneClick("gestion_360_bottom_cta")}
            >
              Appeler
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
