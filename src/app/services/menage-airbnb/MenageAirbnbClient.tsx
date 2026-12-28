"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import "@/styles/base.css";
import "@/styles/airbnb.css";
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
import { createContactLead } from "@/lib/api";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { trackBookingStart, trackWhatsappClick } from "@/lib/analytics";

type AirbnbCity = "Casablanca" | "Rabat" | "Marrakech";

const AIRBNB_CITIES: AirbnbCity[] = ["Casablanca", "Rabat", "Marrakech"];

interface AirbnbRateRow {
  label: string;
  cleaners: number;
  hostBase: number;
  conciergeBase: number;
}

const AIRBNB_BASE_RATES: readonly AirbnbRateRow[] = [
  { label: "Studio / 1 chambre", cleaners: 1, hostBase: 180, conciergeBase: 130 },
  { label: "2 chambres", cleaners: 1, hostBase: 210, conciergeBase: 160 },
  { label: "3 chambres", cleaners: 1, hostBase: 240, conciergeBase: 190 },
  { label: "4 chambres", cleaners: 1, hostBase: 270, conciergeBase: 220 },
  { label: "5 chambres", cleaners: 1, hostBase: 300, conciergeBase: 250 },
  { label: "Villa / Riad", cleaners: 2, hostBase: 400, conciergeBase: 300 },
] as const;

const MARRAKECH_SURCHARGE_PER_CLEANER = 50;

function getAirbnbRatesForCity(city: AirbnbCity) {
  return AIRBNB_BASE_RATES.map((row) => {
    const surcharge = city === "Marrakech" ? MARRAKECH_SURCHARGE_PER_CLEANER * row.cleaners : 0;
    return {
      ...row,
      hostPrice: row.hostBase + surcharge,
      conciergePrice: row.conciergeBase + surcharge,
    };
  });
}

const CITY_INFO: Record<AirbnbCity, { banner: string; zoneNote: string }> = {
  Casablanca: {
    banner:
      "Vous consultez les tarifs et services pour Casablanca — toutes les options (vidéo, matériel, linge et packs réassort) sont disponibles.",
    zoneNote:
      "Zone éloignée : +50 DH (HT pour les professionnels / conciergeries) — Bouskoura, Dar Bouazza, Mansouria, Almaz, Sidi Rahal, Benslimane, Mohammédia, Ville Verte et zones assimilées.",
  },
  Rabat: {
    banner:
      "Vous consultez les tarifs et services pour Rabat — ménage, vidéo avant/après et produits/matériel disponibles. Linge et réassort non disponibles.",
    zoneNote:
      "Zone éloignée : +50 DH (HT pour les professionnels / conciergeries) — Témara au-delà du centre, Harhoura, Skhirat, Tamesna, Bouknadel, Aïn Aouda, Sidi Yahya Zaër, Mers El Kheir et zones assimilées.",
  },
  Marrakech: {
    banner:
      "Vous consultez les tarifs et services pour Marrakech — ménage opérationnel (50 DH/intervenante/passage inclus ; villa/riad +100 DH inclus ; sans linge ni réassort).",
    zoneNote:
      "Tarifs Marrakech : 50 DH/intervenante/passage inclus dans la grille ci-dessus ; villa/riad +100 DH inclus (2 intervenantes). Sans linge ni réassort ; tarifs conciergeries indiqués en DH HT.",
  },
};

function newUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `am_bnb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function MenageAirbnbClient() {
  const { config } = useSiteConfig();
  const bookingRef = useRef<HTMLDivElement>(null);

  // Onglet ville informatif (séparé des cases du formulaire)
  const [tariffCity, setTariffCity] = useState<AirbnbCity>("Casablanca");

  // Formulaire 2 étapes
  const [step, setStep] = useState<1 | 2>(1);
  const [cities, setCities] = useState<AirbnbCity[]>(["Casablanca"]);
  const [count, setCount] = useState("");
  const [rotations, setRotations] = useState("");

  // Étape 2
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [err1, setErr1] = useState("");
  const [err2, setErr2] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => newUuid());
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const parsedCount = parseInt(count, 10);
  const isConciergerie = Number.isFinite(parsedCount) && parsedCount >= 3;
  const hasMarrakech = cities.includes("Marrakech");
  const hasCasaOrRabat = cities.includes("Casablanca") || cities.includes("Rabat");
  const isMarrakechOnly = hasMarrakech && !hasCasaOrRabat;
  const isMixedWithMarrakech = hasMarrakech && hasCasaOrRabat;
  const displayedRates = getAirbnbRatesForCity(tariffCity);
  const tariffCityHostStart = tariffCity === "Marrakech" ? 230 : 180;
  const tariffCityConciergeStart = tariffCity === "Marrakech" ? 180 : 130;

  const selectedCitySummary =
    cities.length === 0
      ? "Casablanca et Rabat"
      : cities.length === 1
      ? cities[0]
      : cities.join(" & ");

  const heroHostPrice = isMarrakechOnly
    ? "230 DH"
    : isMixedWithMarrakech
    ? "180 / 230 DH"
    : "180 DH";
  const heroHostMeta = isMarrakechOnly
    ? "dès / rotation · Marrakech"
    : isMixedWithMarrakech
    ? "Casa & Rabat dès 180 DH · Marrakech dès 230 DH"
    : `dès / rotation · ${selectedCitySummary}`;

  const heroConciergePrice = isMarrakechOnly
    ? "180 DH HT"
    : isMixedWithMarrakech
    ? "130 / 180 DH HT"
    : "130 DH HT";
  const heroConciergeMeta = isMarrakechOnly
    ? "dès / rotation · Marrakech"
    : isMixedWithMarrakech
    ? "Casa & Rabat dès 130 DH HT · Marrakech dès 180 DH HT"
    : `dès / rotation · ${selectedCitySummary}`;

  const offerHint = !count.trim()
    ? isMarrakechOnly
      ? "Marrakech : Hôte (1–2 biens) dès 230 DH · Conciergerie (3+ biens) dès 180 DH HT."
      : isMixedWithMarrakech
      ? "Casa & Rabat : dès 180 DH (Hôte) / 130 DH HT (Conciergerie) · Marrakech : dès 230 DH / 180 DH HT."
      : "Casablanca & Rabat : Hôte (1–2 biens) dès 180 DH · Conciergerie (3+ biens) dès 130 DH HT."
    : isConciergerie
    ? isMixedWithMarrakech
      ? `Offre Conciergerie applicable (${parsedCount} logements · Casa/Rabat dès 130 DH HT, Marrakech dès 180 DH HT / rotation).`
      : `Offre Conciergerie applicable (${parsedCount} logements · dès ${isMarrakechOnly ? 180 : 130} DH HT / rotation · ${selectedCitySummary}).`
    : isMixedWithMarrakech
    ? `Offre Hôte applicable (${parsedCount || 1} logement${parsedCount > 1 ? "s" : ""} · Casa/Rabat dès 180 DH, Marrakech dès 230 DH / rotation).`
    : `Offre Hôte applicable (${parsedCount || 1} logement${parsedCount > 1 ? "s" : ""} · dès ${isMarrakechOnly ? 230 : 180} DH / rotation · ${selectedCitySummary}).`;

  const toggleCity = (c: AirbnbCity) => {
    setCities((prev) => {
      const next = prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c];
      if (!prev.includes(c)) {
        setTariffCity(c);
      } else if (next.length > 0 && !next.includes(tariffCity)) {
        setTariffCity(next[0]);
      }
      return next;
    });
  };

  const handleNext = () => {
    const errors: FieldErrors = {};
    if (cities.length === 0) {
      errors["bnb-cities"] = "Veuillez sélectionner au moins une ville d'intervention.";
    }
    if (!Number.isFinite(parsedCount) || parsedCount < 1) {
      errors["bnb-count"] = "Veuillez indiquer le nombre de logements à confier (minimum 1).";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErr1(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["bnb-cities", "bnb-count"]);
      return;
    }
    setErr1("");
    trackBookingStart("menage-airbnb", isConciergerie ? "pro" : "part");
    setStep(2);
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: FieldErrors = {};
    if (!company.trim()) {
      errors["bnb-company"] = "Veuillez renseigner le nom de votre conciergerie ou propriétaire.";
    }
    if (!contact.trim()) {
      errors["bnb-contact"] = "Veuillez renseigner votre nom et prénom.";
    }
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phoneNumber);
    if (!phoneNumber.trim()) {
      errors["bnb-phone"] = "Veuillez renseigner votre numéro de téléphone.";
    } else if (!isValidPhone(fullPhone)) {
      errors["bnb-phone"] =
        "Veuillez saisir un numéro de téléphone valide (marocain ou international avec indicatif).";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErr2(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["bnb-company", "bnb-contact", "bnb-phone"]);
      return;
    }
    setErr2("");

    setIsSubmitting(true);
    try {
      const summaryLines = [
        `Profil : ${isConciergerie ? "Conciergerie (3+ biens)" : "Hôte (1–2 biens)"}`,
        `Villes demandées : ${cities.join(", ")}`,
        `Nombre de logements : ${parsedCount}`,
        rotations.trim() ? `Rotations mensuelles estimées : ${rotations.trim()}` : null,
        notes.trim() ? `Précisions : ${notes.trim()}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const result = await createContactLead({
        segment: isConciergerie ? "entreprise" : "particulier",
        channel: "airbnb_form",
        entity_name: company.trim(),
        contact_name: contact.trim(),
        phone: fullPhone,
        email: email.trim() || undefined,
        city: cities.join(", "),
        service: "Ménage Airbnb",
        notes: summaryLines,
        source_page: "/services/menage-airbnb",
        idempotency_key: idempotencyKey,
      });

      setSubmittedId(result.id);
    } catch (err) {
      setErr2(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer votre demande pour le moment. Vos informations restent conservées."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setSubmittedId(null);
    setStep(1);
    setCompany("");
    setContact("");
    setPhoneNumber("");
    setEmail("");
    setNotes("");
    setErr1("");
    setErr2("");
    setIdempotencyKey(newUuid());
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waConfirmHref = createWhatsAppLink(
    waNumber,
    submittedId
      ? `Bonjour Agence Ménage, je viens d'envoyer une demande Airbnb (${parsedCount} bien(s) sur ${cities.join(", ")}).`
      : "Bonjour Agence Ménage, je souhaite des informations sur le ménage Airbnb."
  );

  return (
    <div className="rc3-page rc3-bnb">
      <Header />

      <main id="main-content" style={{ flex: 1 }}>
        <div id="haut" />
        {/* HERO + FORM */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="pill">HÔTES · CONCIERGERIES · LOCATIONS SAISONNIÈRES</span>
              <h1>Ménage Airbnb : vos logements prêts pour chaque voyageur.</h1>
              <p className="lead">
                Vous gérez vos réservations. Nous prenons soin de vos logements entre deux séjours,
                avec un service adapté à chaque bien. Déjà 25 conciergeries clientes et 75 logements
                entretenus.
              </p>

              <div className="air-prices" aria-live="polite">
                <div>
                  <small>Hôte · 1 à 2 biens</small>
                  <strong>{heroHostPrice}</strong>
                  <small>{heroHostMeta}</small>
                </div>
                <div>
                  <small>Conciergerie · 3 biens et +</small>
                  <strong>{heroConciergePrice}</strong>
                  <small>{heroConciergeMeta}</small>
                </div>
              </div>

              <a className="mobile-tariffs" href="#tarifs">
                Voir les tarifs et services par ville →
              </a>

              <div className="hero-actions">
                <a className="btn" href="#reservation">
                  Être recontacté
                </a>
                <a className="btn outline" href="#tarifs">
                  Voir les tarifs
                </a>
              </div>
            </div>

            <div className="hero-booking" id="reservation" ref={bookingRef}>
              <div className="booking-card">
                <div className="booking-heading">
                  <span className="label">Parlons de vos logements</span>
                  <h2>
                    {submittedId
                      ? "Demande enregistrée"
                      : "Votre chargé de compte"}
                  </h2>
                  <p className="muted">
                    Une seule demande pour tous vos biens. Aucune option à configurer en ligne.
                  </p>
                  <div className="progress">
                    <div className={`prog-step ${step === 1 && !submittedId ? "current" : "done"}`}>
                      <span className="ball">1</span> Vos logements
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
                    <h2>Demande transmise</h2>
                    <p>
                      Un chargé de compte vous contacte rapidement pour définir vos besoins par
                      logement sur {cities.join(", ")}.
                    </p>
                    <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>
                      <a
                        href={waConfirmHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackWhatsappClick(
                            "airbnb_confirmation",
                            isConciergerie ? "entreprise" : "particulier"
                          )
                        }
                        className="btn"
                        style={{ background: "#1fa855" }}
                      >
                        Écrire sur WhatsApp
                      </a>
                      <button type="button" className="btn outline" onClick={handleRestart}>
                        Nouvelle demande
                      </button>
                    </div>
                  </div>
                ) : (
                  <form className="booking-body" onSubmit={handleSubmit} noValidate>
                    {step === 1 ? (
                      <div>
                        <fieldset className="form-section" style={{ border: 0, padding: 0 }}>
                          <legend className="field-label">Ville(s) d’intervention *</legend>
                          <div id="bnb-cities" tabIndex={-1} className="city-check">
                            {AIRBNB_CITIES.map((c) => (
                              <label key={c}>
                                <input
                                  type="checkbox"
                                  checked={cities.includes(c)}
                                  onChange={() => {
                                    toggleCity(c);
                                    setFieldErrors((p) => clearFieldErrorKey(p, "bnb-cities"));
                                  }}
                                />{" "}
                                {c}
                              </label>
                            ))}
                          </div>
                          <FieldErrorText id="err-bnb-cities" message={fieldErrors["bnb-cities"]} />
                        </fieldset>

                        <div className="form-section">
                          <label className="field-label" htmlFor="bnb-count">
                            Nombre de logements à confier *
                          </label>
                          <input
                            id="bnb-count"
                            className="field"
                            type="number"
                            min={1}
                            step={1}
                            value={count}
                            aria-invalid={fieldErrors["bnb-count"] ? "true" : undefined}
                            aria-describedby={fieldErrors["bnb-count"] ? "err-bnb-count" : undefined}
                            onChange={(e) => {
                              setCount(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "bnb-count"));
                            }}
                            placeholder="Ex. 5"
                          />
                          <FieldErrorText id="err-bnb-count" message={fieldErrors["bnb-count"]} />
                          <p className="hint">{offerHint}</p>
                        </div>

                        <div className="form-section">
                          <label className="field-label" htmlFor="bnb-rotations">
                            Rotations mensuelles estimées (facultatif)
                          </label>
                          <input
                            id="bnb-rotations"
                            className="field"
                            type="number"
                            min={0}
                            step={1}
                            value={rotations}
                            onChange={(e) => setRotations(e.target.value)}
                            placeholder="Ex. 30"
                          />
                        </div>

                        {err1 && (
                          <p className="error-text" role="alert">
                            {err1}
                          </p>
                        )}

                        <button type="button" className="btn full" onClick={handleNext}>
                          Continuer →
                        </button>
                      </div>
                    ) : (
                      <div>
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
                          <label className="field-label" htmlFor="bnb-company">
                            Nom de la conciergerie ou du propriétaire *
                          </label>
                          <input
                            id="bnb-company"
                            className="field"
                            autoComplete="organization"
                            value={company}
                            aria-invalid={fieldErrors["bnb-company"] ? "true" : undefined}
                            aria-describedby={fieldErrors["bnb-company"] ? "err-bnb-company" : undefined}
                            onChange={(e) => {
                              setCompany(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "bnb-company"));
                            }}
                          />
                          <FieldErrorText id="err-bnb-company" message={fieldErrors["bnb-company"]} />
                        </div>

                        <div className="form-section">
                          <label className="field-label" htmlFor="bnb-contact">
                            Nom et prénom du contact *
                          </label>
                          <input
                            id="bnb-contact"
                            className="field"
                            autoComplete="name"
                            value={contact}
                            aria-invalid={fieldErrors["bnb-contact"] ? "true" : undefined}
                            aria-describedby={fieldErrors["bnb-contact"] ? "err-bnb-contact" : undefined}
                            onChange={(e) => {
                              setContact(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "bnb-contact"));
                            }}
                          />
                          <FieldErrorText id="err-bnb-contact" message={fieldErrors["bnb-contact"]} />
                        </div>

                        <div className="form-section">
                          <label className="field-label" htmlFor="bnb-phone">
                            Téléphone / WhatsApp *
                          </label>
                          <div style={{ display: "flex", gap: 6 }}>
                            <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                            <input
                              id="bnb-phone"
                              type="tel"
                              autoComplete="tel"
                              className="field"
                              value={phoneNumber}
                              aria-invalid={fieldErrors["bnb-phone"] ? "true" : undefined}
                              aria-describedby={fieldErrors["bnb-phone"] ? "err-bnb-phone" : undefined}
                              onChange={(e) => {
                                setPhoneNumber(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "bnb-phone"));
                              }}
                              placeholder="06 XX XX XX XX"
                            />
                          </div>
                          <FieldErrorText id="err-bnb-phone" message={fieldErrors["bnb-phone"]} />
                        </div>

                        <div className="form-section">
                          <label className="field-label" htmlFor="bnb-email">
                            E-mail (facultatif)
                          </label>
                          <input
                            id="bnb-email"
                            type="email"
                            autoComplete="email"
                            className="field"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>

                        <div className="form-section">
                          <label className="field-label" htmlFor="bnb-notes">
                            Informations complémentaires (facultatif)
                          </label>
                          <textarea
                            id="bnb-notes"
                            className="field"
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                          />
                        </div>

                        <div className="recap">
                          <strong>Récapitulatif</strong>
                          <div>Villes : {cities.join(", ")}</div>
                          <div>
                            Logements : {parsedCount} ({isConciergerie ? "Conciergerie" : "Hôte"})
                          </div>
                          {rotations.trim() && <div>Rotations/mois : {rotations}</div>}
                        </div>

                        {err2 && (
                          <p className="error-text" role="alert">
                            {err2}
                          </p>
                        )}

                        <FormPrivacyNotice variant="devis" className="mb-3" />

                        <button type="submit" disabled={isSubmitting} className="btn full">
                          {isSubmitting
                            ? "Enregistrement…"
                            : "Être contacté par un chargé de compte"}
                        </button>
                        <button
                          type="button"
                          className="btn ghost"
                          style={{ width: "100%", marginTop: 8 }}
                          onClick={() => {
                            setStep(1);
                            setErr2("");
                          }}
                        >
                          ← Retour
                        </button>
                      </div>
                    )}
                  </form>
                )}
              </div>
            </div>

            <div className="hero-visual">
              <picture>
                <source
                  media="(max-width: 900px)"
                  srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                />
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
                  alt="Illustration du nettoyage professionnel"
                  src="/assets/embedded/30c8d403a78447488dd6-800w.webp"
                  width={800}
                  height={459}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <div className="photo-caption">
                Un partenaire de propreté, pas une conciergerie concurrente.
              </div>
            </div>
          </div>
        </section>

        {/* Confidence 4 items */}
        <div className="container confidence air-confidence">
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Garantie 24 h</strong>
              <span>Correction en cas de non-conformité</span>
            </div>
          </div>
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Photos incluses</strong>
              <span>Contrôle après chaque rotation</span>
            </div>
          </div>
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Sans engagement</strong>
              <span>Arrêtez quand vous le souhaitez</span>
            </div>
          </div>
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Paiement flexible</strong>
              <span>Par passage ou à la semaine</span>
            </div>
          </div>
        </div>

        {/* Tarifs par ville (onglet séparé) */}
        <section className="section white" id="tarifs">
          <div className="container">
            <div className="section-head">
              <span className="label">Des prix transparents</span>
              <h2>Découvrez les tarifs dans votre ville</h2>
              <p>
                Tarifs par rotation. Les options sont informatives : votre chargé de compte
                personnalise chaque logement.
              </p>
            </div>

            <div aria-label="Ville des tarifs" className="tiles" role="group">
              {AIRBNB_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={tariffCity === c}
                  className="tile city-tab"
                  onClick={() => setTariffCity(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <p aria-live="polite" className="city-banner">
              <strong>
                {tariffCity} : hôtes dès {tariffCityHostStart} DH · conciergeries dès{" "}
                {tariffCityConciergeStart} DH HT / rotation.
              </strong>{" "}
              {CITY_INFO[tariffCity].banner}
            </p>

            <div className="table-wrap">
              <table className="rates">
                <thead>
                  <tr>
                    <th>Type de logement</th>
                    <th>
                      Hôte
                      <br />
                      <small>1 à 2 biens</small>
                    </th>
                    <th>
                      Conciergerie
                      <br />
                      <small>3 biens et +</small>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {displayedRates.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.hostPrice} DH</td>
                      <td>{row.conciergePrice} DH HT</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="hint">
              Deux intervenantes systématiquement pour les villas et riads. Périmètre à confirmer
              pour les biens atypiques. Hors options.
            </p>
            <div className="notice">{CITY_INFO[tariffCity].zoneNote}</div>
            <p className="hint">
              Le prix final et les conditions sont confirmés avec votre chargé de compte.
            </p>
            <a className="btn" href="#reservation">
              Parlons de vos logements
            </a>
          </div>
        </section>

        {/* Options par ville */}
        <section className="section soft" id="options">
          <div className="container">
            <div className="section-head">
              <span className="label">À la carte, avec votre chargé de compte</span>
              <h2>Des services adaptés à chaque logement</h2>
              <p>
                Un appartement peut bénéficier du ménage seul, un autre d’une formule complète. Rien
                à sélectionner ici.
              </p>
            </div>

            <div className="two-grid">
              <article className="info-card">
                <span className="label">Contrôle supplémentaire</span>
                <h3>Vidéo avant / après</h3>
                <p>Preuve filmée de l’état du logement.</p>
                <strong className="opt-rate">
                  10 DH <small>HT pour les pros</small>
                </strong>
                {tariffCity === "Marrakech" && (
                  <p className="hint">Disponibilité à confirmer à Marrakech.</p>
                )}
              </article>

              <article className="info-card">
                <span className="label">Équipement</span>
                <h3>Produits et matériel</h3>
                <p>Produits d’entretien, torchons et serpillière fournis.</p>
                <strong className="opt-rate">
                  29 DH <small>HT pour les pros</small>
                </strong>
                {tariffCity === "Marrakech" && (
                  <p className="hint">Disponibilité à confirmer à Marrakech.</p>
                )}
              </article>
            </div>

            {tariffCity === "Casablanca" ? (
              <div style={{ marginTop: 20 }}>
                <article className="info-card linen">
                  <div>
                    <span className="label">Exclusivité Casablanca</span>
                    <h3>Entretien du linge</h3>
                    <p>
                      Lavage, séchage, repassage, ramassage et livraison. 1 set = 1 housse de
                      couette, 1 drap plat, 2 taies, 2 grandes serviettes et 2 petites serviettes.
                    </p>
                    <p className="hint">Pièce supplémentaire : 5 DH (HT pour les pros).</p>
                  </div>
                  <div>
                    <strong className="opt-rate">50 DH / set</strong>
                    <small>HT pour les pros</small>
                  </div>
                </article>

                <h3 className="pack-title">Packs réassort · pour 2 voyageurs</h3>
                <div className="two-grid">
                  <article className="info-card">
                    <span className="label">Les indispensables</span>
                    <h3>Essentiel</h3>
                    <strong className="opt-rate">
                      49 DH <small>HT pour les pros</small>
                    </strong>
                    <ul className="bullet-list">
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>2 rouleaux de papier hygiénique</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>2 petites bouteilles d’eau</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>2 capsules de café + sucre</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>2 sachets de thé vert</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>1 sac-poubelle</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>Recharge de savon pour les mains</li>
                    </ul>
                  </article>

                  <article className="info-card">
                    <span className="label">Un accueil soigné</span>
                    <h3>Confort</h3>
                    <strong className="opt-rate">
                      79 DH <small>HT pour les pros</small>
                    </strong>
                    <ul className="bullet-list">
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>Tout le pack Essentiel</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>Recharge de shampoing</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>Recharge d’après-shampoing</li>
                      <li><span className="tick" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>Recharge de gel douche</li>
                    </ul>
                  </article>
                </div>
                <p className="hint">
                  Les produits de corps sont fournis sous forme de recharge dans les contenants
                  existants. Plusieurs packs peuvent être prévus pour plus de deux voyageurs.
                </p>
              </div>
            ) : (
              <p className="city-banner" style={{ marginTop: 18 }}>
                Le linge et les packs réassort ne sont pas disponibles actuellement à {tariffCity}{" "}
                (services réservés à Casablanca).
              </p>
            )}
          </div>
        </section>

        {/* Périmètre 6 pièces */}
        <section className="section white" id="prestations">
          <div className="container">
            <div className="section-head">
              <span className="label">Le périmètre de chaque rotation</span>
              <h2>Un logement propre et remis en ordre</h2>
            </div>
            <div className="rooms">
              <article className="info-card"><h3>Pièces de vie</h3><p>Aspiration et lavage des sols, dépoussiérage, surfaces accessibles, rangement léger, poubelles.</p></article>
              <article className="info-card"><h3>Chambres</h3><p>Retrait du linge utilisé, pose du linge propre disponible, préparation des lits, sols et mobilier.</p></article>
              <article className="info-card"><h3>Cuisine</h3><p>Plan de travail, évier, plaques, extérieur des appareils, vaisselle en quantité raisonnable, aliments abandonnés selon consignes.</p></article>
              <article className="info-card"><h3>Salles de bain</h3><p>Nettoyage et désinfection des sanitaires, douche, baignoire, miroirs et sols ; serviettes propres si disponibles.</p></article>
              <article className="info-card"><h3>Balcons et terrasses</h3><p>Nettoyage courant et mobilier extérieur, dans la limite d’une rotation normale.</p></article>
              <article className="info-card"><h3>Contrôle qualité</h3><p>Vérification visuelle, signalement des anomalies, dégradations et objets oubliés, photos après intervention.</p></article>
            </div>
            <div className="info-card excluded excluded-air">
              <h3>Ce qui ne fait pas partie d’une rotation classique</h3>
              <p>
                Saleté anormale, four ou réfrigérateur en profondeur, canapés, tapis et matelas,
                nettoyage intégral des vitres, après-fête, grandes terrasses : supplément ou devis
                selon le besoin. Piscine, jardinage, réparations, accueil physique et gestion des
                réservations non inclus.
              </p>
              <p className="hint">Tout supplément est convenu avec le client avant réalisation.</p>
            </div>
          </div>
        </section>

        {/* Déroulement & créneaux */}
        <section className="section soft" id="deroulement">
          <div className="container">
            <div className="section-head">
              <span className="label">Une organisation claire</span>
              <h2>De la prise de contact à vos rotations</h2>
            </div>
            <div className="grid-steps">
              <article className="step-info"><span className="num">1</span><h3>Présentez vos besoins</h3><p>Indiquez vos villes, le nombre de biens et vos coordonnées.</p></article>
              <article className="step-info"><span className="num">2</span><h3>Configurez chaque logement</h3><p>Votre chargé de compte convient avec vous des prestations et options par bien.</p></article>
              <article className="step-info"><span className="num">3</span><h3>Programmez vos rotations</h3><p>Créneaux selon disponibilité, photos de contrôle et règlement par passage ou à la semaine.</p></article>
            </div>
            <h3 className="pack-title">Créneaux d’intervention</h3>
            <div className="slots">
              <div><strong>9h00</strong><small>Ouvert</small></div>
              <div><strong>11h00</strong><small>Priorité check-in</small></div>
              <div><strong>13h30</strong><small>Priorité check-in</small></div>
              <div><strong>16h00</strong><small>Sans check-in le jour même</small></div>
            </div>
            <p className="hint">
              Prévoir au moins quatre heures entre le départ et l’arrivée des voyageurs. Créneaux
              sous réserve de disponibilité.
            </p>
          </div>
        </section>

        {/* FAQ 8 questions */}
        <section className="section white" id="faq">
          <div className="container">
            <div className="section-head">
              <span className="label">Questions fréquentes</span>
              <h2>Tout savoir sur le ménage Airbnb</h2>
            </div>
            <div className="faq-stack">
              <details><summary>Puis-je vous confier un seul appartement ?</summary><p>Oui. L’offre Hôte couvre un ou deux logements. À partir de trois logements confiés, la grille Conciergerie s’applique.</p></details>
              <details><summary>Puis-je choisir des options différentes pour chaque logement ?</summary><p>Oui. Votre chargé de compte définit les prestations par bien et selon les consignes de chaque rotation. Le site présente les options à titre informatif.</p></details>
              <details><summary>Le linge et le réassort sont-ils disponibles à Rabat ou Marrakech ?</summary><p>Non. Ces deux services sont actuellement réservés à Casablanca. Le changement de linge propre déjà présent dans le logement reste inclus dans le ménage.</p></details>
              <details><summary>Quels sont les créneaux de ménage ?</summary><p>9h00, 11h00, 13h30 et 16h00, sous réserve de disponibilité. Les créneaux de 11h et 13h30 sont prioritaires pour les arrivées le jour même. Prévoir au moins quatre heures entre départ et arrivée.</p></details>
              <details><summary>Que se passe-t-il si le ménage est non conforme ?</summary><p>Contactez votre chargé de compte : une intervention corrective gratuite sous 24 h est prévue en cas de non-conformité de la prestation.</p></details>
              <details><summary>Comment se déroule le règlement ?</summary><p>Après chaque passage ou à la semaine, sur relevé récapitulatif, selon les conditions définies avec votre chargé de compte.</p></details>
              <details><summary>Les produits sont-ils inclus ?</summary><p>Le matériel et les produits peuvent être mis à disposition pour 29 DH par intervention. À Marrakech, disponibilité à confirmer avant commande.</p></details>
              <details><summary>Est-ce un service de conciergerie intégrale ?</summary><p>Non. Nous assurons la propreté et la préparation du logement, pas les réservations, l’accueil physique des voyageurs ou la maintenance.</p></details>
            </div>
          </div>
        </section>

        {/* Services complémentaires */}
        <section className="section soft" id="services">
          <div className="container">
            <div className="two-grid">
              <article className="info-card">
                <h3>Un grand ménage de temps en temps</h3>
                <p>Entretenez vos logements en profondeur au-delà des rotations courantes.</p>
                <Link className="btn outline" href="/services/particulier/grand-menage">
                  Découvrir le grand ménage
                </Link>
              </article>
              <article className="info-card">
                <h3>Confiez-nous vos logements</h3>
                <p>Un chargé de compte vous accompagne à Casablanca, Rabat ou Marrakech.</p>
                <a className="btn" href="#reservation">
                  Être recontacté
                </a>
              </article>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
