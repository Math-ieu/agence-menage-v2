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

const RH_SECTORS = [
  { name: "Santé", desc: "Cliniques, hôpitaux, cabinets médicaux", icon: <path d="M3 12h18M12 3v18M8 3h8v5h5v8h-5v5H8v-5H3V8h5z" /> },
  { name: "Hôtellerie", desc: "Hôtels, riads, resorts", icon: <path d="M3 19V5m18 14V9H3m0 7h18M7 9V6h5v3" /> },
  { name: "Entreprises", desc: "PME, sièges sociaux, centres d’appels, professions libérales", icon: <path d="M3 21h18M5 21V4h14v17M9 8h1m4 0h1M9 12h1m4 0h1M9 16h1m4 0h1" /> },
  { name: "Logistique", desc: "Entrepôts, hangars, plateformes logistiques", icon: <path d="M3 21V8l9-5 9 5v13M7 21V11h10v10M7 15h10" /> },
  { name: "Industrie", desc: "Usines et sites industriels", icon: <path d="M3 21V9l6 4V9l6 4V4h4l2 17z" /> },
  { name: "Banques et assurances", desc: "Agences et sièges", icon: <path d="M3 9h18L12 3 3 9zm2 3v6m5-6v6m4-6v6m5-6v6M3 21h18" /> },
  { name: "Automobile", desc: "Concessions et showrooms", icon: <path d="M4 17h16V9l-3-5H7L4 9zM4 9h16M7 17v3m10-3v3" /> },
  { name: "Transport", desc: "Aéroports, salons VIP, gares", icon: <path d="M2 12l20-8-7 16-4-6-9-2z" /> },
  { name: "Éducation", desc: "Écoles et universités", icon: <path d="M2 9l10-5 10 5-10 5zM6 11v6l6 3 6-3v-6" /> },
  { name: "Commerce", desc: "Magasins, centres commerciaux", icon: <path d="M4 8h16l1 13H3L4 8zm4 0V6a4 4 0 0 1 8 0v2" /> },
  { name: "Restauration", desc: "Restaurants et chaînes", icon: <path d="M5 3v8m3-8v8m-6-8v5a3 3 0 0 0 6 0M5 11v10M19 3v18m0-18c-4 3-4 8 0 10" /> },
  { name: "Immobilier", desc: "Immeubles et copropriétés", icon: <path d="M3 21V7l9-4 9 4v14M9 21v-6h6v6" /> },
] as const;

const RH_SCOPE = [
  { title: "Recrutement et sélection", desc: "Sourcing, entretiens, vérification des références et sélection des profils.", icon: <path d="M3 12h18M12 3v18M8 3h8v5h5v8h-5v5H8v-5H3V8h5z" /> },
  { title: "Gestion administrative et sociale", desc: "Contrats, dossiers du personnel, déclarations sociales et assurances applicables.", icon: <path d="M3 19V5m18 14V9H3m0 7h18M7 9V6h5v3" /> },
  { title: "Gestion de la paie", desc: "Salaires, éléments variables et obligations sociales.", icon: <path d="M3 21h18M5 21V4h14v17M9 8h1m4 0h1M9 12h1m4 0h1M9 16h1m4 0h1" /> },
  { title: "Absences et congés", desc: "Suivi de l’assiduité et organisation des remplacements.", icon: <path d="M3 21V8l9-5 9 5v13M7 21V11h10v10M7 15h10" /> },
  { title: "Adaptation des effectifs", desc: "Renforts et ajustements selon les conditions contractuelles.", icon: <path d="M3 21V9l6 4V9l6 4V4h4l2 17z" /> },
  { title: "Accompagnement RH", desc: "Chargé de compte, réclamations, suivi du personnel et situations disciplinaires.", icon: <path d="M3 9h18L12 3 3 9zm2 3v6m5-6v6m4-6v6m5-6v6M3 21h18" /> },
] as const;

const RH_PROFILES = [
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

export default function GestionRhClient() {
  const { config } = useSiteConfig();
  const phoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const todayISO = useMemo(() => getTodayCasablancaISO(), []);

  const [step, setStep] = useState<1 | 2>(1);
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("");
  const [cities, setCities] = useState("");
  const [agents, setAgents] = useState("");
  const [agentsToDefine, setAgentsToDefine] = useState(false);
  const [sites, setSites] = useState("");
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
      trackBookingStart("gestion_rh", "entreprise");
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById("devis");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNext = () => {
    const errors: FieldErrors = {};
    if (!company.trim()) {
      errors.company = "Veuillez renseigner le nom de votre entreprise.";
    }
    if (!sector) {
      errors.sector = "Veuillez choisir un secteur d’activité.";
    }
    if (!cities.trim()) {
      errors.cities = "Veuillez préciser la ou les ville(s) d’intervention.";
    }
    if (!agentsToDefine) {
      const n = Number(agents);
      if (!agents || !Number.isInteger(n) || n < 1) {
        errors.agents =
          "Indiquez un nombre estimé d’agents (minimum 1) ou cochez « Effectif à définir ».";
      }
    }
    if (startDate && startDate < todayISO) {
      errors.start = "La date souhaitée ne peut pas être dans le passé.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["company", "sector", "cities", "agents", "start"]);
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
      errors.phone = "Veuillez renseigner un numéro de téléphone valide (marocain ou international).";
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
            : `rh-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const res = await createDemande({
        service: "Personnel de ménage dédié",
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
          service_code: "gestion_rh",
          tax_mode: "HT",
          company: company.trim(),
          sector,
          cities: cities.trim(),
          agents: agentsToDefine ? "À définir" : Number(agents),
          sites: sites ? Number(sites) : null,
          hours: hours.trim() || null,
          start_date: startDate || null,
          notes: notes.trim() || null,
        },
      });

      setSubmittedRef(res?.id ? `RH-${res.id}` : "Confirmée");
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
    setAgentsToDefine(false);
    setSites("");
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
        {/* 1. HERO + FORMULAIRE DEVIS RH */}
        <section className="hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">Entreprises • Déploiement national sur étude</span>
              <h1>Personnel de ménage dédié pour votre entreprise</h1>
              <p className="lead">
                Gardez le contrôle de votre nettoyage. Confiez-nous le recrutement, la gestion
                administrative et les remplacements de vos équipes dédiées.
              </p>
              <div className="selling">
                <span>Dès 1 agent</span>
                <span>Remplacement sous 48 h*</span>
                <span>Sur devis</span>
              </div>
              <a className="btn" href="#devis">
                Demander un devis →
              </a>
              <p className="micro rhMicro">
                *Selon les engagements contractuels. Durée du contrat négociée.
              </p>
              <div className="heroPhoto">
                <picture>
                  <source
                    media="(max-width: 1023px)"
                    srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                  />
                  <source
                    type="image/webp"
                    srcSet="/assets/photos/photo-11a-gestion-rh-640w.webp 640w, /assets/photos/photo-11a-gestion-rh-1200w.webp 1200w"
                    sizes="(max-width: 1023px) 1px, 520px"
                  />
                  <img
                    alt="Intervenantes Agence Ménage dédiées en tenue entretenant des bureaux professionnels"
                    src="/assets/photos/photo-11a-gestion-rh.jpg"
                    width={1200}
                    height={675}
                    style={{ objectPosition: "50% 34%" }}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <small>Visuel illustratif — personnel de ménage dédié en locaux professionnels</small>
              </div>
            </div>

            <div className="booking" id="devis">
              <div className="bookHead">
                <span className="eyebrow">Étude personnalisée · sans tarif automatique</span>
                <h2>Parlons de votre besoin en personnel dédié</h2>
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
                  <p>Notre équipe commerciale vous contactera pour étudier votre besoin en personnel de ménage dédié.</p>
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
                          {RH_SECTORS.map((s) => (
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
                            Nombre estimé d’agents {agentsToDefine ? "" : "*"}
                          </label>
                          <input
                            className="field"
                            id="agents"
                            min={1}
                            placeholder="Ex. 10 (min. 1)"
                            step={1}
                            type="number"
                            disabled={agentsToDefine}
                            value={agentsToDefine ? "" : agents}
                            aria-invalid={fieldErrors.agents ? "true" : undefined}
                            aria-describedby={fieldErrors.agents ? "err-agents" : undefined}
                            onChange={(e) => {
                              setAgents(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "agents"));
                            }}
                            required={!agentsToDefine}
                          />
                          <FieldErrorText id="err-agents" message={fieldErrors.agents} />
                          <label className="checkline" style={{ marginTop: 9 }}>
                            <input
                              type="checkbox"
                              checked={agentsToDefine}
                              onChange={(e) => setAgentsToDefine(e.target.checked)}
                            />
                            <span>Effectif à définir ensemble</span>
                          </label>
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
                          <b>{agentsToDefine ? "À définir ensemble" : agents}</b>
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
                          placeholder="Profils recherchés, contraintes du site…"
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
              <h2>À chaque activité, sa solution de personnel</h2>
              <p>
                Nos équipes RH étudient vos besoins selon votre secteur, les profils nécessaires et
                les contraintes de chaque site.
              </p>
            </div>
            <div className="sectorGrid">
              {RH_SECTORS.map((s) => (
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

        {/* PÉRIMÈTRE RH */}
        <section className="sections white" id="prestations">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Personnel de ménage dédié</span>
              <h2>Tout le périmètre RH, un interlocuteur unique</h2>
              <p>
                Nous prenons en charge la gestion du personnel, vous conservez le pilotage
                opérationnel.
              </p>
            </div>
            <div className="rhGrid">
              {RH_SCOPE.map((c) => (
                <article key={c.title} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {c.icon}
                    </svg>
                  </span>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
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
              {RH_PROFILES.map((p, idx) => (
                <div key={p} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {RH_SECTORS[idx % RH_SECTORS.length].icon}
                    </svg>
                  </span>
                  <strong>{p}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* QUI FAIT QUOI */}
        <section className="sections white" id="responsabilites">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Personnel de ménage dédié</span>
              <h2>Qui fait quoi ?</h2>
              <p>La répartition opérationnelle est précisée dans chaque contrat.</p>
            </div>
            <div className="infoCols">
              <article className="info plus">
                <h3>Agence Ménage</h3>
                <ul>
                  <li>Recrutement, contrats et dossiers</li>
                  <li>Paie et déclarations sociales</li>
                  <li>Absences, remplacements et suivi RH</li>
                  <li>Gestion disciplinaire et chargé de compte</li>
                  <li>Tenues en option selon contrat</li>
                </ul>
              </article>
              <article className="info">
                <h3>Votre entreprise</h3>
                <ul>
                  <li>Définition des tâches et planning quotidien</li>
                  <li>Encadrement et contrôle opérationnel</li>
                  <li>Produits, consommables, machines et matériel</li>
                  <li>Protocoles spécifiques du site</li>
                </ul>
              </article>
            </div>
            <p className="micro rhMicro">
              Les responsabilités en matière de sécurité et les obligations légales des parties sont
              définies conformément au cadre applicable.
            </p>
          </div>
        </section>

        {/* DÉPLOIEMENT + AGENCE PREMIUM */}
        <section className="sections soft" id="deploiement">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre méthode</span>
              <h2>De votre besoin à la mobilisation des équipes</h2>
              <p>Une démarche structurée, adaptée à chaque établissement.</p>
            </div>
            <div className="rhGrid">
              {[
                { title: "1. Étude du besoin", desc: "Effectifs, profils, sites, horaires et contraintes." },
                { title: "2. Proposition sur mesure", desc: "Périmètre RH, conditions, durée et chiffrage HT." },
                { title: "3. Sélection et préparation", desc: "Recrutement, formalités et intégration selon contrat." },
                { title: "4. Démarrage", desc: "Mobilisation selon le planning convenu." },
                { title: "5. Suivi RH", desc: "Contact dédié, assiduité et gestion des demandes." },
              ].map((stepItem, idx) => (
                <article key={stepItem.title} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {RH_SECTORS[idx % RH_SECTORS.length].icon}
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
              <span className="eyebrow">Personnel de ménage dédié</span>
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
              <a className="btn" href="#devis">
                Devis Personnel de ménage dédié
              </a>
              <Link className="btn secondary" href="/services/entreprise/gestion-360">
                Découvrir le Nettoyage clé en main
              </Link>
            </div>
          </div>
        </section>

        {/* ENGAGEMENTS */}
        <section className="sections soft" id="engagements">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Personnel de ménage dédié</span>
              <h2>Des engagements adaptés à vos contrats</h2>
              <p>Une organisation RH transparente, conçue pour accompagner votre activité.</p>
            </div>
            <div className="rhGrid">
              {[
                { title: "Remplacement sous 48 h", desc: "Selon les engagements contractuels." },
                { title: "Personnel déclaré", desc: "Gestion des formalités sociales applicables." },
                { title: "Couverture nationale", desc: "Mobilisation selon les besoins et la faisabilité." },
                { title: "Chargé de compte dédié", desc: "Un interlocuteur pour vos demandes RH." },
                { title: "Flexibilité des effectifs", desc: "Ajustements selon le contrat." },
                { title: "Maîtrise budgétaire", desc: "Facturation contractuelle claire, sur devis HT." },
              ].map((item, idx) => (
                <article key={item.title} className="rhCard">
                  <span aria-hidden="true" className="sectorIcon">
                    <svg fill="none" height="27" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="27">
                      {RH_SECTORS[idx % RH_SECTORS.length].icon}
                    </svg>
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="sections white" id="faq">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Questions fréquentes</span>
              <h2>Vos questions sur le Personnel de ménage dédié</h2>
              <p>Les réponses essentielles avant de nous confier vos équipes.</p>
            </div>
            <div className="faqCols">
              <details>
                <summary>Quel est le prix de la mise à disposition d’un agent de nettoyage ?</summary>
                <p>
                  Le prix est établi sur devis HT en fonction des effectifs, des horaires, des
                  qualifications, des sites et des conditions contractuelles. Aucun prix standard
                  n’est affiché.
                </p>
              </details>
              <details>
                <summary>Puis-je demander un seul agent ?</summary>
                <p>Oui, notre offre Personnel de ménage dédié est accessible dès un agent.</p>
              </details>
              <details>
                <summary>Intervenez-vous partout au Maroc ?</summary>
                <p>
                  Nous étudions les besoins partout au Maroc, notamment à Casablanca, Rabat,
                  Marrakech et dans les autres villes, selon les capacités de mobilisation.
                </p>
              </details>
              <details>
                <summary>Qui organise le nettoyage au quotidien ?</summary>
                <p>
                  Votre entreprise définit les tâches, le planning opérationnel et le contrôle
                  qualité. Agence Ménage assure le suivi RH.
                </p>
              </details>
              <details>
                <summary>Quel est le délai de remplacement ?</summary>
                <p>
                  Notre engagement est un remplacement sous 48 heures selon les conditions
                  contractuelles.
                </p>
              </details>
              <details>
                <summary>Les produits, le matériel et les tenues sont-ils inclus ?</summary>
                <p>
                  Les produits et équipements sont fournis par le client en formule Personnel de ménage dédié. Les tenues
                  peuvent être fournies en option selon le contrat.
                </p>
              </details>
              <details>
                <summary>Quelle est la durée minimale du contrat ?</summary>
                <p>
                  La durée est négociée en fonction de votre besoin. Aucun minimum public n’est
                  imposé.
                </p>
              </details>
              <details>
                <summary>Quelle différence avec le Nettoyage clé en main ?</summary>
                <p>
                  Le Nettoyage clé en main prend également en charge le pilotage opérationnel, les produits,
                  les équipements et le contrôle qualité selon le contrat.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="seoCta">
          <div className="container">
            <h2>Construisons votre équipe de ménage dédiée.</h2>
            <a className="btn" href="#devis">
              Demander un devis →
            </a>
            <a
              className="btn secondary"
              href={phoneHref}
              onClick={() => trackPhoneClick("gestion_rh_bottom_cta")}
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
