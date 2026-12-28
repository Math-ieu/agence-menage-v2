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
import { createDemande, uploadPublicAttachments } from "@/lib/api";
import { getTodayCasablancaISO } from "@/lib/v6-pricing";
import { isValidPhone, normalizePhone } from "@/lib/phone-validation";
import { trackBookingStart } from "@/lib/analytics";

const EXTRA_OPTIONS = [
  "Traces importantes de peinture ou ciment",
  "Décapage mécanique des sols",
  "Traitement du marbre",
  "Vitrages en hauteur",
  "Accès difficile",
  "Horaires spécifiques",
  "Cahier des charges disponible",
] as const;

const ALLOWED_EXT = /\.(jpe?g|png|webp|pdf|docx?)$/i;
const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export default function MenageFinChantierEntrepriseClient() {
  const todayISO = useMemo(() => getTodayCasablancaISO(), []);

  const [step, setStep] = useState<1 | 2>(1);
  const [site, setSite] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [work, setWork] = useState("");
  const [condition, setCondition] = useState("");
  const [glass, setGlass] = useState("");
  const [mode, setMode] = useState("");
  const [extras, setExtras] = useState<string[]>([]);
  const [access, setAccess] = useState("");

  // Step 2
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackBookingStart("fin_chantier_b2b", "entreprise");
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById("devis");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleExtra = (label: string) => {
    setExtras((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (
      selected.length > MAX_FILES ||
      selected.some((f) => f.size > MAX_FILE_BYTES || !ALLOWED_EXT.test(f.name))
    ) {
      setError(
        "Maximum 5 fichiers autorisés de 10 Mo chacun (images JPG/PNG/WebP, PDF, DOC, DOCX)."
      );
      setFiles([]);
      e.target.value = "";
      return;
    }
    setError("");
    setFiles(selected);
  };

  const handleNext = () => {
    const errors: FieldErrors = {};
    if (!site) errors.site = "Veuillez sélectionner le type de bâtiment.";
    if (!city.trim()) errors.city = "Veuillez renseigner la ville du chantier.";
    const areaNum = Number(area);
    if (!area || !Number.isFinite(areaNum) || areaNum < 1) {
      errors.area = "Veuillez renseigner la surface totale en m².";
    }
    if (!work) errors.work = "Veuillez préciser la nature des travaux.";
    if (!condition) errors.condition = "Veuillez indiquer l’état actuel du chantier.";
    if (!glass) errors.glass = "Veuillez indiquer l’importance de la vitrerie.";
    if (!mode) errors.mode = "Veuillez choisir l’organisation souhaitée.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["site", "city", "area", "work", "condition", "glass", "mode"]);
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
    if (!company.trim()) errors.company = "Veuillez renseigner le nom de votre entreprise.";
    if (!contact.trim()) errors.contact = "Veuillez renseigner votre nom et prénom.";
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phone);
    if (!phone.trim() || !isValidPhone(fullPhone)) {
      errors.phone = "Veuillez saisir un numéro de téléphone valide (marocain ou international).";
    }
    if (deadline && deadline < todayISO) {
      errors.deadline = "La date de livraison souhaitée ne peut pas être dans le passé.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["company", "contact", "phone", "deadline"]);
      return;
    }
    setError("");

    setSubmitting(true);
    try {
      let attachmentIds: string[] = [];
      if (files.length > 0) {
        const uploaded = await uploadPublicAttachments(files, "chantier");
        attachmentIds = uploaded.map((u) => u.id);
      }

      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `fcb2b-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const res = await createDemande({
        service: "Fin de chantier",
        segment: "entreprise",
        audience: "entreprise",
        client_nom: contact.trim(),
        client_entity: company.trim(),
        client_phone: normalizePhone(fullPhone),
        client_email: email.trim() || null,
        client_ville: city.trim(),
        date_intervention: deadline || null,
        is_devis: true,
        prix: null,
        idempotency_key: idempotencyKeyRef.current,
        attachment_ids: attachmentIds,
        formulaire_data: {
          service_code: "fin_chantier_b2b",
          tax_mode: "HT",
          building_type: site,
          city: city.trim(),
          surface_m2: Number(area),
          work_nature: work,
          condition,
          glazing: glass,
          organization_mode: mode,
          extras,
          access_details: access.trim() || null,
          deadline: deadline || null,
          notes: notes.trim() || null,
          attachments_count: attachmentIds.length,
        },
      });

      setSubmittedRef(res?.id ? `FCB-${res.id}` : "Confirmée");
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
    setSite("");
    setCity("");
    setArea("");
    setWork("");
    setCondition("");
    setGlass("");
    setMode("");
    setExtras([]);
    setAccess("");
    setCompany("");
    setContact("");
    setPhone("");
    setEmail("");
    setDeadline("");
    setNotes("");
    setFiles([]);
    setError("");
  };

  const showConditionRisk = Boolean(condition) && condition !== "Travaux terminés";

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        {/* 1. HERO + FORMULAIRE DEVIS CHANTIER B2B */}
        <section className="hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">Entreprises · Maroc, sur étude</span>
              <h1>Nettoyage de fin de chantier pour vos locaux professionnels</h1>
              <p className="lead">
                Préparez vos locaux pour leur prochaine étape : livraison, réception ou ouverture.
                Une intervention dimensionnée à vos travaux et à votre calendrier.
              </p>
              <div className="selling">
                <span>Forfait au m² sur devis</span>
                <span>Par phases ou multisite</span>
                <span>Étude technique</span>
              </div>
              <a className="btn" href="#devis">
                Demander un devis →
              </a>
              <p className="micro rhMicro">
                Casablanca, Rabat, Marrakech et autres villes sur étude. Délai et moyens confirmés
                après qualification.
              </p>
              <div className="heroPhoto">
                <picture>
                  <source
                    media="(max-width: 770px)"
                    srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                  />
                  <source
                    type="image/avif"
                    srcSet="/assets/embedded/30c8d403a78447488dd6-480w.avif 480w, /assets/embedded/30c8d403a78447488dd6-800w.avif 800w"
                    sizes="(max-width: 760px) 100vw, 520px"
                  />
                  <source
                    type="image/webp"
                    srcSet="/assets/embedded/30c8d403a78447488dd6-480w.webp 480w, /assets/embedded/30c8d403a78447488dd6-800w.webp 800w"
                    sizes="(max-width: 760px) 100vw, 520px"
                  />
                  <img
                    alt="Intervenante Agence Ménage en tenue professionnelle"
                    src="/assets/embedded/30c8d403a78447488dd6-800w.webp"
                    width={800}
                    height={459}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <small>Équipe Agence Ménage • photo générale, pas une réalisation de chantier</small>
              </div>
            </div>

            <div className="booking" id="devis">
              <div className="bookHead">
                <span className="eyebrow">Évaluation technique · Sur devis</span>
                <h2>Parlons de votre chantier</h2>
                <p aria-live="polite" className="micro">
                  {submittedRef
                    ? "Demande enregistrée"
                    : step === 1
                      ? "Étape 1 sur 2 — Votre chantier"
                      : "Étape 2 sur 2 — Vos coordonnées"}
                </p>
                <div aria-label="Progression de la demande" className="am-stepper">
                  <div className={`am-step ${step === 1 && !submittedRef ? "current" : "done"}`}>
                    <span className="am-step-num">1</span>
                    <span>Votre chantier</span>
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
                  <h2>Votre demande est enregistrée.</h2>
                  <p>
                    Notre équipe technique étudie votre chantier afin de préparer un devis HT
                    personnalisé.
                  </p>
                  <button className="btn secondary" type="button" onClick={resetForm}>
                    Nouvelle demande
                  </button>
                </div>
              ) : (
                <form id="quoteForm" onSubmit={handleSubmit} noValidate>
                  {step === 1 ? (
                    <div className="bookBody" id="step1">
                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="site">
                          Type de bâtiment *
                        </label>
                        <select
                          className="field"
                          id="site"
                          value={site}
                          aria-invalid={fieldErrors.site ? "true" : undefined}
                          aria-describedby={fieldErrors.site ? "err-site" : undefined}
                          onChange={(e) => {
                            markStarted();
                            setSite(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "site"));
                          }}
                          required
                        >
                          <option value="">Choisir</option>
                          <option>Programme immobilier</option>
                          <option>Immeuble de bureaux</option>
                          <option>Commerce / Showroom</option>
                          <option>Hôtel / Riad</option>
                          <option>Clinique / Cabinet médical</option>
                          <option>Entrepôt / Usine</option>
                          <option>Agence bancaire</option>
                          <option>Établissement scolaire</option>
                          <option>Autre</option>
                        </select>
                        <FieldErrorText id="err-site" message={fieldErrors.site} />
                      </div>

                      <div className="row2">
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="city">
                            Ville du chantier *
                          </label>
                          <input
                            className="field"
                            id="city"
                            placeholder="Ex. Casablanca"
                            type="text"
                            value={city}
                            aria-invalid={fieldErrors.city ? "true" : undefined}
                            aria-describedby={fieldErrors.city ? "err-city" : undefined}
                            onChange={(e) => {
                              setCity(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "city"));
                            }}
                            required
                          />
                          <FieldErrorText id="err-city" message={fieldErrors.city} />
                        </div>
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="area">
                            Surface totale (m²) *
                          </label>
                          <input
                            className="field"
                            id="area"
                            min={1}
                            placeholder="Ex. 2500"
                            step="any"
                            type="number"
                            value={area}
                            aria-invalid={fieldErrors.area ? "true" : undefined}
                            aria-describedby={fieldErrors.area ? "err-area" : undefined}
                            onChange={(e) => {
                              setArea(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "area"));
                            }}
                            required
                          />
                          <FieldErrorText id="err-area" message={fieldErrors.area} />
                        </div>
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="work">
                          Nature des travaux *
                        </label>
                        <select
                          className="field"
                          id="work"
                          value={work}
                          aria-invalid={fieldErrors.work ? "true" : undefined}
                          aria-describedby={fieldErrors.work ? "err-work" : undefined}
                          onChange={(e) => {
                            setWork(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "work"));
                          }}
                          required
                        >
                          <option value="">Choisir</option>
                          <option>Construction neuve</option>
                          <option>Rénovation complète</option>
                          <option>Aménagement ou travaux partiels</option>
                        </select>
                        <FieldErrorText id="err-work" message={fieldErrors.work} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="condition">
                          État actuel du chantier *
                        </label>
                        <select
                          className="field"
                          id="condition"
                          value={condition}
                          aria-invalid={fieldErrors.condition ? "true" : undefined}
                          aria-describedby={fieldErrors.condition ? "err-condition" : undefined}
                          onChange={(e) => {
                            setCondition(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "condition"));
                          }}
                          required
                        >
                          <option value="">Choisir</option>
                          <option>Travaux terminés</option>
                          <option>Travaux en cours de finition</option>
                          <option>Travaux encore en cours</option>
                        </select>
                        <FieldErrorText id="err-condition" message={fieldErrors.condition} />
                      </div>

                      {showConditionRisk && (
                        <p className="risk" role="status">
                          Nous pouvons étudier votre demande. Toute intervention exige des zones
                          terminées et sécurisées.
                        </p>
                      )}

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="glass">
                          Importance de la vitrerie *
                        </label>
                        <select
                          className="field"
                          id="glass"
                          value={glass}
                          aria-invalid={fieldErrors.glass ? "true" : undefined}
                          aria-describedby={fieldErrors.glass ? "err-glass" : undefined}
                          onChange={(e) => {
                            setGlass(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "glass"));
                          }}
                          required
                        >
                          <option value="">Choisir</option>
                          <option>Vitrerie standard</option>
                          <option>Grandes surfaces vitrées</option>
                          <option>Vitrerie difficilement accessible</option>
                          <option>Aucune vitrerie</option>
                        </select>
                        <FieldErrorText id="err-glass" message={fieldErrors.glass} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="mode">
                          Organisation souhaitée *
                        </label>
                        <select
                          className="field"
                          id="mode"
                          value={mode}
                          aria-invalid={fieldErrors.mode ? "true" : undefined}
                          aria-describedby={fieldErrors.mode ? "err-mode" : undefined}
                          onChange={(e) => {
                            setMode(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "mode"));
                          }}
                          required
                        >
                          <option value="">Choisir</option>
                          <option>Une seule intervention</option>
                          <option>Intervention par phases</option>
                          <option>Plusieurs sites</option>
                        </select>
                        <FieldErrorText id="err-mode" message={fieldErrors.mode} />
                      </div>

                      <details className="accordion">
                        <summary>Contraintes et besoins particuliers (facultatif)</summary>
                        <div className="inside">
                          {EXTRA_OPTIONS.map((opt) => (
                            <label key={opt} className="b2b-check-toggle">
                              <input
                                type="checkbox"
                                checked={extras.includes(opt)}
                                onChange={() => toggleExtra(opt)}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                          <div className="fieldset" style={{ marginTop: 12, marginBottom: 0 }}>
                            <label className="fieldlabel" htmlFor="access">
                              Précisions sur les accès
                            </label>
                            <input
                              className="field"
                              id="access"
                              placeholder="Étages, ascenseur, accès véhicule…"
                              type="text"
                              value={access}
                              onChange={(e) => setAccess(e.target.value)}
                            />
                          </div>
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
                        ← Modifier ma demande
                      </button>

                      <div aria-live="polite" className="summaryBox" style={{ marginBottom: 14 }}>
                        <p>Bâtiment : {site}</p>
                        <p>Ville : {city}</p>
                        <p>Surface : {area} m²</p>
                        <p>Travaux : {work}</p>
                        <p>État : {condition}</p>
                        <p>Vitrerie : {glass}</p>
                        <p>Organisation : {mode}</p>
                        <strong>Forfait au m² exclusivement sur devis HT</strong>
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="company">
                          Entreprise *
                        </label>
                        <input
                          autoComplete="organization"
                          className="field"
                          id="company"
                          type="text"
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
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="contact">
                          Nom et prénom *
                        </label>
                        <input
                          autoComplete="name"
                          className="field"
                          id="contact"
                          type="text"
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
                          Téléphone *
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
                        <label className="fieldlabel" htmlFor="deadline">
                          Date de livraison souhaitée (facultatif)
                        </label>
                        <input
                          className="field"
                          id="deadline"
                          type="date"
                          min={todayISO}
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                        />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="notes">
                          Informations complémentaires
                        </label>
                        <textarea
                          className="field"
                          id="notes"
                          placeholder="Nombre d’étages, calendrier, contraintes…"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>

                      <details className="accordion">
                        <summary>Photos, plans ou cahier des charges (facultatif)</summary>
                        <div className="inside">
                          <div className="fieldset" style={{ marginBottom: 6 }}>
                            <label className="fieldlabel" htmlFor="attachments">
                              Documents
                            </label>
                            <input
                              accept="image/jpeg,image/png,image/webp,.pdf,.doc,.docx"
                              className="field"
                              id="attachments"
                              multiple
                              type="file"
                              onChange={handleFilesChange}
                            />
                          </div>
                          <p className="micro" style={{ margin: 0 }}>
                            5 fichiers maximum, 10 Mo chacun (JPG, PNG, WebP, PDF, DOC, DOCX).
                            {files.length > 0 && ` — ${files.length} fichier(s) sélectionné(s).`}
                          </p>
                        </div>
                      </details>

                      {error && (
                        <p className="error" role="alert">
                          {error}
                        </p>
                      )}

                      <p className="micro">
                        Vos coordonnées servent à traiter votre demande. Aucun prix ou délai
                        confirmé avant devis.
                      </p>
                      <FormPrivacyNotice variant="devis" className="mb-3" />
                      <p style={{ margin: "0 0 10px", fontSize: 12, color: "#475569" }}>
                        Prestation professionnelle B2B : régie par devis et contrat professionnel distinct (hors CGV des particuliers).
                      </p>

                      <button className="btn full" type="submit" disabled={submitting}>
                        {submitting ? "Envoi en cours…" : "Demander mon devis"}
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

        {/* SECTEURS */}
        <section className="sections soft" id="secteurs">
          <div className="container">
            <div className="heading">
              <h2>À chaque activité, sa solution de nettoyage</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>Promoteurs immobiliers</h3>
                <p>Résidences, immeubles et programmes immobiliers.</p>
              </article>
              <article className="rhCard">
                <h3>Entreprises de construction</h3>
                <p>Préparation des zones terminées avant réception.</p>
              </article>
              <article className="rhCard">
                <h3>Architectes et aménageurs</h3>
                <p>Remise en propreté après rénovation ou aménagement.</p>
              </article>
              <article className="rhCard">
                <h3>Hôtellerie</h3>
                <p>Ouverture, rénovation et remise en service.</p>
              </article>
              <article className="rhCard">
                <h3>Commerce et showrooms</h3>
                <p>Préparation avant ouverture.</p>
              </article>
              <article className="rhCard">
                <h3>Banques et entreprises</h3>
                <p>Sièges, agences et espaces de travail.</p>
              </article>
              <article className="rhCard">
                <h3>Santé</h3>
                <p>Zones adaptées après travaux, hors décontamination spécialisée.</p>
              </article>
              <article className="rhCard">
                <h3>Industrie et logistique</h3>
                <p>Locaux compatibles avec les moyens disponibles, hors contamination industrielle.</p>
              </article>
            </div>
          </div>
        </section>

        {/* INCLUS */}
        <section className="sections white" id="inclus">
          <div className="container">
            <div className="heading">
              <h2>Ce qui est inclus dans le nettoyage standard</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>Poussières de chantier</h3>
                <p>Aspiration et dépoussiérage léger des murs et plafonds accessibles.</p>
              </article>
              <article className="rhCard">
                <h3>Sols et plinthes</h3>
                <p>Aspiration, lavage et nettoyage courant des revêtements compatibles.</p>
              </article>
              <article className="rhCard">
                <h3>Portes et éléments fixes</h3>
                <p>Portes, encadrements, interrupteurs et placards vides, en surface.</p>
              </article>
              <article className="rhCard">
                <h3>Cuisine et sanitaires</h3>
                <p>Nettoyage des surfaces accessibles et équipements convenus.</p>
              </article>
              <article className="rhCard">
                <h3>Vitrages accessibles</h3>
                <p>Nettoyage standard des vitrages et encadrements accessibles.</p>
              </article>
              <article className="rhCard">
                <h3>Résidus légers</h3>
                <p>Grattage léger compatible avec les surfaces ; balcons et terrasses selon devis.</p>
              </article>
            </div>
          </div>
        </section>

        {/* TRAITEMENTS SUPP & EXCLUSIONS */}
        <section className="sections soft" id="exclus">
          <div className="container">
            <div className="heading">
              <h2>Traitements supplémentaires et exclusions</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>Traitements difficiles</h3>
                <p>Ciment, peinture, colle, silicone, résine et grattage approfondi des vitrages.</p>
              </article>
              <article className="rhCard">
                <h3>Traitements mécaniques</h3>
                <p>Décapage intensif, cristallisation du marbre et traitements spécifiques, selon faisabilité.</p>
              </article>
              <article className="rhCard">
                <h3>Accès spéciaux</h3>
                <p>Nettoyage en hauteur ou accès nécessitant des moyens spécifiques : étude et devis complémentaire.</p>
              </article>
              <article className="rhCard">
                <h3>Hors périmètre</h3>
                <p>Gravats, réparations, malfaçons, restauration des surfaces endommagées et situations dangereuses.</p>
              </article>
            </div>
          </div>
        </section>

        {/* CONDITIONS */}
        <section className="sections white" id="conditions">
          <div className="container">
            <div className="heading">
              <h2>Les conditions d’une intervention réussie</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>Zones terminées</h3>
                <p>Travaux achevés et zones sécurisées ; intervention par phases possible si séparation effective.</p>
              </article>
              <article className="rhCard">
                <h3>Gravats évacués</h3>
                <p>Évacuation préalable par le client ou le prestataire de travaux.</p>
              </article>
              <article className="rhCard">
                <h3>Eau et électricité</h3>
                <p>Disponibles sur place ; accès adapté et sécurisé.</p>
              </article>
              <article className="rhCard">
                <h3>Métrés et périmètre</h3>
                <p>Surface et prestations définies dans le devis avant démarrage.</p>
              </article>
              <article className="rhCard">
                <h3>Travaux supplémentaires</h3>
                <p>Accord écrit sur devis complémentaire avant exécution.</p>
              </article>
              <article className="rhCard">
                <h3>Salissures par des tiers</h3>
                <p>Nouvelle intervention facturable si les travaux ultérieurs resalissent les zones.</p>
              </article>
              <article className="rhCard">
                <h3>Réception contradictoire</h3>
                <p>Contrôle avec le représentant du client selon le périmètre convenu.</p>
              </article>
            </div>
          </div>
        </section>

        {/* ORGANISATION */}
        <section className="sections soft" id="organisation">
          <div className="container">
            <div className="heading">
              <h2>Une organisation adaptée à votre chantier</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>Avant livraison</h3>
                <p>Nettoyage après achèvement des travaux, avant réception des locaux.</p>
              </article>
              <article className="rhCard">
                <h3>Par phases</h3>
                <p>Organisation par étage, bâtiment, zone ou tranche selon le calendrier.</p>
              </article>
              <article className="rhCard">
                <h3>Multisite</h3>
                <p>Coordination de plusieurs chantiers, sous réserve de capacités et d’étude.</p>
              </article>
            </div>
          </div>
        </section>

        {/* MÉTHODE */}
        <section className="sections white" id="methode">
          <div className="container">
            <div className="heading">
              <h2>De votre demande à la réception</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>1. Qualification</h3>
                <p>Surface, travaux, accès, calendrier et documents utiles.</p>
              </article>
              <article className="rhCard">
                <h3>2. Évaluation</h3>
                <p>Visite si la superficie ou la complexité le justifie ; vérification du périmètre.</p>
              </article>
              <article className="rhCard">
                <h3>3. Devis</h3>
                <p>Forfait au m², prestations et suppléments détaillés, sans prix automatique.</p>
              </article>
              <article className="rhCard">
                <h3>4. Intervention</h3>
                <p>Mobilisation des moyens après accord, zones terminées et sécurisées.</p>
              </article>
              <article className="rhCard">
                <h3>5. Réception</h3>
                <p>Contrôle contradictoire avec le représentant du client.</p>
              </article>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="sections soft" id="faq">
          <div className="container">
            <div className="heading">
              <h2>Questions fréquentes</h2>
            </div>
            <div className="faqCols">
              <details>
                <summary>Quel est le prix ?</summary>
                <p>Chaque chantier fait l’objet d’un forfait au m² sur devis HT. Aucun prix d’appel ni estimation automatique.</p>
              </details>
              <details>
                <summary>Intervenez-vous partout au Maroc ?</summary>
                <p>Oui sur étude des capacités, de la logistique et du calendrier ; aucune disponibilité automatique.</p>
              </details>
              <details>
                <summary>Une visite est-elle obligatoire ?</summary>
                <p>Non systématiquement. Elle dépend de la superficie, des accès et de la complexité.</p>
              </details>
              <details>
                <summary>Peut-on intervenir pendant les travaux ?</summary>
                <p>Uniquement dans les zones terminées, séparées et sécurisées, après accord.</p>
              </details>
              <details>
                <summary>Les gravats sont-ils compris ?</summary>
                <p>Non, ils doivent être évacués avant notre intervention.</p>
              </details>
              <details>
                <summary>Les traces difficiles sont-elles incluses ?</summary>
                <p>Les traitements difficiles font l’objet d’une évaluation et d’un devis complémentaire.</p>
              </details>
              <details>
                <summary>Puis-je envoyer des plans ou un cahier des charges ?</summary>
                <p>Oui, facultativement, pour faciliter l’évaluation.</p>
              </details>
              <details>
                <summary>Comment se déroule la réception ?</summary>
                <p>Un contrôle contradictoire est prévu avec le représentant du client selon le périmètre convenu.</p>
              </details>
              <details>
                <summary>Que se passe-t-il si les travaux reprennent après nettoyage ?</summary>
                <p>Une nouvelle intervention liée à des salissures causées par des tiers sera facturable après accord.</p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="seoCta">
          <div className="container">
            <h2>Préparons votre prochaine livraison.</h2>
            <a className="btn" href="#devis">
              Demander un devis →
            </a>
            <Link className="btn secondary" href="/entreprise">
              Toutes nos solutions entreprises
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
