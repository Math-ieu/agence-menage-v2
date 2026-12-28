"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import "@/styles/base.css";
import "@/styles/b2b.css";
import "@/styles/pages.css";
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
import { createDemande, uploadPublicAttachments } from "@/lib/api";
import { getTodayCasablancaISO } from "@/lib/v6-pricing";
import { isValidPhone, normalizePhone } from "@/lib/phone-validation";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { trackBookingStart, trackPhoneClick } from "@/lib/analytics";

const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

const SAFETY_LABELS: Record<string, string> = {
  yes: "Oui, danger écarté",
  no: "Non, danger encore présent",
  unknown: "Je ne sais pas",
};

const FAQ_ITEMS: Array<{ q: string; a: string }> = [
  {
    q: "Quel est le prix d’un nettoyage après sinistre ?",
    a: "Chaque demande est étudiée au cas par cas. Aucun prix d’appel ni minimum public.",
  },
  {
    q: "Comment régler mon nettoyage après sinistre ?",
    a: "Un acompte de 50 % du montant du devis accepté est demandé avant intervention. Le solde est réglé à la réception, en espèces, par virement bancaire ou par chèque. La demande d’évaluation ne constitue pas une réservation.",
  },
  {
    q: "Mon assurance prend en charge le nettoyage : qui règle la prestation ?",
    a: "Vous réglez directement Agence Ménage selon les conditions du devis (50 % avant intervention, solde à la réception). Vous effectuez ensuite vos démarches de remboursement auprès de votre assurance, selon les garanties de votre contrat. Agence Ménage ne facture pas directement votre assureur.",
  },
  {
    q: "Quelles sont les conditions d’annulation de ma prestation ?",
    a: "Si vous annulez au moins 48 h avant le début prévu de l’intervention, votre acompte est intégralement remboursé. Si vous annulez moins de 48 h avant, l’acompte est retenu, sous réserve de vos droits légaux.",
  },
  {
    q: "Puis-je reporter ma prestation après avoir versé un acompte ?",
    a: "Vous pouvez reporter une première fois votre intervention sans supplément si vous nous prévenez au moins 48 h avant le début prévu, selon les disponibilités. Votre acompte est conservé pour la prestation reprogrammée. Les demandes de report supplémentaires ou reçues moins de 48 h avant sont examinées au cas par cas par notre service client, sous réserve de vos droits légaux.",
  },
  {
    q: "Que se passe-t-il si Agence Ménage annule ma prestation ?",
    a: "Si Agence Ménage annule votre intervention, nous vous proposons en priorité un nouveau créneau sans supplément, selon les disponibilités. Vous pouvez choisir de reprogrammer la prestation ou de recevoir le remboursement intégral de votre acompte.",
  },
  {
    q: "Quel est le délai de remboursement ?",
    a: "Lorsqu’un remboursement vous est dû par Agence Ménage, il est effectué sous 7 jours ouvrés, ou plus tôt si la loi l’exige.",
  },
  {
    q: "Intervenez-vous en urgence 24h/24 ?",
    a: "Non, nous n’assurons pas de permanence 24h/24. Nous vous rappelons pour évaluer la situation, puis nous vous donnons un délai d’intervention.",
  },
  {
    q: "Dans quelles villes intervenez-vous ?",
    a: "Casablanca, Rabat et Marrakech, sous réserve de la faisabilité et de la disponibilité.",
  },
  {
    q: "Puis-je demander un devis si les lieux ne sont pas sécurisés ?",
    a: "Oui pour une étude uniquement. Ne vous exposez pas à un danger ; l’intervention exige la sécurisation préalable.",
  },
  {
    q: "Nettoyez-vous après un incendie ?",
    a: "Une évaluation est indispensable. Nous ne promettons pas de décontamination spécialisée.",
  },
  {
    q: "Faites-vous l’assèchement technique ?",
    a: "Non. Nous étudions uniquement les prestations de remise en propreté compatibles avec nos moyens.",
  },
  {
    q: "Dois-je envoyer des photos ?",
    a: "Non. Elles facilitent l’étude si elles sont déjà disponibles et peuvent être transmises en sécurité.",
  },
  {
    q: "Une visite technique est-elle obligatoire ?",
    a: "Non systématiquement. Elle dépend de la nature du sinistre, de l’accès et de la complexité.",
  },
  {
    q: "Le devis garantit-il un résultat de remise à neuf ?",
    a: "Non. Le périmètre porte sur la remise en propreté des surfaces récupérables, pas sur la réparation des dommages.",
  },
  {
    q: "Que faire si je ne suis pas satisfait de mon ménage ?",
    a: "Contactez notre service client. Nous examinons chaque réclamation et, si une mauvaise exécution de la prestation convenue relève de notre responsabilité, nous organisons une intervention corrective gratuite, selon nos disponibilités. La correction reste limitée au périmètre convenu et à un site sécurisé. Les prestations complémentaires font l’objet d’un devis.",
  },
];

export default function NettoyageUrgenceClient() {
  const { config } = useSiteConfig();
  const phoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const phoneDisplay = config.phone_mobile_1 || "06 64 22 67 90";
  const todayISO = useMemo(() => getTodayCasablancaISO(), []);

  const [step, setStep] = useState<1 | 2>(1);
  const [audience, setAudience] = useState<"private" | "business">("private");
  const [city, setCity] = useState("");
  const [company, setCompany] = useState("");
  const [kind, setKind] = useState("");
  const [safety, setSafety] = useState("");
  const [property, setProperty] = useState("");
  const [surface, setSurface] = useState("");
  const [description, setDescription] = useState("");
  const [access, setAccess] = useState("");
  const [date, setDate] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);

  // Step 2
  const [contact, setContact] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  const isBusiness = audience === "business";
  const showSafetyRisk = safety === "no" || safety === "unknown";

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackBookingStart("post_sinistre", isBusiness ? "entreprise" : "particulier");
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById("devis");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePhotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (
      selected.length > MAX_PHOTOS ||
      selected.some((f) => !ALLOWED_PHOTO_TYPES.has(f.type) || f.size > MAX_PHOTO_BYTES)
    ) {
      setError("Maximum 5 images JPG, PNG ou WebP de 10 Mo chacune.");
      setPhotos([]);
      e.target.value = "";
      return;
    }
    setError("");
    setPhotos(selected);
  };

  const validateStep1 = (): boolean => {
    const errors: FieldErrors = {};
    if (!city) errors["ps-city"] = "Veuillez sélectionner la ville du logement ou des locaux.";
    if (isBusiness && !company.trim()) {
      errors["ps-company"] = "Veuillez indiquer le nom de l’entreprise ou du syndic.";
    }
    if (!kind) errors["ps-kind"] = "Veuillez sélectionner la nature du sinistre.";
    if (!safety) {
      errors["ps-safety"] = "Veuillez préciser si le danger est écarté et les lieux sécurisés.";
    }
    if (!property) errors["ps-property"] = "Veuillez préciser le type de logement ou de locaux.";
    if (!description.trim()) {
      errors["ps-description"] = "Veuillez décrire brièvement les zones touchées par le sinistre.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, [
        "ps-city",
        "ps-company",
        "ps-kind",
        "ps-safety",
        "ps-property",
        "ps-description",
      ]);
      return false;
    }
    setError("");
    return true;
  };

  const handleNext = () => {
    markStarted();
    if (validateStep1()) {
      setStep(2);
      scrollToForm();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleNext();
      return;
    }

    const errors: FieldErrors = {};
    if (!contact.trim()) errors["ps-contact"] = "Veuillez indiquer votre nom complet.";
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phone);
    if (!phone.trim() || !isValidPhone(fullPhone)) {
      errors["ps-phone"] =
        "Veuillez saisir un numéro de téléphone marocain ou international valide.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["ps-contact", "ps-phone"]);
      return;
    }
    setError("");

    setSubmitting(true);
    try {
      let attachmentIds: string[] = [];
      if (photos.length > 0) {
        const uploaded = await uploadPublicAttachments(photos, "post_sinistre");
        attachmentIds = uploaded.map((u) => u.id);
      }

      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `psb2c-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      // Routage CRM strict selon le profil choisi (AM25)
      const resolvedSegment: "entreprise" | "particulier" = isBusiness
        ? "entreprise"
        : "particulier";

      const res = await createDemande({
        service: "Post-sinistre",
        segment: resolvedSegment,
        audience: resolvedSegment,
        client_nom: contact.trim(),
        client_entity: isBusiness ? company.trim() : null,
        client_phone: normalizePhone(fullPhone),
        client_email: email.trim() || null,
        client_ville: city,
        client_quartier: district.trim() || null,
        date_intervention: date || null,
        is_devis: true,
        prix: null,
        idempotency_key: idempotencyKeyRef.current,
        attachment_ids: attachmentIds,
        formulaire_data: {
          service_code: isBusiness ? "post_sinistre_b2b" : "post_sinistre_b2c",
          source_url: "/services/particulier/menage-post-sinistre",
          audience_selected: resolvedSegment,
          city,
          company: isBusiness ? company.trim() : null,
          sinistre_kind: kind,
          safety_status: safety,
          safety_label: SAFETY_LABELS[safety] || safety,
          property_type: property,
          surface_m2: surface ? Number(surface) : null,
          description: description.trim(),
          access_constraints: access.trim() || null,
          desired_date: date || null,
          attachments_count: attachmentIds.length,
        },
      });

      setSubmittedRef(res?.id ? `PS-${res.id}` : "Confirmée");
      idempotencyKeyRef.current = null;
      scrollToForm();
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : `Votre demande n’a pas pu être envoyée pour le moment. Veuillez réessayer ou nous contacter au ${phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setStep(1);
    setAudience("private");
    setCity("");
    setCompany("");
    setKind("");
    setSafety("");
    setProperty("");
    setSurface("");
    setDescription("");
    setAccess("");
    setDate("");
    setPhotos([]);
    setContact("");
    setPhone("");
    setEmail("");
    setDistrict("");
    setError("");
    idempotencyKeyRef.current = null;
  };

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        <section className="hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">Particuliers et entreprises • Casablanca · Rabat · Marrakech</span>
              <h1>Nettoyage après sinistre : retrouvez un espace propre</h1>
              <p className="lead">
                Après un dégât des eaux, un incendie ou des intempéries, notre équipe étudie votre
                situation pour proposer une remise en propreté adaptée, lorsque les conditions le
                permettent.
              </p>

              <div className="selling">
                <span>Étude au cas par cas</span>
                <span>Locaux sécurisés</span>
                <span>Sur devis</span>
              </div>

              <a className="btn" href="#devis">
                Demander une évaluation →
              </a>

              <p className="micro rhMicro">
                Pas de réservation immédiate. Délai et faisabilité confirmés après évaluation.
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
                <small>
                  Équipe Agence Ménage • illustration générale, pas une réalisation post-sinistre
                </small>
              </div>
            </div>

            <div className="booking" id="devis" aria-labelledby="formTitle">
              <div className="bookHead">
                <span className="eyebrow">Évaluation préalable · Sur devis</span>
                <h2 id="formTitle">Décrivez votre sinistre</h2>
                <p aria-live="polite" className="micro" id="stepLabel">
                  {submittedRef
                    ? "Demande enregistrée"
                    : step === 1
                      ? "Étape 1 sur 2 — Votre situation"
                      : "Étape 2 sur 2 — Vos coordonnées"}
                </p>
                <div aria-label="Progression de la demande" className="am-stepper">
                  <div className={`am-step ${step === 1 && !submittedRef ? "current" : "done"}`}>
                    <span className="am-step-num">1</span>
                    <span>Votre situation</span>
                  </div>
                  <div className={`am-step-line ${step === 2 || submittedRef ? "done" : ""}`} />
                  <div className={`am-step ${step === 2 || submittedRef ? "current" : ""}`}>
                    <span className="am-step-num">2</span>
                    <span>Vos coordonnées</span>
                  </div>
                </div>
              </div>

              {submittedRef ? (
                <div className="success" role="status" aria-live="polite">
                  <div className="done" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                    <Check size={42} strokeWidth={2} />
                  </div>
                  <h2>Votre demande d’évaluation est enregistrée.</h2>
                  <p>
                    Notre équipe examinera votre demande avant de confirmer la faisabilité et un
                    devis.
                  </p>
                  <button type="button" className="btn secondary" onClick={resetForm}>
                    Nouvelle demande
                  </button>
                </div>
              ) : (
                <form id="sinForm" onSubmit={handleSubmit} noValidate>
                  {step === 1 && (
                    <div className="bookBody" id="step1">
                      <div className="row2">
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="ps-audience">
                            Vous êtes *
                          </label>
                          <select
                            id="ps-audience"
                            className="field"
                            value={audience}
                            onChange={(e) => {
                              markStarted();
                              setAudience(e.target.value as "private" | "business");
                            }}
                            required
                          >
                            <option value="private">Particulier</option>
                            <option value="business">Entreprise</option>
                          </select>
                        </div>
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="ps-city">
                            Ville *
                          </label>
                          <select
                            id="ps-city"
                            className="field"
                            value={city}
                            aria-invalid={fieldErrors["ps-city"] ? "true" : undefined}
                            aria-describedby={fieldErrors["ps-city"] ? "err-ps-city" : undefined}
                            onChange={(e) => {
                              markStarted();
                              setCity(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "ps-city"));
                            }}
                            required
                          >
                            <option value="">Choisir une ville</option>
                            <option value="Casablanca">Casablanca</option>
                            <option value="Rabat">Rabat</option>
                            <option value="Marrakech">Marrakech</option>
                          </select>
                          <FieldErrorText id="err-ps-city" message={fieldErrors["ps-city"]} />
                        </div>
                      </div>

                      {isBusiness && (
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="ps-company">
                            Entreprise *
                          </label>
                          <input
                            id="ps-company"
                            autoComplete="organization"
                            className="field"
                            type="text"
                            value={company}
                            aria-invalid={fieldErrors["ps-company"] ? "true" : undefined}
                            aria-describedby={fieldErrors["ps-company"] ? "err-ps-company" : undefined}
                            onChange={(e) => {
                              setCompany(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "ps-company"));
                            }}
                            required
                          />
                          <FieldErrorText id="err-ps-company" message={fieldErrors["ps-company"]} />
                        </div>
                      )}

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ps-kind">
                          Nature du sinistre *
                        </label>
                        <select
                          id="ps-kind"
                          className="field"
                          value={kind}
                          aria-invalid={fieldErrors["ps-kind"] ? "true" : undefined}
                          aria-describedby={fieldErrors["ps-kind"] ? "err-ps-kind" : undefined}
                          onChange={(e) => {
                            markStarted();
                            setKind(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "ps-kind"));
                          }}
                          required
                        >
                          <option value="">Choisir le type de sinistre</option>
                          <option value="Dégât des eaux / fuite">Dégât des eaux / fuite</option>
                          <option value="Incendie / fumée">Incendie / fumée</option>
                          <option value="Intempéries / inondation">Intempéries / inondation</option>
                          <option value="Autre sinistre">Autre sinistre</option>
                        </select>
                        <FieldErrorText id="err-ps-kind" message={fieldErrors["ps-kind"]} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ps-safety">
                          Les lieux sont-ils sécurisés ? *
                        </label>
                        <select
                          id="ps-safety"
                          className="field"
                          value={safety}
                          aria-invalid={fieldErrors["ps-safety"] ? "true" : undefined}
                          aria-describedby={fieldErrors["ps-safety"] ? "err-ps-safety" : undefined}
                          onChange={(e) => {
                            setSafety(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "ps-safety"));
                          }}
                          required
                        >
                          <option value="">Choisir une réponse</option>
                          <option value="yes">Oui, danger écarté</option>
                          <option value="no">Non, danger encore présent</option>
                          <option value="unknown">Je ne sais pas</option>
                        </select>
                        <FieldErrorText id="err-ps-safety" message={fieldErrors["ps-safety"]} />
                        {showSafetyRisk && (
                          <p className="risk" role="status">
                            Ne pénétrez pas dans les lieux s’ils sont dangereux. Contactez les
                            secours ou les professionnels compétents en cas de danger. Notre équipe
                            ne pourra intervenir qu’après sécurisation. Vous pouvez transmettre une
                            demande d’étude, sans réservation.
                          </p>
                        )}
                      </div>

                      <div className="row2">
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="ps-property">
                            Type de locaux *
                          </label>
                          <select
                            id="ps-property"
                            className="field"
                            value={property}
                            aria-invalid={fieldErrors["ps-property"] ? "true" : undefined}
                            aria-describedby={fieldErrors["ps-property"] ? "err-ps-property" : undefined}
                            onChange={(e) => {
                              setProperty(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "ps-property"));
                            }}
                            required
                          >
                            <option value="">Choisir</option>
                            <option value="Appartement">Appartement</option>
                            <option value="Maison / villa">Maison / villa</option>
                            <option value="Bureaux / cabinet">Bureaux / cabinet</option>
                            <option value="Commerce / showroom">Commerce / showroom</option>
                            <option value="Entrepôt / hangar">Entrepôt / hangar</option>
                            <option value="Hôtel / établissement">Hôtel / établissement</option>
                            <option value="Autre">Autre</option>
                          </select>
                          <FieldErrorText id="err-ps-property" message={fieldErrors["ps-property"]} />
                        </div>
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="ps-surface">
                            Surface touchée (m²)
                          </label>
                          <input
                            id="ps-surface"
                            className="field"
                            type="number"
                            min={1}
                            step={1}
                            value={surface}
                            onChange={(e) => setSurface(e.target.value)}
                            placeholder="Si connue"
                          />
                        </div>
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ps-description">
                          Décrivez les dégâts *
                        </label>
                        <textarea
                          id="ps-description"
                          className="field"
                          rows={3}
                          value={description}
                          aria-invalid={fieldErrors["ps-description"] ? "true" : undefined}
                          aria-describedby={fieldErrors["ps-description"] ? "err-ps-description" : undefined}
                          onChange={(e) => {
                            setDescription(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "ps-description"));
                          }}
                          placeholder="Pièces touchées, résidus, état actuel…"
                          required
                        />
                        <FieldErrorText id="err-ps-description" message={fieldErrors["ps-description"]} />
                      </div>

                      <details className="accordion">
                        <summary>Ajouter des précisions ou des photos (facultatif)</summary>
                        <div className="inside">
                          <div className="fieldset">
                            <label className="fieldlabel" htmlFor="ps-access">
                              Accès et contraintes
                            </label>
                            <input
                              id="ps-access"
                              className="field"
                              type="text"
                              value={access}
                              onChange={(e) => setAccess(e.target.value)}
                              placeholder="Étage, ascenseur, accès véhicule…"
                            />
                          </div>
                          <div className="fieldset">
                            <label className="fieldlabel" htmlFor="ps-date">
                              Date souhaitée
                            </label>
                            <input
                              id="ps-date"
                              className="field"
                              type="date"
                              min={todayISO}
                              value={date}
                              onChange={(e) => setDate(e.target.value)}
                            />
                          </div>
                          <div className="fieldset">
                            <label className="fieldlabel" htmlFor="ps-photos">
                              Photos déjà disponibles
                            </label>
                            <input
                              id="ps-photos"
                              className="field"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              onChange={handlePhotosChange}
                            />
                            <p className="micro">
                              Facultatif : 5 photos JPG, PNG ou WebP de 10 Mo maximum chacune. Ne
                              prenez pas de photos si cela vous expose à un danger.
                              {photos.length > 0 && ` ${photos.length} photo(s) sélectionnée(s).`}
                            </p>
                          </div>
                        </div>
                      </details>

                      {error && (
                        <p className="error" role="alert">
                          {error}
                        </p>
                      )}

                      <button type="button" className="btn full" onClick={handleNext}>
                        Continuer →
                      </button>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="bookBody" id="step2">
                      <button
                        type="button"
                        className="am-help-context"
                        onClick={() => window.dispatchEvent(new Event("am-open-help-dialog"))}
                      >
                        Besoin d’aide ?
                      </button>
                      <button
                        type="button"
                        className="back"
                        onClick={() => {
                          setError("");
                          setStep(1);
                        }}
                      >
                        ← Modifier ma demande
                      </button>

                      <div className="summaryBox" aria-live="polite" style={{ marginBottom: 14 }}>
                        <p>
                          <strong>Profil :</strong> {isBusiness ? "Entreprise" : "Particulier"}
                        </p>
                        <p>
                          <strong>Ville :</strong> {city}
                        </p>
                        <p>
                          <strong>Sinistre :</strong> {kind}
                        </p>
                        <p>
                          <strong>Lieux sécurisés :</strong> {SAFETY_LABELS[safety] || safety}
                        </p>
                        <p>
                          <strong>Locaux :</strong> {property}
                          {surface ? ` · ${surface} m²` : ""}
                        </p>
                        <p>
                          <strong>Photos jointes :</strong> {photos.length} fichier(s)
                        </p>
                        {safety !== "yes" && (
                          <p className="risk" style={{ marginTop: 8 }}>
                            Demande d’étude uniquement — intervention impossible avant sécurisation.
                          </p>
                        )}
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ps-contact">
                          Nom et prénom *
                        </label>
                        <input
                          id="ps-contact"
                          autoComplete="name"
                          className="field"
                          type="text"
                          value={contact}
                          aria-invalid={fieldErrors["ps-contact"] ? "true" : undefined}
                          aria-describedby={fieldErrors["ps-contact"] ? "err-ps-contact" : undefined}
                          onChange={(e) => {
                            setContact(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "ps-contact"));
                          }}
                          required
                        />
                        <FieldErrorText id="err-ps-contact" message={fieldErrors["ps-contact"]} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ps-phone">
                          Téléphone *
                        </label>
                        <div style={{ display: "flex", gap: 6 }}>
                          <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                          <input
                            id="ps-phone"
                            autoComplete="tel"
                            className="field"
                            type="tel"
                            inputMode="tel"
                            dir="ltr"
                            value={phone}
                            aria-invalid={fieldErrors["ps-phone"] ? "true" : undefined}
                            aria-describedby={fieldErrors["ps-phone"] ? "err-ps-phone" : undefined}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "ps-phone"));
                            }}
                            placeholder="06 XX XX XX XX"
                            required
                          />
                        </div>
                        <FieldErrorText id="err-ps-phone" message={fieldErrors["ps-phone"]} />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ps-email">
                          E-mail (facultatif)
                        </label>
                        <input
                          id="ps-email"
                          autoComplete="email"
                          className="field"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ps-district">
                          Quartier / adresse (facultatif)
                        </label>
                        <input
                          id="ps-district"
                          autoComplete="street-address"
                          className="field"
                          type="text"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                        />
                      </div>

                      {error && (
                        <p className="error" role="alert">
                          {error}
                        </p>
                      )}

                      <p className="micro">
                        Vos coordonnées serviront à traiter votre demande d’étude. Aucun prix ni
                        délai n’est garanti avant validation technique.
                      </p>
                      <FormPrivacyNotice variant="devis" className="mb-3" />

                      <button type="submit" className="btn full" disabled={submitting}>
                        {submitting ? "Envoi en cours…" : "Envoyer ma demande d’évaluation"}
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </section>

        <section className="sections white" id="prestations">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Types de sinistres</span>
              <h2>Chaque situation est étudiée individuellement</h2>
            </div>
            <div className="rhGrid four">
              <article className="rhCard">
                <h3>Dégât des eaux</h3>
                <p>
                  Fuites, débordements et infiltrations : évaluation de la nature de l’eau, des
                  résidus et de l’état des surfaces.
                </p>
              </article>
              <article className="rhCard">
                <h3>Incendie et fumées</h3>
                <p>
                  Évaluation préalable des surfaces récupérables et des risques. Aucune
                  décontamination spécialisée promise.
                </p>
              </article>
              <article className="rhCard">
                <h3>Intempéries</h3>
                <p>
                  Boue et salissures après intempéries, uniquement dans des locaux sécurisés et
                  sans contamination dangereuse.
                </p>
              </article>
              <article className="rhCard">
                <h3>Autre sinistre</h3>
                <p>
                  Étude de faisabilité avant toute proposition. Chaque demande peut être acceptée,
                  adaptée ou refusée.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="sections soft">
          <div className="container">
            <div className="heading">
              <h2>Vous représentez une entreprise ?</h2>
              <p>
                Découvrez notre parcours professionnel de remise en propreté des bureaux, commerces
                et autres locaux.
              </p>
              <Link className="btn secondary" href="/services/entreprise/menage-post-sinistre">
                Nettoyage post-sinistre entreprises →
              </Link>
            </div>
          </div>
        </section>

        <section className="sections white" id="inclus">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Périmètre sur devis</span>
              <h2>Ce que nous pouvons étudier</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>Sols et surfaces lavables</h3>
                <p>Nettoyage approfondi des sols, murs lavables et surfaces accessibles selon le devis.</p>
              </article>
              <article className="rhCard">
                <h3>Mobilier récupérable</h3>
                <p>Nettoyage des éléments accessibles et récupérables, sans garantie de restauration.</p>
              </article>
              <article className="rhCard">
                <h3>Sanitaires et vitrages</h3>
                <p>Nettoyage et désinfection courante des sanitaires ; vitrages accessibles.</p>
              </article>
              <article className="rhCard">
                <h3>Résidus non dangereux</h3>
                <p>Enlèvement des salissures et résidus compatibles avec nos moyens.</p>
              </article>
              <article className="rhCard">
                <h3>Équipements spécifiques</h3>
                <p>
                  Aspiration d’eaux résiduelles non contaminées et nettoyage mécanique uniquement si
                  les moyens et la sécurité le permettent.
                </p>
              </article>
              <article className="rhCard">
                <h3>Options sur devis</h3>
                <p>Évacuation de mobilier endommagé et traitement d’odeurs uniquement après étude et accord.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="sections soft" id="exclus">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Limites de notre intervention</span>
              <h2>Ce que nous ne prenons pas en charge</h2>
            </div>
            <div className="rhGrid four">
              <article className="rhCard">
                <h3>Travaux techniques</h3>
                <p>Assèchement du bâtiment, plomberie, électricité, peinture, rénovation et réparation.</p>
              </article>
              <article className="rhCard">
                <h3>Risques spécialisés</h3>
                <p>
                  Décontamination incendie, amiante, produits toxiques, eaux contaminées,
                  moisissures importantes et risques biologiques.
                </p>
              </article>
              <article className="rhCard">
                <h3>Restauration des biens</h3>
                <p>Restauration de mobilier, remise à neuf des revêtements et réparation de dommages.</p>
              </article>
              <article className="rhCard">
                <h3>Situations non couvertes</h3>
                <p>Nettoyage après décès ; aucune intervention en présence d’un danger actif.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="sections white" id="methode">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre méthode</span>
              <h2>De la demande à la réception</h2>
            </div>
            <div className="rhGrid four">
              <article className="rhCard">
                <h3>1. Décrivez votre situation</h3>
                <p>Ville, nature du sinistre, état des lieux, accès et surface si connue.</p>
              </article>
              <article className="rhCard">
                <h3>2. Évaluation de faisabilité</h3>
                <p>Analyse des risques, des moyens disponibles et, si nécessaire, visite technique.</p>
              </article>
              <article className="rhCard">
                <h3>3. Devis personnalisé</h3>
                <p>
                  Périmètre, exclusions, prix et délai proposés avant tout engagement. Acompte de
                  50 % du devis accepté avant intervention.
                </p>
              </article>
              <article className="rhCard">
                <h3>4. Intervention et réception</h3>
                <p>
                  Après accord et sécurisation, intervention selon le périmètre validé, puis contrôle
                  de la prestation et règlement du solde à la réception.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="sections soft" id="faq">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Questions fréquentes</span>
              <h2>Vos questions sur le nettoyage après sinistre</h2>
            </div>
            <div className="faqCols">
              {FAQ_ITEMS.map((item, idx) => (
                <details key={idx}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="seoCta">
          <div className="container">
            <h2>Décrivez votre sinistre à notre équipe.</h2>
            <a className="btn" href="#devis">
              Demander une évaluation →
            </a>
            <a
              className="btn secondary"
              href={phoneHref}
              onClick={() => trackPhoneClick("post_sinistre_b2c_bottom")}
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
