"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import "@/styles/base.css";
import "@/styles/b2b.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import B2bReferences from "@/components/B2bReferences";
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

export default function NettoyageUrgenceEntrepriseClient() {
  const { config } = useSiteConfig();
  const phoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const todayISO = useMemo(() => getTodayCasablancaISO(), []);

  const [step, setStep] = useState<1 | 2>(1);
  const [audience, setAudience] = useState<"business" | "private">("business");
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
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  const isBusiness = audience === "business";
  const showSafetyRisk = safety === "no" || safety === "unknown";

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackBookingStart("post_sinistre_b2b", isBusiness ? "entreprise" : "particulier");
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

  const handleNext = () => {
    setError("");
    if (!city) {
      setError("Veuillez choisir une ville.");
      return;
    }
    if (isBusiness && !company.trim()) {
      setError("Veuillez renseigner le nom de votre entreprise.");
      return;
    }
    if (!kind) {
      setError("Veuillez indiquer la nature du sinistre.");
      return;
    }
    if (!safety) {
      setError("Veuillez indiquer si les lieux sont sécurisés.");
      return;
    }
    if (!property) {
      setError("Veuillez sélectionner le type de locaux.");
      return;
    }
    if (!description.trim()) {
      setError("Veuillez décrire les dégâts constatés.");
      return;
    }
    if (date && date < todayISO) {
      setError("La date souhaitée ne peut pas être dans le passé.");
      return;
    }
    setStep(2);
    scrollToForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleNext();
      return;
    }
    setError("");
    if (!contact.trim()) {
      setError("Veuillez renseigner votre nom et prénom.");
      return;
    }
    if (!isValidPhone(phone)) {
      setError("Veuillez saisir un numéro de téléphone valide.");
      return;
    }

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
            : `psb2b-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      // Routage CRM strict selon l'audience RÉELLE choisie dans le formulaire (AM25)
      const resolvedSegment: "entreprise" | "particulier" = isBusiness
        ? "entreprise"
        : "particulier";

      const res = await createDemande({
        service: "Post-sinistre",
        segment: resolvedSegment,
        audience: resolvedSegment,
        client_nom: contact.trim(),
        client_entity: isBusiness ? company.trim() : null,
        client_phone: normalizePhone(phone),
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
          source_url: "/services/entreprise/menage-post-sinistre",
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
    setAudience("business");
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
  };

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        {/* 1. HERO + FORMULAIRE ÉVALUATION POST-SINISTRE B2B */}
        <section className="hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">Entreprises • Casablanca · Rabat · Marrakech</span>
              <h1>Nettoyage après sinistre de vos locaux professionnels</h1>
              <p className="lead">
                Après un incident dans vos locaux, nous étudions les moyens nécessaires à la remise
                en propreté des zones récupérables, selon vos contraintes d’activité.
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
                <img
                  alt="Intervenante Agence Ménage en tenue professionnelle"
                  src="/assets/embedded/30c8d403a78447488dd6.jpg"
                />
                <small>
                  Équipe Agence Ménage • illustration générale, pas une réalisation post-sinistre
                </small>
              </div>
            </div>

            <div className="booking" id="devis">
              <div className="bookHead">
                <span className="eyebrow">Évaluation préalable · Sur devis</span>
                <h2>Décrivez votre sinistre</h2>
                <p aria-live="polite" className="micro">
                  {submittedRef
                    ? "Demande enregistrée"
                    : step === 1
                      ? "Étape 1 sur 2 — Votre situation"
                      : "Étape 2 sur 2 — Vos coordonnées"}
                </p>
                <div aria-hidden="true" className="progress">
                  <span className="on" />
                  <span className={step === 2 || submittedRef ? "on" : ""} />
                </div>
              </div>

              {submittedRef ? (
                <div className="success" role="status">
                  <div className="done">✓</div>
                  <h2>Votre demande d’évaluation est enregistrée.</h2>
                  <p>
                    Notre équipe examine votre demande avant de confirmer la faisabilité, le délai et
                    le devis.
                  </p>
                  <button className="btn secondary" type="button" onClick={resetForm}>
                    Nouvelle demande
                  </button>
                </div>
              ) : (
                <form id="sinForm" onSubmit={handleSubmit} noValidate>
                  {step === 1 ? (
                    <div className="bookBody" id="step1">
                      <div className="row2">
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="audience">
                            Vous êtes *
                          </label>
                          <select
                            className="field"
                            id="audience"
                            value={audience}
                            onChange={(e) => {
                              markStarted();
                              setAudience(e.target.value as "business" | "private");
                            }}
                            required
                          >
                            <option value="private">Particulier</option>
                            <option value="business">Entreprise</option>
                          </select>
                        </div>
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="city">
                            Ville *
                          </label>
                          <select
                            className="field"
                            id="city"
                            value={city}
                            onChange={(e) => {
                              markStarted();
                              setCity(e.target.value);
                            }}
                            required
                          >
                            <option value="">Choisir une ville</option>
                            <option>Casablanca</option>
                            <option>Rabat</option>
                            <option>Marrakech</option>
                          </select>
                        </div>
                      </div>

                      {isBusiness && (
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="company">
                            Entreprise *
                          </label>
                          <input
                            autoComplete="organization"
                            className="field"
                            id="company"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            required
                          />
                        </div>
                      )}

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="kind">
                          Nature du sinistre *
                        </label>
                        <select
                          className="field"
                          id="kind"
                          value={kind}
                          onChange={(e) => setKind(e.target.value)}
                          required
                        >
                          <option value="">Choisir le type de sinistre</option>
                          <option>Dégât des eaux / fuite</option>
                          <option>Incendie / fumée</option>
                          <option>Intempéries / inondation</option>
                          <option>Autre sinistre</option>
                        </select>
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="safety">
                          Les lieux sont-ils sécurisés ? *
                        </label>
                        <select
                          className="field"
                          id="safety"
                          value={safety}
                          onChange={(e) => setSafety(e.target.value)}
                          required
                        >
                          <option value="">Choisir une réponse</option>
                          <option value="yes">Oui, danger écarté</option>
                          <option value="no">Non, danger encore présent</option>
                          <option value="unknown">Je ne sais pas</option>
                        </select>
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
                          <label className="fieldlabel" htmlFor="property">
                            Type de locaux *
                          </label>
                          <select
                            className="field"
                            id="property"
                            value={property}
                            onChange={(e) => setProperty(e.target.value)}
                            required
                          >
                            <option value="">Choisir</option>
                            <option>Appartement</option>
                            <option>Maison / villa</option>
                            <option>Bureaux / cabinet</option>
                            <option>Commerce / showroom</option>
                            <option>Entrepôt / hangar</option>
                            <option>Hôtel / établissement</option>
                            <option>Autre</option>
                          </select>
                        </div>
                        <div className="fieldset">
                          <label className="fieldlabel" htmlFor="surface">
                            Surface touchée (m²)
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
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="description">
                          Décrivez les dégâts *
                        </label>
                        <textarea
                          className="field"
                          id="description"
                          placeholder="Pièces touchées, résidus, état actuel…"
                          rows={3}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          required
                        />
                      </div>

                      <details className="accordion">
                        <summary>Ajouter des précisions ou des photos (facultatif)</summary>
                        <div className="inside">
                          <div className="fieldset">
                            <label className="fieldlabel" htmlFor="access">
                              Accès et contraintes
                            </label>
                            <input
                              className="field"
                              id="access"
                              placeholder="Étage, ascenseur, accès véhicule…"
                              value={access}
                              onChange={(e) => setAccess(e.target.value)}
                            />
                          </div>
                          <div className="fieldset">
                            <label className="fieldlabel" htmlFor="date">
                              Date souhaitée
                            </label>
                            <input
                              className="field"
                              id="date"
                              type="date"
                              min={todayISO}
                              value={date}
                              onChange={(e) => setDate(e.target.value)}
                            />
                          </div>
                          <div className="fieldset" style={{ marginBottom: 0 }}>
                            <label className="fieldlabel" htmlFor="photos">
                              Photos déjà disponibles
                            </label>
                            <input
                              accept="image/jpeg,image/png,image/webp"
                              className="field"
                              id="photos"
                              multiple
                              type="file"
                              onChange={handlePhotosChange}
                            />
                            <p className="micro" style={{ marginTop: 6, marginBottom: 0 }}>
                              Facultatif : 5 photos JPG, PNG ou WebP de 10 Mo maximum chacune. Ne
                              prenez pas de photos si cela vous expose à un danger.
                              {photos.length > 0 && ` — ${photos.length} photo(s) sélectionnée(s).`}
                            </p>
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
                        <p>Client : {isBusiness ? "Entreprise" : "Particulier"}</p>
                        {isBusiness && <p>Entreprise : {company}</p>}
                        <p>Ville : {city}</p>
                        <p>Sinistre : {kind}</p>
                        <p>Sécurité : {SAFETY_LABELS[safety] || safety}</p>
                        <p>Locaux : {property}</p>
                        <p>Surface : {surface ? `${surface} m²` : "À préciser"}</p>
                        <p>Photos : {photos.length} fichier(s)</p>
                        <strong>Étude au cas par cas · Sur devis</strong>
                        {safety !== "yes" && (
                          <p className="risk" style={{ marginTop: 8 }}>
                            Intervention impossible avant sécurisation des lieux.
                          </p>
                        )}
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="contact">
                          Nom et prénom *
                        </label>
                        <input
                          autoComplete="name"
                          className="field"
                          id="contact"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          required
                        />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="phone">
                          Téléphone *
                        </label>
                        <input
                          autoComplete="tel"
                          className="field"
                          id="phone"
                          placeholder="06… ou +212…"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                        />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="email">
                          E-mail (facultatif)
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
                        <label className="fieldlabel" htmlFor="district">
                          Quartier / adresse (facultatif)
                        </label>
                        <input
                          autoComplete="street-address"
                          className="field"
                          id="district"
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
                      <p className="am-privacy-notice">
                        Vos informations servent à traiter votre demande.{" "}
                        <Link href="/confidentialite">Confidentialité</Link> ·{" "}
                        <Link href="/conditions-generales">Conditions générales</Link>.
                      </p>

                      <button className="btn full" type="submit" disabled={submitting}>
                        {submitting ? "Envoi en cours…" : "Envoyer ma demande d’évaluation"}
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </section>

        {/* TYPES DE SINISTRES */}
        <section className="sections white" id="prestations">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Types de sinistres</span>
              <h2>Chaque situation est étudiée individuellement</h2>
            </div>
            <div className="rhGrid">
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

        {/* RÉFÉRENCES */}
        <B2bReferences />

        {/* SECTEURS PRO */}
        <section className="sections soft" id="secteurs">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos secteurs d’intervention</span>
              <h2>Des locaux professionnels aux besoins différents</h2>
            </div>
            <div className="rhGrid">
              <article className="rhCard">
                <h3>Bureaux et professions libérales</h3>
                <p>PME, cabinets d’avocats, comptables, espaces administratifs.</p>
              </article>
              <article className="rhCard">
                <h3>Santé</h3>
                <p>
                  Cabinets médicaux, cliniques : zones non techniques seulement, selon protocoles
                  et faisabilité.
                </p>
              </article>
              <article className="rhCard">
                <h3>Commerce et automobile</h3>
                <p>Magasins, showrooms et concessions.</p>
              </article>
              <article className="rhCard">
                <h3>Logistique et industrie</h3>
                <p>Hangars, entrepôts et locaux sociaux, hors contamination industrielle.</p>
              </article>
              <article className="rhCard">
                <h3>Hôtellerie</h3>
                <p>Hôtels, riads et résidences : étude des zones touchées.</p>
              </article>
              <article className="rhCard">
                <h3>Immobilier et éducation</h3>
                <p>Immeubles, parties communes, écoles et centres de formation.</p>
              </article>
            </div>
          </div>
        </section>

        {/* PÉRIMÈTRE SUR DEVIS */}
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
                <p>
                  Évacuation de mobilier endommagé et traitement d’odeurs uniquement après étude et
                  accord.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* LIMITES */}
        <section className="sections soft" id="exclus">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Limites de notre intervention</span>
              <h2>Ce que nous ne prenons pas en charge</h2>
            </div>
            <div className="rhGrid">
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

        {/* MÉTHODE */}
        <section className="sections white" id="methode">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Notre méthode</span>
              <h2>De la demande à la réception</h2>
            </div>
            <div className="rhGrid">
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
                <p>Périmètre, exclusions, prix et délai proposés avant tout engagement.</p>
              </article>
              <article className="rhCard">
                <h3>4. Intervention et réception</h3>
                <p>
                  Après accord et sécurisation, intervention selon le périmètre validé, puis contrôle
                  de la prestation.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="sections soft" id="faq">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Questions fréquentes</span>
              <h2>Vos questions sur le nettoyage après sinistre</h2>
            </div>
            <div className="faqCols">
              <details>
                <summary>Quel est le prix d’un nettoyage après sinistre ?</summary>
                <p>Chaque demande est étudiée au cas par cas. Aucun prix d’appel ni minimum public.</p>
              </details>
              <details>
                <summary>Intervenez-vous en urgence 24h/24 ?</summary>
                <p>
                  Non, nous n’assurons pas de permanence 24h/24. Nous vous rappelons pour évaluer
                  la situation, puis nous vous donnons un délai d’intervention.
                </p>
              </details>
              <details>
                <summary>Dans quelles villes intervenez-vous ?</summary>
                <p>Casablanca, Rabat et Marrakech, sous réserve de la faisabilité et de la disponibilité.</p>
              </details>
              <details>
                <summary>Puis-je demander un devis si les lieux ne sont pas sécurisés ?</summary>
                <p>
                  Oui pour une étude uniquement. Ne vous exposez pas à un danger ; l’intervention
                  exige la sécurisation préalable.
                </p>
              </details>
              <details>
                <summary>Nettoyez-vous après un incendie ?</summary>
                <p>Une évaluation est indispensable. Nous ne promettons pas de décontamination spécialisée.</p>
              </details>
              <details>
                <summary>Faites-vous l’assèchement technique ?</summary>
                <p>Non. Nous étudions uniquement les prestations de remise en propreté compatibles avec nos moyens.</p>
              </details>
              <details>
                <summary>Dois-je envoyer des photos ?</summary>
                <p>Non. Elles facilitent l’étude si elles sont déjà disponibles et peuvent être transmises en sécurité.</p>
              </details>
              <details>
                <summary>Une visite technique est-elle obligatoire ?</summary>
                <p>Non systématiquement. Elle dépend de la nature du sinistre, de l’accès et de la complexité.</p>
              </details>
              <details>
                <summary>Le devis garantit-il un résultat de remise à neuf ?</summary>
                <p>
                  Non. Le périmètre porte sur la remise en propreté des surfaces récupérables, pas
                  sur la réparation des dommages.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="seoCta">
          <div className="container">
            <h2>Décrivez votre sinistre à notre équipe.</h2>
            <a className="btn" href="#devis">
              Demander une évaluation →
            </a>
            <a
              className="btn secondary"
              href={phoneHref}
              onClick={() => trackPhoneClick("post_sinistre_b2b_bottom_cta")}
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
