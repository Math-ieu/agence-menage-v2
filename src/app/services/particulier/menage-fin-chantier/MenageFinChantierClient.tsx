"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import "@/styles/base.css";
import "@/styles/fin-chantier.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FormPrivacyNotice from "@/components/FormPrivacyNotice";
import { PhonePrefixSelect, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import { FieldErrorText } from "@/components/FieldErrorText";
import {
  buildErrorSummary,
  clearFieldErrorKey,
  focusFirstInvalidField,
  type FieldErrors,
} from "@/lib/form-a11y";
import { isValidPhone } from "@/lib/phone-validation";
import { createDemande, uploadPublicAttachments } from "@/lib/api";
import { getTodayCasablancaISO } from "@/lib/v6-pricing";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { trackBookingStart, trackWhatsappClick } from "@/lib/analytics";

const EXTRA_OPTIONS = [
  "Grattage important de peinture ou ciment",
  "Traitement du marbre",
  "Vitrages difficiles d’accès",
  "Retrait de colle ou silicone",
  "Évacuation de déchets de chantier",
] as const;

function newUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `am_fc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

const ConditionSvg = ({ level }: { level: "light" | "medium" | "heavy" }) => {
  const dots =
    level === "light"
      ? [
          [20, 39, 1.2],
          [57, 52, 1.75],
          [94, 65, 2.3],
          [49, 50, 1.2],
          [86, 63, 1.75],
        ]
      : level === "medium"
      ? [
          [20, 39, 1.2],
          [57, 52, 1.75],
          [94, 65, 2.3],
          [49, 50, 1.2],
          [86, 63, 1.75],
          [41, 48, 2.3],
          [78, 61, 1.2],
          [33, 46, 1.75],
          [70, 59, 2.3],
          [25, 44, 1.2],
          [62, 57, 1.75],
          [99, 42, 2.3],
        ]
      : [
          [20, 39, 1.2],
          [57, 52, 1.75],
          [94, 65, 2.3],
          [49, 50, 1.2],
          [86, 63, 1.75],
          [41, 48, 2.3],
          [78, 61, 1.2],
          [33, 46, 1.75],
          [70, 59, 2.3],
          [25, 44, 1.2],
          [62, 57, 1.75],
          [99, 42, 2.3],
          [54, 55, 1.2],
          [91, 40, 1.75],
          [46, 53, 2.3],
          [83, 66, 1.2],
          [38, 51, 1.75],
          [75, 64, 2.3],
          [30, 49, 1.2],
          [67, 62, 1.75],
          [22, 47, 2.3],
        ];

  return (
    <svg aria-hidden="true" viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 0h120v80H0z" fill="#e5ede7" />
      <path d="M9 9h102v43H9z" fill="#fffdf7" />
      <path d="M0 56 27 36h66l27 20v24H0z" fill="#dce5de" />
      <path d="M0 62h120M0 72h120M60 36v44M27 36 12 80M93 36l15 44" fill="none" stroke="#b7c9bd" />
      {dots.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#af9070" opacity=".85" />
      ))}
    </svg>
  );
};

export default function MenageFinChantierClient() {
  const { config } = useSiteConfig();
  const todayISO = useMemo(() => getTodayCasablancaISO(), []);
  const bookingRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [property, setProperty] = useState("");
  const [area, setArea] = useState("");
  const [work, setWork] = useState("");
  const [condition, setCondition] = useState<"" | "light" | "medium" | "heavy">("");
  const [extras, setExtras] = useState<string[]>([]);

  // Step 2
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [date, setDate] = useState(todayISO);
  const [name, setName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{ id: string; original_name: string }>
  >([]);
  const [isUploading, setIsUploading] = useState(false);

  const [err1, setErr1] = useState("");
  const [err2, setErr2] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => newUuid());
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const toggleExtra = (label: string) => {
    setExtras((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const handleNext = () => {
    const errors: FieldErrors = {};
    if (!property) errors["fc-property"] = "Veuillez choisir le type de bien.";
    if (!area.trim() || Number(area) < 1) {
      errors["fc-area"] = "Veuillez indiquer la superficie approximative en m².";
    }
    if (!work) errors["fc-work"] = "Veuillez choisir la nature des travaux.";
    if (!condition) errors["fc-condition"] = "Veuillez préciser l’état actuel du chantier.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErr1(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["fc-property", "fc-area", "fc-work", "fc-condition"]);
      return;
    }
    setErr1("");
    trackBookingStart("fin-de-chantier-b2c", "part");
    setStep(2);
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setErr2("");
    if (uploadedFiles.length + files.length > 5) {
      setErr2("Vous pouvez joindre jusqu'à 5 photos maximum.");
      return;
    }
    setIsUploading(true);
    try {
      const res = await uploadPublicAttachments(files, "chantier");
      setUploadedFiles((prev) => [
        ...prev,
        ...res.map((a) => ({ id: a.id, original_name: a.original_name })),
      ]);
    } catch (err) {
      setErr2(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer ces fichiers. Utilisez des images JPEG, PNG, WebP ou PDF (10 Mo max)."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr2("");
    const errors: FieldErrors = {};
    if (!city) errors["fc-city"] = "Veuillez choisir la ville d’intervention.";
    if (!district.trim()) errors["fc-district"] = "Veuillez préciser votre quartier.";
    if (!date) errors["fc-date"] = "Veuillez choisir une date souhaitée.";
    if (!name.trim()) errors["fc-name"] = "Veuillez indiquer votre nom et prénom.";
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phoneNumber);
    if (!phoneNumber.trim()) {
      errors["fc-phone"] = "Veuillez indiquer votre numéro de téléphone.";
    } else if (!isValidPhone(fullPhone)) {
      errors["fc-phone"] =
        "Veuillez saisir un numéro de téléphone valide (marocain ou international avec indicatif).";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErr2(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["fc-city", "fc-district", "fc-date", "fc-name", "fc-phone"]);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createDemande({
        service: "Ménage Fin de chantier",
        segment: "particulier",
        audience: "particulier",
        client_nom: name.trim(),
        client_phone: fullPhone,
        client_whatsapp: fullPhone,
        client_ville: city,
        client_quartier: district.trim(),
        client_address: `${district.trim()}, ${city}`,
        date_intervention: date,
        frequency: "oneshot",
        frequency_label: "Intervention sur devis après évaluation",
        is_devis: true,
        prix: null,
        source: "Site Web V6 — Fin de chantier Particuliers",
        idempotency_key: idempotencyKey,
        attachment_ids: uploadedFiles.map((f) => f.id),
        formulaire_data: {
          pricing_engine: "v6_rc3",
          is_devis: true,
          property_type: property,
          surface_m2: area.trim(),
          work_type: work,
          dirtiness_level: condition,
          special_works: extras,
          city,
          quartier: district.trim(),
          notes: notes.trim() || undefined,
        },
      });
      setSubmittedId(result.id);
    } catch (err) {
      setErr2(
        err instanceof Error
          ? err.message
          : "Votre demande n'a pas pu être envoyée pour le moment. Vos informations sont conservées."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setSubmittedId(null);
    setStep(1);
    setName("");
    setPhoneNumber("");
    setDistrict("");
    setNotes("");
    setUploadedFiles([]);
    setErr1("");
    setErr2("");
    setIdempotencyKey(newUuid());
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const conditionLabel =
    condition === "light"
      ? "Légèrement sale"
      : condition === "medium"
      ? "Moyennement sale"
      : condition === "heavy"
      ? "Très sale"
      : "—";

  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waConfirmHref = createWhatsAppLink(
    waNumber,
    submittedId
      ? `Bonjour Agence Ménage, je viens d'envoyer une demande Fin de chantier à ${city}.`
      : "Bonjour Agence Ménage, j'ai une question sur le nettoyage Fin de chantier."
  );

  return (
    <div className="rc3-page rc3-fc">
      <Header />

      <main id="main-content" style={{ flex: 1 }}>
        <div id="haut" />
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="pill">
                <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                <span>FIN DE CHANTIER · PARTICULIERS</span>
              </div>
              <h1>
                Nettoyage de fin de chantier, <span className="green">après vos travaux.</span>
              </h1>
              <p className="lead">
                Après une construction ou une rénovation, retrouvez un espace propre grâce à une
                équipe professionnelle et équipée, selon un périmètre défini à l’avance.
              </p>
              <div className="hero-pricing">
                <div className="hero-price">
                  À partir de 20 DH<small>/m²</small>
                </div>
                <div className="hero-fine">
                  <strong>Minimum d’intervention : 1 500 DH</strong>
                  <br />
                  Devis personnalisé selon la surface et l’état du chantier.
                </div>
              </div>
              <div className="chips">
                <span className="chip inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Produits et matériel inclus au forfait standard</span>
                </span>
                <span className="chip inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Contrôle qualité</span>
                </span>
                <span className="chip inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Devis avant intervention</span>
                </span>
              </div>
              <div className="hero-actions">
                <a className="btn" href="#reservation">
                  Obtenir mon devis →
                </a>
                <a className="btn outline" href="#prestations">
                  Ce qui est inclus
                </a>
              </div>
            </div>

            <div className="hero-booking" id="reservation" ref={bookingRef}>
              <div className="booking-area">
                <div className="booking-card">
                  <div className="booking-heading">
                    <div className="label">DEMANDE DE DEVIS · SANS ENGAGEMENT</div>
                    <h2>
                      {submittedId
                        ? "Demande transmise"
                        : step === 1
                        ? "Votre chantier"
                        : "Vos coordonnées"}
                    </h2>
                    <div aria-label="Progression du formulaire" className="progress">
                      <div className={`prog-step ${step === 1 && !submittedId ? "current" : "done"}`}>
                        <span className="ball">1</span> Votre chantier
                      </div>
                      <div className="prog-line" />
                      <div className={`prog-step ${step === 2 || submittedId ? "current" : ""}`}>
                        <span className="ball">2</span> Vos coordonnées
                      </div>
                    </div>
                  </div>

                  {submittedId ? (
                    <div className="stage-end">
                      <div className="ok" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                        <Check size={28} strokeWidth={2} />
                      </div>
                      <h2>Demande de devis enregistrée</h2>
                      <p>
                        Notre équipe étudie votre chantier et vous recontacte
                        rapidement pour établir votre devis personnalisé.
                      </p>
                      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>
                        <a
                          href={waConfirmHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackWhatsappClick("fin_chantier_b2c_confirmation", "particulier")}
                          className="btn"
                          style={{ background: "#1fa855" }}
                        >
                          Envoyer des photos sur WhatsApp
                        </a>
                        <button type="button" className="btn outline" onClick={handleRestart}>
                          Nouvelle demande
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate>
                      {step === 1 ? (
                        <div className="booking-body">
                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-property">
                              Type de bien *
                            </label>
                            <select
                              id="fc-property"
                              className="field"
                              value={property}
                              aria-invalid={fieldErrors["fc-property"] ? "true" : undefined}
                              aria-describedby={fieldErrors["fc-property"] ? "err-fc-property" : undefined}
                              onChange={(e) => {
                                setProperty(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fc-property"));
                              }}
                            >
                              <option value="">Sélectionner</option>
                              <option>Appartement</option>
                              <option>Villa</option>
                              <option>Maison</option>
                              <option>Autre</option>
                            </select>
                            <FieldErrorText id="err-fc-property" message={fieldErrors["fc-property"]} />
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-area">
                              Superficie à nettoyer (m²) *
                            </label>
                            <input
                              id="fc-area"
                              className="field"
                              type="number"
                              min={1}
                              inputMode="decimal"
                              value={area}
                              aria-invalid={fieldErrors["fc-area"] ? "true" : undefined}
                              aria-describedby={fieldErrors["fc-area"] ? "err-fc-area" : undefined}
                              onChange={(e) => {
                                setArea(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fc-area"));
                              }}
                              placeholder="Ex. 100"
                            />
                            <FieldErrorText id="err-fc-area" message={fieldErrors["fc-area"]} />
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-work">
                              Nature des travaux *
                            </label>
                            <select
                              id="fc-work"
                              className="field"
                              value={work}
                              aria-invalid={fieldErrors["fc-work"] ? "true" : undefined}
                              aria-describedby={fieldErrors["fc-work"] ? "err-fc-work" : undefined}
                              onChange={(e) => {
                                setWork(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fc-work"));
                              }}
                            >
                              <option value="">Sélectionner</option>
                              <option>Construction neuve</option>
                              <option>Rénovation complète</option>
                              <option>Rafraîchissement / peinture</option>
                              <option>Travaux partiels</option>
                            </select>
                            <FieldErrorText id="err-fc-work" message={fieldErrors["fc-work"]} />
                          </div>

                          <fieldset id="fc-condition" tabIndex={-1} className="form-section" style={{ border: 0, padding: 0 }}>
                            <legend className="form-title">
                              Dans quel état se trouve votre chantier ? *
                            </legend>
                            <FieldErrorText id="err-fc-condition" message={fieldErrors["fc-condition"]} />
                            <div className="condition-stack">
                              {(
                                [
                                  {
                                    id: "light",
                                    title: "Légèrement sale",
                                    desc: "Poussières et quelques traces de travaux.",
                                  },
                                  {
                                    id: "medium",
                                    title: "Moyennement sale",
                                    desc: "Poussières importantes et résidus de travaux.",
                                  },
                                  {
                                    id: "heavy",
                                    title: "Très sale",
                                    desc: "Résidus incrustés et nettoyage difficile.",
                                  },
                                ] as const
                              ).map((c) => (
                                <label key={c.id} className="condition">
                                  <input
                                    type="radio"
                                    name="condition"
                                    value={c.id}
                                    checked={condition === c.id}
                                    onChange={() => setCondition(c.id)}
                                  />
                                  <span className="cond-art">
                                    <ConditionSvg level={c.id} />
                                  </span>
                                  <span>
                                    <strong>{c.title}</strong>
                                    <small>{c.desc}</small>
                                  </span>
                                </label>
                              ))}
                            </div>
                            <p className="hint">
                              Schémas indicatifs : notre équipe confirme le niveau après évaluation.
                            </p>
                          </fieldset>

                          <fieldset className="form-section" style={{ border: 0, padding: 0 }}>
                            <legend className="form-title">Besoins particuliers (facultatif)</legend>
                            {EXTRA_OPTIONS.map((label) => (
                              <label key={label} className="check">
                                <input
                                  type="checkbox"
                                  checked={extras.includes(label)}
                                  onChange={() => toggleExtra(label)}
                                />
                                <span>{label}</span>
                              </label>
                            ))}
                          </fieldset>

                          <div className="price-note">
                            <strong>À partir de 20 DH/m²</strong>
                            <p>
                              Minimum : 1 500 DH. Aucun montant définitif n’est calculé avant
                              évaluation.
                            </p>
                          </div>

                          {err1 && (
                            <div className="error-text" role="alert">
                              {err1}
                            </div>
                          )}

                          <button type="button" className="btn full" onClick={handleNext}>
                            Continuer →
                          </button>
                        </div>
                      ) : (
                        <div className="booking-body">
                          <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              onClick={() => window.dispatchEvent(new Event("am-open-help-dialog"))}
                              style={{
                                border: 0,
                                background: "none",
                                color: "#075b50",
                                fontSize: 13,
                                textDecoration: "underline",
                                padding: "0 0 10px",
                              }}
                            >
                              Besoin d’aide ?
                            </button>
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-city">
                              Ville d’intervention *
                            </label>
                            <select
                              id="fc-city"
                              className="field"
                              value={city}
                              aria-invalid={fieldErrors["fc-city"] ? "true" : undefined}
                              aria-describedby={fieldErrors["fc-city"] ? "err-fc-city" : undefined}
                              onChange={(e) => {
                                setCity(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fc-city"));
                              }}
                            >
                              <option value="">Sélectionner</option>
                              <option>Casablanca</option>
                              <option>Rabat</option>
                              <option>Marrakech</option>
                            </select>
                            <FieldErrorText id="err-fc-city" message={fieldErrors["fc-city"]} />
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-district">
                              Quartier *
                            </label>
                            <input
                              id="fc-district"
                              className="field"
                              value={district}
                              aria-invalid={fieldErrors["fc-district"] ? "true" : undefined}
                              aria-describedby={fieldErrors["fc-district"] ? "err-fc-district" : undefined}
                              onChange={(e) => {
                                setDistrict(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fc-district"));
                              }}
                              placeholder="Votre quartier"
                            />
                            <FieldErrorText id="err-fc-district" message={fieldErrors["fc-district"]} />
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-date">
                              Date souhaitée *
                            </label>
                            <input
                              id="fc-date"
                              className="field"
                              type="date"
                              min={todayISO}
                              value={date}
                              aria-invalid={fieldErrors["fc-date"] ? "true" : undefined}
                              aria-describedby={fieldErrors["fc-date"] ? "err-fc-date" : undefined}
                              onChange={(e) => {
                                setDate(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fc-date"));
                              }}
                            />
                            <FieldErrorText id="err-fc-date" message={fieldErrors["fc-date"]} />
                            <p className="hint">Date indicative, à confirmer par notre équipe.</p>
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-name">
                              Nom et prénom *
                            </label>
                            <input
                              id="fc-name"
                              className="field"
                              autoComplete="name"
                              value={name}
                              aria-invalid={fieldErrors["fc-name"] ? "true" : undefined}
                              aria-describedby={fieldErrors["fc-name"] ? "err-fc-name" : undefined}
                              onChange={(e) => {
                                setName(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fc-name"));
                              }}
                              placeholder="Votre nom complet"
                            />
                            <FieldErrorText id="err-fc-name" message={fieldErrors["fc-name"]} />
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-phone">
                              Téléphone *
                            </label>
                            <div style={{ display: "flex", gap: 6 }}>
                              <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                              <input
                                id="fc-phone"
                                type="tel"
                                autoComplete="tel"
                                className="field"
                                value={phoneNumber}
                                aria-invalid={fieldErrors["fc-phone"] ? "true" : undefined}
                                aria-describedby={fieldErrors["fc-phone"] ? "err-fc-phone" : undefined}
                                onChange={(e) => {
                                  setPhoneNumber(e.target.value);
                                  setFieldErrors((p) => clearFieldErrorKey(p, "fc-phone"));
                                }}
                                placeholder="06 XX XX XX XX"
                              />
                            </div>
                            <FieldErrorText id="err-fc-phone" message={fieldErrors["fc-phone"]} />
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-notes">
                              Informations complémentaires (facultatif)
                            </label>
                            <textarea
                              id="fc-notes"
                              className="field"
                              rows={3}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Précisions, accès, fin des travaux…"
                            />
                          </div>

                          <div className="form-section">
                            <label className="field-label" htmlFor="fc-photos">
                              Photos du chantier (facultatif)
                            </label>
                            <input
                              id="fc-photos"
                              className="field"
                              type="file"
                              multiple
                              accept="image/jpeg,image/png,image/webp,application/pdf"
                              onChange={handleFiles}
                              disabled={isUploading}
                            />
                            <p className="hint">
                              Jusqu’à 5 fichiers (JPEG, PNG, WebP ou PDF, 10 Mo max). Stockage privé
                              réservé à notre équipe.
                            </p>
                            {isUploading && <p className="hint">Envoi sécurisé en cours…</p>}
                            {uploadedFiles.length > 0 && (
                              <div className="file-list" aria-live="polite">
                                {uploadedFiles.map((f, i) => (
                                  <div key={f.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                                    <span className="inline-flex items-center gap-1.5">
                                      <Check size={13} strokeWidth={2} aria-hidden="true" className="text-[#007e6d] shrink-0" />
                                      <span>{f.original_name}</span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setUploadedFiles((prev) => prev.filter((_, idx) => idx !== i))
                                      }
                                      style={{ border: 0, background: "none", color: "#af4b3d" }}
                                    >
                                      Retirer
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="recap">
                            <strong>Récapitulatif de votre demande</strong>
                            <dl>
                              <dt>Bien</dt>
                              <dd>
                                {property} · {area} m²
                              </dd>
                              <dt>Travaux</dt>
                              <dd>{work}</dd>
                              <dt>État</dt>
                              <dd>{conditionLabel}</dd>
                              {extras.length > 0 && (
                                <>
                                  <dt>Besoins</dt>
                                  <dd>{extras.join(", ")}</dd>
                                </>
                              )}
                            </dl>
                            <p className="hint">
                              Devis personnalisé, sans engagement sur le prix ni la disponibilité.
                            </p>
                          </div>

                          {err2 && (
                            <div className="error-text" role="alert">
                              {err2}
                            </div>
                          )}

                          <FormPrivacyNotice variant="devis" className="mb-3" />

                          <div className="step-action">
                            <button
                              type="button"
                              className="btn outline"
                              onClick={() => {
                                setStep(1);
                                setErr2("");
                              }}
                            >
                              ← Retour
                            </button>
                            <button
                              type="submit"
                              disabled={isSubmitting || isUploading}
                              className="btn"
                            >
                              {isSubmitting ? "Envoi…" : "Envoyer ma demande de devis"}
                            </button>
                          </div>
                        </div>
                      )}
                    </form>
                  )}
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/assets/embedded/30c8d403a78447488dd6-480w.avif 480w, /assets/embedded/30c8d403a78447488dd6-800w.avif 800w"
                  sizes="(max-width: 760px) 100vw, 540px"
                />
                <source
                  type="image/webp"
                  srcSet="/assets/embedded/30c8d403a78447488dd6-480w.webp 480w, /assets/embedded/30c8d403a78447488dd6-800w.webp 800w"
                  sizes="(max-width: 760px) 100vw, 540px"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="Illustration du service de nettoyage professionnel"
                  src="/assets/embedded/30c8d403a78447488dd6-800w.webp"
                  width={800}
                  height={459}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <div className="photo-caption">
                Une équipe professionnelle, un périmètre clair.
                <small>Visuel illustratif — équipe Agence Ménage.</small>
              </div>
            </div>
          </div>
        </section>

        {/* Confidence strip */}
        <div className="container confidence">
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Produits et machines</strong>
              <span>Adaptés au nettoyage convenu.</span>
            </div>
          </div>
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Équipe encadrée</strong>
              <span>Organisation et contrôle qualité.</span>
            </div>
          </div>
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Devis détaillé</strong>
              <span>Un périmètre établi avant intervention.</span>
            </div>
          </div>
        </div>

        {/* Périmètre */}
        <section className="section white" id="prestations">
          <div className="container">
            <div className="section-head center">
              <div className="label">Le périmètre de votre service</div>
              <h2>Ce qui est inclus dans votre nettoyage.</h2>
              <p>
                Un nettoyage complet après travaux, avec des limites claires pour protéger vos
                surfaces et éviter les malentendus.
              </p>
            </div>
            <div className="two-grid">
              <article className="info-card included">
                <h3 className="inline-flex items-center gap-2">
                  <Check size={18} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Inclus dans le forfait standard</span>
                </h3>
                <ul className="bullet-list">
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Aspiration des poussières de chantier et lavage des sols.</span></li>
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Dépoussiérage léger des murs et plafonds accessibles et compatibles.</span></li>
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Portes, encadrements, plinthes, prises et interrupteurs en surface.</span></li>
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Intérieur des placards vides et nettoyage de la cuisine.</span></li>
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Nettoyage et désinfection des sanitaires.</span></li>
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Terrasses et balcons compris dans le périmètre convenu.</span></li>
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Grattage léger des résidus sur surfaces compatibles.</span></li>
                  <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span><span>Nettoyage courant des vitres accessibles.</span></li>
                </ul>
              </article>
              <article className="info-card excluded">
                <h3>+ Prestations sur supplément ou devis</h3>
                <ul className="bullet-list">
                  <li><span className="cross">+</span><span>Grattage intensif de ciment ou peinture sèche.</span></li>
                  <li><span className="cross">+</span><span>Retrait de colle, silicone ou résine.</span></li>
                  <li><span className="cross">+</span><span>Décapage mécanique intensif et cristallisation du marbre.</span></li>
                  <li><span className="cross">+</span><span>Grattage approfondi des vitrages.</span></li>
                  <li><span className="cross">+</span><span>Évacuation des déchets de chantier et vitrages à accès spécial : devis spécifique, sous réserve de faisabilité.</span></li>
                </ul>
                <div className="notice">Tout supplément doit être évalué et accepté avant réalisation.</div>
              </article>
            </div>

            <article className="info-card" style={{ marginTop: 20 }}>
              <h3>Non inclus ou non garantis</h3>
              <ul className="bullet-list">
                <li><span className="cross">×</span><span>Réparations, restauration et correction des défauts de peinture, joints ou carrelage.</span></li>
                <li><span className="cross">×</span><span>Élimination garantie des rayures, surfaces abîmées ou taches pénétrées dans les matériaux.</span></li>
                <li><span className="cross">×</span><span>Évacuation des gravats dans le forfait standard.</span></li>
                <li><span className="cross">×</span><span>Intervention dans des conditions dangereuses.</span></li>
                <li><span className="cross">×</span><span>Nouveau nettoyage gratuit après le passage d’autres artisans.</span></li>
              </ul>
              <p className="hint">
                Les travaux doivent être achevés, les accès sécurisés et les surfaces compatibles
                avec les traitements envisagés.
              </p>
            </article>
          </div>
        </section>

        {/* Déroulement en 6 étapes */}
        <section className="section white" id="deroulement">
          <div className="container">
            <div className="section-head center">
              <div className="label">Comment ça marche ?</div>
              <h2>De votre demande à la réception.</h2>
            </div>
            <div className="grid-steps">
              <article className="step-info"><div className="num">1</div><h3>Décrivez votre chantier</h3><p>Surface, travaux, état, besoins et coordonnées.</p></article>
              <article className="step-info"><div className="num">2</div><h3>Évaluation par notre équipe</h3><p>Échange téléphonique, photos et visite si nécessaire.</p></article>
              <article className="step-info"><div className="num">3</div><h3>Recevez votre devis</h3><p>Périmètre, tarifs et éventuels suppléments définis avant accord.</p></article>
              <article className="step-info"><div className="num">4</div><h3>Planification</h3><p>Après validation du devis et confirmation du créneau. Acompte de 50 % avant intervention.</p></article>
              <article className="step-info"><div className="num">5</div><h3>Nettoyage</h3><p>Intervention de l’équipe avec le matériel adapté.</p></article>
              <article className="step-info"><div className="num">6</div><h3>Contrôle et réception</h3><p>Vérification du périmètre convenu en fin de prestation et règlement du solde à la réception.</p></article>
            </div>
          </div>
        </section>

        {/* Confiance */}
        <section className="section soft" id="confiance">
          <div className="container">
            <div className="section-head">
              <div className="label">Pourquoi Agence Ménage ?</div>
              <h2>Un service organisé, de bout en bout.</h2>
            </div>
            <div className="proof-grid">
              <article className="info-card"><h3>Un interlocuteur dédié</h3><p>Votre demande est qualifiée avant la planification du chantier.</p></article>
              <article className="info-card"><h3>Une équipe dimensionnée</h3><p>La durée et le matériel sont adaptés à l’état du bien.</p></article>
              <article className="info-card"><h3>Des limites transparentes</h3><p>Les traitements techniques et suppléments sont définis dans le devis.</p></article>
            </div>
          </div>
        </section>

        {/* FAQ 14 questions */}
        <section className="section white" id="faq">
          <div className="container">
            <div className="section-head center">
              <div className="label">Questions fréquentes</div>
              <h2>Tout savoir sur le nettoyage après travaux.</h2>
            </div>
            <div className="faq-grid">
              <div className="faq-stack">
                <details><summary>Quel est le prix d’un nettoyage de fin de chantier ?</summary><p>À partir de 20 DH/m², avec un minimum d’intervention de 1 500 DH. Le devis tient compte de la superficie, de l’état réel, des accès et des traitements supplémentaires.</p></details>
                <details><summary>Intervenez-vous à Casablanca, Rabat et Marrakech ?</summary><p>Oui, les trois villes sont opérationnelles (Casablanca, Rabat et Marrakech sur étude). Le créneau et les conditions de déplacement sont précisés par notre équipe avant intervention.</p></details>
                <details><summary>Les produits et machines sont-ils inclus ?</summary><p>Oui, le forfait comprend les produits et le matériel nécessaires au périmètre de nettoyage standard convenu. Les traitements spécialisés font l’objet d’une évaluation séparée.</p></details>
                <details><summary>Retirez-vous la peinture et le ciment ?</summary><p>Le grattage léger est inclus sur les surfaces compatibles. Les résidus nombreux ou incrustés nécessitent une évaluation et peuvent faire l’objet d’un supplément.</p></details>
                <details><summary>Les vitres sont-elles comprises ?</summary><p>Le nettoyage courant des vitres accessibles est inclus. Le grattage approfondi et les vitrages nécessitant des moyens d’accès particuliers sont évalués séparément.</p></details>
              </div>
              <div className="faq-stack">
                <details><summary>Quand organiser le nettoyage ?</summary><p>Idéalement après la fin des travaux, lorsque les artisans ont terminé et que les lieux sont accessibles et sécurisés. Un nouveau passage après d’autres travaux n’est pas gratuit.</p></details>
                <details><summary>Dois-je envoyer des photos ou prévoir une visite ?</summary><p>Les photos sont facultatives. Elles peuvent aider à qualifier le besoin. Notre équipe peut demander une visite si elle est nécessaire pour établir un devis fiable.</p></details>
                <details><summary>La demande de devis confirme-t-elle mon intervention ?</summary><p>Non. Notre équipe vérifie le périmètre, les conditions et les disponibilités, puis transmet un devis à valider avant planification. Un acompte de 50 % du montant du devis accepté est demandé avant intervention ; le solde est réglé à la réception.</p></details>
                <details><summary>Quelles sont les conditions d’annulation de ma prestation ?</summary><p>Si vous annulez au moins 48 h avant le début prévu de l’intervention, votre acompte est intégralement remboursé. Si vous annulez moins de 48 h avant, l’acompte est retenu, sous réserve de vos droits légaux.</p></details>
                <details><summary>Puis-je reporter ma prestation après avoir versé un acompte ?</summary><p>Vous pouvez reporter une première fois votre intervention sans supplément si vous nous prévenez au moins 48 h avant le début prévu, selon les disponibilités. Votre acompte est conservé pour la prestation reprogrammée.</p></details>
                <details><summary>Que se passe-t-il si Agence Ménage annule ma prestation ?</summary><p>Si Agence Ménage annule votre intervention, nous vous proposons en priorité un nouveau créneau sans supplément, selon les disponibilités. Vous pouvez choisir de reprogrammer la prestation ou de recevoir le remboursement intégral de votre acompte.</p></details>
                <details><summary>Quel est le délai de remboursement ?</summary><p>Lorsqu’un remboursement vous est dû par Agence Ménage, il est effectué sous 7 jours ouvrés, ou plus tôt si la loi l’exige.</p></details>
                <details><summary>Que faire si je ne suis pas satisfait de mon ménage ?</summary><p>Contactez notre service client. Nous examinons chaque réclamation et, si une mauvaise exécution de la prestation convenue relève de notre responsabilité, nous organisons une intervention corrective gratuite, selon nos disponibilités.</p></details>
                <details><summary>Nettoyez-vous également les locaux professionnels ?</summary><p>Oui. Les demandes professionnelles font l’objet d’une étude spécifique et d’une tarification affichée hors taxes.</p></details>
              </div>
            </div>
          </div>
        </section>

        {/* Services complémentaires */}
        <section className="section soft" id="services">
          <div className="container">
            <div className="section-head">
              <div className="label">Services complémentaires</div>
              <h2>Et après vos travaux ?</h2>
            </div>
            <div className="comparison">
              <div className="compare-col">
                <strong>Grand Ménage</strong>
                <p>Nettoyage approfondi de votre logement, hors remise en état après chantier.</p>
                <Link href="/services/particulier/grand-menage">Découvrir le Grand Ménage →</Link>
              </div>
              <div className="compare-col">
                <strong>Ménage Standard</strong>
                <p>Entretien courant, en ponctuel ou en abonnement.</p>
                <Link href="/services/particulier/menage-standard">Découvrir le Ménage Standard →</Link>
              </div>
            </div>
            <p className="hint" style={{ marginTop: 22 }}>
              Professionnels :{" "}
              <Link
                href="/entreprise"
                style={{ color: "var(--green)", fontWeight: 800, textDecoration: "underline" }}
              >
                découvrir nos solutions entreprises
              </Link>
              . Tarification professionnelle sur devis, exprimée en HT.
            </p>
            <a className="btn" href="#reservation">
              Demander mon devis →
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
