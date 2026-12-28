"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Home, Sparkles, UserRound, Users } from "lucide-react";
import "@/styles/base.css";
import "@/styles/grand-menage.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FormPrivacyNotice from "@/components/FormPrivacyNotice";
import PromoCodeInput, { type AppliedPromo } from "@/components/PromoCodeInput";
import { PhonePrefixSelect, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import { FieldErrorText } from "@/components/FieldErrorText";
import {
  buildErrorSummary,
  clearFieldErrorKey,
  focusFirstInvalidField,
  type FieldErrors,
} from "@/lib/form-a11y";
import { isValidPhone } from "@/lib/phone-validation";
import {
  OPERATIONAL_CITIES,
  ZONE_VERIFICATION_MESSAGE,
  getTravelFeeNotice,
  lookupZone,
  searchZones,
  type OperationalCity,
} from "@/constants/locations";
import { calculateV6ClientPricing, formatDateFr } from "@/lib/v6-pricing";
import {
  evaluatePublicSlot,
  getCasablancaClockNow,
  getMinTimeForDate,
  isFlexibleSlotAvailable,
  useCasablancaClock,
  type SlotSuggestion,
} from "@/lib/schedule-rules";
import { createDemande } from "@/lib/api";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { trackBookingStart, trackPhoneClick, trackWhatsappClick } from "@/lib/analytics";

const HOUSES = ["Studio", "Appartement", "Duplex", "Villa", "Maison"] as const;
const HOURS_LIST = [4, 5, 6, 7, 8] as const;

const SURFACE_RECO: Record<string, string> = {
  small: "Recommandation indicative : 2 intervenantes × 4 h.",
  med: "Recommandation indicative : 2 intervenantes × 5 h (ou 3 intervenantes × 4 h).",
  large: "Recommandation indicative : 3 intervenantes × 5 h.",
  xl: "Recommandation indicative : 4 intervenantes × 6 h.",
  xxl: "Recommandation indicative : 5 à 6 intervenantes × 6 à 8 h. N'hésitez pas à nous appeler pour affiner.",
};

function formatMoney(n: number): string {
  return `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2, minimumFractionDigits: 0 })} DH`;
}

function newUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `am_gm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function GrandMenageClient() {
  const { config } = useSiteConfig();
  const clock = useCasablancaClock();
  const todayISO = clock.todayISO;
  const bookingRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [city, setCity] = useState<OperationalCity>("Casablanca");
  const [zoneSearch, setZoneSearch] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [customDistrict, setCustomDistrict] = useState("");
  const [landmark, setLandmark] = useState("");

  const [home, setHome] = useState<string>("Appartement");
  const [surface, setSurface] = useState<string>("");
  const [staff, setStaff] = useState<number>(2);
  const [hours, setHours] = useState<number>(4);
  const [bookingDate, setBookingDate] = useState<string>(todayISO);
  const [slot, setSlot] = useState<"Matin flexible" | "Après-midi flexible" | "Heure fixe">(
    "Matin flexible"
  );
  const [fixedTime, setFixedTime] = useState<string>("09:00");
  const [kit, setKit] = useState<boolean>(false);
  const [cloth, setCloth] = useState<boolean>(false);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);

  // Step 2
  const [fullName, setFullName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [whatsappSame, setWhatsappSame] = useState(true);
  const [whatsappPrefix, setWhatsappPrefix] = useState("+212");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [acceptScope, setAcceptScope] = useState(false);
  const [earlyStartRequested, setEarlyStartRequested] = useState(false);

  const [errorStep1, setErrorStep1] = useState("");
  const [errorStep2, setErrorStep2] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => newUuid());
  const [submittedResult, setSubmittedResult] = useState<{
    id: number;
    serverPrice: number | null;
  } | null>(null);

  const filteredZones = useMemo(
    () => searchZones(city, zoneSearch),
    [city, zoneSearch]
  );

  const handleZoneSearchChange = (nextQuery: string) => {
    setZoneSearch(nextQuery);
  };

  const zoneInFilteredList =
    zoneId === "other" || filteredZones.some((z) => z.id === zoneId);

  const zoneLookup = useMemo(
    () => (zoneId ? lookupZone(city, zoneId) : null),
    [city, zoneId]
  );

  const zoneRequiresReview = Boolean(
    zoneId === "other" || (zoneLookup && zoneLookup.requiresReview)
  );

  const pricing = useMemo(
    () =>
      calculateV6ClientPricing({
        service: "grand_menage",
        mode: "once",
        city,
        zoneId,
        people: staff,
        hours,
        startDateISO: bookingDate || todayISO,
        products: kit,
        cloths: cloth,
        todayISO,
      }),
    [city, zoneId, staff, hours, bookingDate, kit, cloth, todayISO]
  );

  const rawPromoDiscount = appliedPromo
    ? appliedPromo.reduction_type === "pourcentage"
      ? Math.round((pricing.laborTotal * appliedPromo.reduction) / 100)
      : appliedPromo.reduction
    : 0;
  const discountFromPromo = Math.min(rawPromoDiscount, pricing.laborTotal);
  const displayedTotal =
    pricing.total !== null
      ? Math.max(0, Math.round((pricing.total - discountFromPromo) * 100) / 100)
      : null;

  const quartierDisplay =
    zoneId === "other" ? customDistrict.trim() || "Autre quartier" : zoneLookup?.label || "—";

  const handleCityChange = (nextCity: OperationalCity) => {
    setCity(nextCity);
    setZoneSearch("");
    setZoneId("");
    setCustomDistrict("");
  };

  const scheduleEval = useMemo(
    () =>
      evaluatePublicSlot({
        startDateISO: bookingDate,
        isSubscription: false,
        isFixedTime: slot === "Heure fixe",
        fixedTime,
        flexKind: slot === "Matin flexible" ? "morning" : "afternoon",
        clock,
      }),
    [bookingDate, slot, fixedTime, clock]
  );

  const gmMorningCheck = isFlexibleSlotAvailable("morning", bookingDate, clock);
  const gmAfternoonCheck = isFlexibleSlotAvailable("afternoon", bookingDate, clock);
  const gmMinTime = getMinTimeForDate(bookingDate, clock);

  const applyGmSuggestion = (suggestion: SlotSuggestion) => {
    setBookingDate(suggestion.dateISO);
    if (suggestion.slotMode === "fixed" && suggestion.fixedTime) {
      setSlot("Heure fixe");
      setFixedTime(suggestion.fixedTime);
    } else if (suggestion.slotMode === "flex") {
      setSlot(suggestion.flexKind === "morning" ? "Matin flexible" : "Après-midi flexible");
    }
    setFieldErrors((p) => {
      const next = clearFieldErrorKey(p, "gm-date");
      return clearFieldErrorKey(next, "gm-fixed");
    });
    setErrorStep1("");
    setErrorStep2("");
  };

  const handleContinue = () => {
    const liveClock = getCasablancaClockNow();
    const liveSchedule = evaluatePublicSlot({
      startDateISO: bookingDate,
      isSubscription: false,
      isFixedTime: slot === "Heure fixe",
      fixedTime,
      flexKind: slot === "Matin flexible" ? "morning" : "afternoon",
      clock: liveClock,
    });
    const errors: FieldErrors = {};
    if (!zoneId) {
      errors["gm-location"] = "Veuillez sélectionner votre quartier ou commune avant de continuer.";
    } else if (zoneId === "other" && !customDistrict.trim()) {
      errors["gm-district"] = "Veuillez préciser le nom de votre quartier.";
    }
    if (!bookingDate || bookingDate < liveClock.todayISO) {
      errors["gm-date"] = "Merci de choisir une date à partir d'aujourd'hui pour continuer.";
    }
    if (slot === "Heure fixe" && !fixedTime) {
      errors["gm-fixed"] = "Veuillez indiquer l'heure de début souhaitée.";
    } else if (!errors["gm-date"] && !liveSchedule.valid && liveSchedule.message) {
      if (liveSchedule.field === "date") {
        errors["gm-date"] = liveSchedule.message;
      } else {
        errors["gm-fixed"] = liveSchedule.message;
      }
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErrorStep1(
        !liveSchedule.valid && liveSchedule.message && Object.keys(errors).length === 1
          ? liveSchedule.message
          : buildErrorSummary(errors)
      );
      focusFirstInvalidField(errors, ["gm-location", "gm-district", "gm-date", "gm-fixed"]);
      return;
    }
    setErrorStep1("");
    trackBookingStart("grand-menage", "part");
    setStep(2);
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async () => {
    const liveClockAtSubmit = getCasablancaClockNow();
    const liveScheduleAtSubmit = evaluatePublicSlot({
      startDateISO: bookingDate,
      isSubscription: false,
      isFixedTime: slot === "Heure fixe",
      fixedTime,
      flexKind: slot === "Matin flexible" ? "morning" : "afternoon",
      clock: liveClockAtSubmit,
    });
    if (!liveScheduleAtSubmit.valid && liveScheduleAtSubmit.message) {
      setErrorStep2(liveScheduleAtSubmit.message);
      return;
    }
    const errors: FieldErrors = {};
    if (!fullName.trim()) {
      errors["gm-name"] = "Veuillez indiquer votre nom et prénom.";
    }
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phoneNumber);
    if (!phoneNumber.trim()) {
      errors["gm-phone"] = "Veuillez indiquer votre numéro de téléphone.";
    } else if (!isValidPhone(fullPhone)) {
      errors["gm-phone"] =
        "Veuillez saisir un numéro de téléphone valide (marocain ou international avec indicatif).";
    }
    const fullWa = whatsappSame
      ? fullPhone
      : formatPhoneWithPrefix(whatsappPrefix, whatsappNumber || phoneNumber);
    if (!whatsappSame && whatsappNumber.trim() && !isValidPhone(fullWa)) {
      errors["gm-wa"] =
        "Veuillez saisir un numéro WhatsApp valide (marocain ou international avec indicatif).";
    }
    if (!acceptScope) {
      errors["gm-scope"] =
        "Veuillez cocher la case confirmant votre prise de connaissance du périmètre du Grand Ménage.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErrorStep2(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["gm-name", "gm-phone", "gm-wa", "gm-scope"]);
      return;
    }
    setErrorStep2("");

    setIsSubmitting(true);
    try {

      const result = await createDemande({
        service: "Grand Ménage",
        segment: "particulier",
        audience: "particulier",
        client_nom: fullName.trim(),
        client_phone: fullPhone,
        client_whatsapp: fullWa,
        client_ville: city,
        client_quartier: quartierDisplay,
        client_address: landmark.trim() || `${quartierDisplay}, ${city}`,
        date_intervention: bookingDate,
        heure_intervention: slot === "Heure fixe" ? fixedTime : undefined,
        preference_horaire: slot === "Heure fixe" ? fixedTime : slot,
        frequency: "oneshot",
        frequency_label: "Intervention ponctuelle en équipe",
        prix: displayedTotal,
        is_devis: false,
        source: "Site Web V6 — Grand Ménage",
        idempotency_key: idempotencyKey,
        formulaire_data: {
          pricing_engine: "v6_rc3",
          mode: "once",
          city,
          zone_id: zoneId,
          custom_zone: customDistrict.trim(),
          quartier: quartierDisplay,
          property_type: home,
          surface_band: surface || undefined,
          people: staff,
          hours,
          scheduling_type: slot === "Heure fixe" ? "fixed" : "flexible",
          fixed_time: slot === "Heure fixe" ? fixedTime : "",
          products: kit,
          cloths: cloth,
          promo_code: appliedPromo?.code || undefined,
          landmark: landmark.trim() || undefined,
          accepted_scope: acceptScope,
          cgv_version: "2026-12-rc4-particuliers",
          cgv_accepted_at: new Date().toISOString(),
          early_start_requested: earlyStartRequested,
        },
      });

      const srvPrice =
        result?.prix !== null && result?.prix !== undefined ? Number(result.prix) : displayedTotal;

      setSubmittedResult({
        id: result.id,
        serverPrice: Number.isFinite(srvPrice) ? srvPrice : displayedTotal,
      });
    } catch (err) {
      setErrorStep2(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer votre demande pour le moment. Vos sélections restent conservées."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setSubmittedResult(null);
    setStep(1);
    setFullName("");
    setPhoneNumber("");
    setWhatsappNumber("");
    setLandmark("");
    setAcceptScope(false);
    setErrorStep1("");
    setErrorStep2("");
    setIdempotencyKey(newUuid());
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waConfirmHref = createWhatsAppLink(
    waNumber,
    submittedResult
      ? `Bonjour Agence Ménage, je viens d'envoyer une demande Grand Ménage (${staff} pers. × ${hours} h à ${city}).`
      : "Bonjour Agence Ménage, j'ai une question sur le Grand Ménage."
  );

  const totalFormatted =
    displayedTotal !== null
      ? `${formatMoney(displayedTotal)}${!zoneId || zoneRequiresReview ? "*" : ""}`
      : "—";

  return (
    <div className="rc3-page rc3-gm">
      <Header />

      <main id="main-content" style={{ flex: 1 }}>
        <div id="haut" />
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="pill">
                <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                <span>GRAND MÉNAGE · PRESTATION PONCTUELLE</span>
              </div>
              <h1>
                Un grand ménage en profondeur, <span className="green">réalisé en équipe.</span>
              </h1>
              <p className="lead">
                Cuisine, sanitaires et zones difficiles d’accès : un nettoyage approfondi, en
                équipe, adapté à votre logement.
              </p>
              <div className="chips">
                <span className="chip inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>2 intervenantes minimum</span>
                </span>
                <span className="chip inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>4 heures minimum</span>
                </span>
                <span className="chip inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Casablanca · Rabat · Marrakech</span>
                </span>
              </div>
              <div className="hero-pricing">
                <div className="hero-price">Dès 560 DH</div>
                <div className="hero-fine">
                  2 intervenantes × 4 heures
                  <br />
                  Hors options et déplacement
                </div>
              </div>
              <div className="hero-actions">
                <a className="btn" href="#reservation">
                  Organiser mon Grand Ménage <span aria-hidden="true">→</span>
                </a>
                <a className="btn outline" href="#prestations">
                  Ce qui est inclus
                </a>
              </div>
              <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
                Les demandes sont confirmées selon la disponibilité réelle des équipes dans chaque
                ville.
              </p>
              <p className="hero-access-note">
                Réservation disponible ci-contre sur ordinateur, juste ci-dessous sur mobile. Sans
                abonnement ni étape supplémentaire.
              </p>
            </div>

            <div aria-label="Réserver votre grand ménage" className="hero-booking" id="reservation" ref={bookingRef}>
              <div className="booking-area">
                <div className="booking-card">
                  <div className="booking-heading">
                    <div className="label">GRAND MÉNAGE · UNE INTERVENTION</div>
                    <h2>
                      {submittedResult
                        ? "Demande enregistrée"
                        : step === 1
                        ? "Votre prestation"
                        : "Vos informations"}
                    </h2>
                    <div aria-label="Progression de la réservation" className="progress">
                      <div className={`prog-step ${step === 1 && !submittedResult ? "current" : "done"}`}>
                        <span className="ball">1</span> Votre ménage
                      </div>
                      <div className="prog-line" />
                      <div className={`prog-step ${step === 2 || submittedResult ? "current" : ""}`}>
                        <span className="ball">2</span> Vos informations
                      </div>
                    </div>
                    <div className="mobile-total">
                      <span>Estimation en cours</span>
                      <strong>{totalFormatted}</strong>
                    </div>
                  </div>

                  {submittedResult ? (
                    <div className="success" style={{ display: "block" }}>
                      <div className="ok" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                        <Check size={28} strokeWidth={2} />
                      </div>
                      <h2>Demande enregistrée</h2>
                      <p>
                        Votre demande de Grand Ménage est bien transmise.
                        Notre équipe vous contacte rapidement pour confirmer votre créneau.
                      </p>
                      <p>
                        <strong>
                          Montant estimé :{" "}
                          {submittedResult.serverPrice !== null
                            ? formatMoney(submittedResult.serverPrice)
                            : "À confirmer selon votre secteur"}
                        </strong>
                      </p>
                      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>
                        <a
                          href={waConfirmHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackWhatsappClick("grand_menage_confirmation", "particulier")}
                          className="btn"
                          style={{ background: "#1fa855" }}
                        >
                          Confirmer sur WhatsApp
                        </a>
                        <button type="button" className="btn outline" onClick={handleRestart}>
                          Nouvelle demande
                        </button>
                      </div>
                    </div>
                  ) : step === 1 ? (
                    <div className="booking-body" style={{ display: "block" }}>
                      <div className="form-section">
                        <div className="form-title">⌖ &nbsp; Lieu de l&apos;intervention</div>
                        <div className="fields">
                          <div>
                            <label className="field-label" htmlFor="gm-city">
                              Ville *
                            </label>
                            <select
                              id="gm-city"
                              className="field"
                              value={city}
                              onChange={(e) => handleCityChange(e.target.value as OperationalCity)}
                            >
                              {OPERATIONAL_CITIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="field-label" htmlFor="gm-location">
                              Quartier ou commune *
                            </label>
                            <label htmlFor="gm-search" className="am-location-search-label">
                              Rechercher un quartier (facultatif)
                            </label>
                            <input
                              id="gm-search"
                              className="field"
                              type="search"
                              value={zoneSearch}
                              onChange={(e) => handleZoneSearchChange(e.target.value)}
                              placeholder="Ex. Agdal, Maarif, Guéliz"
                              autoComplete="off"
                              style={{ marginBottom: 6 }}
                            />
                            {zoneSearch.trim() !== "" && filteredZones.length === 0 && (
                              <div
                                role="status"
                                style={{
                                  fontSize: 12,
                                  color: "#7a5936",
                                  background: "#fff6e6",
                                  border: "1px solid #eedaba",
                                  borderRadius: 10,
                                  padding: "8px 10px",
                                  marginBottom: 6,
                                  display: "flex",
                                  flexWrap: "wrap",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 8,
                                }}
                              >
                                <span>
                                  Aucun quartier trouvé pour « {zoneSearch.trim()} ».
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setZoneId("other");
                                    setCustomDistrict(zoneSearch.trim());
                                  }}
                                  style={{
                                    border: "none",
                                    background: "transparent",
                                    color: "#006658",
                                    fontWeight: 700,
                                    textDecoration: "underline",
                                    cursor: "pointer",
                                    padding: 0,
                                    fontSize: 12,
                                  }}
                                >
                                  Saisir ce quartier manuellement
                                </button>
                              </div>
                            )}
                            {zoneId && zoneId !== "other" && !zoneInFilteredList && zoneLookup?.label && (
                              <div
                                role="status"
                                style={{
                                  fontSize: 12,
                                  color: "#005a4d",
                                  background: "#e9f7f1",
                                  border: "1px solid #b8e0d2",
                                  borderRadius: 10,
                                  padding: "6px 10px",
                                  marginBottom: 6,
                                  display: "flex",
                                  flexWrap: "wrap",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 8,
                                }}
                              >
                                <span>
                                  Sélection active conservée : <strong>{zoneLookup.label}</strong>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setZoneId("")}
                                  style={{
                                    border: "none",
                                    background: "transparent",
                                    color: "#7a5936",
                                    fontWeight: 700,
                                    textDecoration: "underline",
                                    cursor: "pointer",
                                    padding: 0,
                                    fontSize: 12,
                                  }}
                                >
                                  Désélectionner
                                </button>
                              </div>
                            )}
                            <select
                              id="gm-location"
                              className="field"
                              value={zoneInFilteredList ? zoneId : ""}
                              aria-invalid={fieldErrors["gm-location"] ? "true" : undefined}
                              aria-describedby={fieldErrors["gm-location"] ? "err-gm-location" : undefined}
                              onChange={(e) => {
                                setZoneId(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "gm-location"));
                              }}
                            >
                              <option value="">
                                {zoneSearch.trim() && filteredZones.length === 0
                                  ? "Aucun quartier correspondant — choisissez « Autre »"
                                  : `Choisir un quartier (${filteredZones.length})…`}
                              </option>
                              {filteredZones.map((z) => (
                                <option key={z.id} value={z.id}>
                                  {z.label}
                                  {z.fee === 50
                                    ? " (+50 DH/pers.)"
                                    : z.fee === null
                                    ? " (à vérifier)"
                                    : ""}
                                </option>
                              ))}
                              <option value="other">Autre quartier / hors liste</option>
                            </select>
                            <FieldErrorText id="err-gm-location" message={fieldErrors["gm-location"]} />
                            {zoneId === "other" && (
                              <div style={{ marginTop: 8 }}>
                                <label className="field-label" htmlFor="gm-district">
                                  Précisez votre quartier *
                                </label>
                                <input
                                  id="gm-district"
                                  className="field"
                                  value={customDistrict}
                                  aria-invalid={fieldErrors["gm-district"] ? "true" : undefined}
                                  aria-describedby={fieldErrors["gm-district"] ? "err-gm-district" : undefined}
                                  onChange={(e) => {
                                    setCustomDistrict(e.target.value);
                                    setFieldErrors((p) => clearFieldErrorKey(p, "gm-district"));
                                  }}
                                  placeholder="Votre quartier"
                                />
                                <FieldErrorText id="err-gm-district" message={fieldErrors["gm-district"]} />
                              </div>
                            )}
                          </div>
                        </div>

                        {zoneRequiresReview ? (
                          <div className="am-location-review" role="status">
                            {getTravelFeeNotice(city, zoneId, zoneLookup, { isB2B: false })}
                          </div>
                        ) : (
                          <div className="location-note" role="status">
                            {getTravelFeeNotice(city, zoneId, zoneLookup, { isB2B: false })}
                          </div>
                        )}

                        <div style={{ marginTop: 12 }}>
                          <label className="field-label" htmlFor="gm-landmark">
                            Point de repère <span className="muted">(facultatif)</span>
                          </label>
                          <input
                            id="gm-landmark"
                            className="field"
                            value={landmark}
                            onChange={(e) => setLandmark(e.target.value)}
                            placeholder="Bâtiment, résidence, étage…"
                          />
                        </div>
                      </div>

                      <div className="form-section">
                        <div className="form-title inline-flex items-center gap-2">
                          <Home size={16} strokeWidth={2} aria-hidden="true" className="text-[#007e6d] shrink-0" />
                          <span>Type de logement</span>
                        </div>
                        <div aria-label="Type de logement" className="tiles" role="group">
                          {HOUSES.map((h) => (
                            <button
                              key={h}
                              type="button"
                              aria-pressed={home === h}
                              className="tile"
                              onClick={() => setHome(h)}
                            >
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="form-section">
                        <label className="field-label" htmlFor="gm-surface">
                          Superficie approximative du logement
                        </label>
                        <select
                          id="gm-surface"
                          className="field"
                          value={surface}
                          onChange={(e) => setSurface(e.target.value)}
                        >
                          <option value="">Sélectionner une superficie</option>
                          <option value="small">Jusqu&apos;à 60 m²</option>
                          <option value="med">61 à 100 m²</option>
                          <option value="large">101 à 150 m²</option>
                          <option value="xl">151 à 250 m²</option>
                          <option value="xxl">Plus de 250 m²</option>
                        </select>
                        {surface && SURFACE_RECO[surface] && (
                          <div className="suggestion">
                            <div>
                              <strong>Besoin d’aide pour dimensionner votre ménage ?</strong>
                              <p>{SURFACE_RECO[surface]}</p>
                            </div>
                            <a
                              className="btn outline"
                              href={primaryPhoneHref}
                              onClick={() => trackPhoneClick("grand_menage_reco")}
                            >
                              Demander conseil
                            </a>
                          </div>
                        )}
                        <p className="hint">
                          Cette suggestion est indicative. Vous gardez la possibilité de modifier
                          l&apos;équipe et la durée.
                        </p>
                      </div>

                      <div className="form-section">
                        <div className="introw">
                          <div className="intbox">
                            <span className="field-label">Nombre d&apos;intervenantes</span>
                            <div className="counter">
                              <button
                                type="button"
                                aria-label="Retirer une intervenante"
                                disabled={staff <= 2}
                                onClick={() => setStaff((s) => Math.max(2, s - 1))}
                              >
                                −
                              </button>
                              <div className="counter-center">
                                <strong aria-live="polite">{staff}</strong>
                                <span>de 2 à 8</span>
                              </div>
                              <button
                                type="button"
                                aria-label="Ajouter une intervenante"
                                disabled={staff >= 8}
                                onClick={() => setStaff((s) => Math.min(8, s + 1))}
                              >
                                +
                              </button>
                            </div>
                            <p className="hint">Minimum 2 intervenantes simultanément.</p>
                          </div>

                          <div className="intbox">
                            <span className="field-label">Durée par intervenante</span>
                            <div aria-label="Durée du ménage" className="tiles" role="group">
                              {HOURS_LIST.map((h) => (
                                <button
                                  key={h}
                                  type="button"
                                  aria-pressed={hours === h}
                                  className="tile"
                                  onClick={() => setHours(h)}
                                >
                                  {h} h
                                </button>
                              ))}
                            </div>
                            <p className="hint">
                              {staff} × {hours} h = {staff * hours} heures de travail cumulées.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="form-section">
                        <div className="fields">
                          <div>
                            <label className="field-label" htmlFor="gm-date">
                              Date souhaitée *
                            </label>
                            <input
                              id="gm-date"
                              className="field"
                              type="date"
                              min={todayISO}
                              value={bookingDate}
                              aria-invalid={fieldErrors["gm-date"] ? "true" : undefined}
                              aria-describedby={fieldErrors["gm-date"] ? "err-gm-date" : undefined}
                              onChange={(e) => {
                                setBookingDate(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "gm-date"));
                              }}
                            />
                            <FieldErrorText id="err-gm-date" message={fieldErrors["gm-date"]} />
                          </div>
                          <div>
                            <label className="field-label" htmlFor="gm-slot">
                              Créneau souhaité
                            </label>
                            <select
                              id="gm-slot"
                              className="field"
                              value={slot}
                              onChange={(e) => {
                                setSlot(
                                  e.target.value as
                                    | "Matin flexible"
                                    | "Après-midi flexible"
                                    | "Heure fixe"
                                );
                                setFieldErrors((p) => clearFieldErrorKey(p, "gm-fixed"));
                              }}
                            >
                              <option value="Matin flexible" disabled={!gmMorningCheck.available}>
                                Le matin — flexible{!gmMorningCheck.available && gmMorningCheck.badge ? ` (${gmMorningCheck.badge})` : ""}
                              </option>
                              <option value="Après-midi flexible" disabled={!gmAfternoonCheck.available}>
                                L&apos;après-midi — flexible{!gmAfternoonCheck.available && gmAfternoonCheck.badge ? ` (${gmAfternoonCheck.badge})` : ""}
                              </option>
                              <option value="Heure fixe">Je souhaite une heure fixe</option>
                            </select>
                          </div>
                        </div>
                        {slot === "Heure fixe" && (
                          <div style={{ marginTop: 12 }}>
                            <label className="field-label" htmlFor="gm-fixed">
                              Heure de début souhaitée *
                            </label>
                            <input
                              id="gm-fixed"
                              className="field"
                              type="time"
                              min={gmMinTime}
                              value={fixedTime}
                              aria-invalid={fieldErrors["gm-fixed"] ? "true" : undefined}
                              aria-describedby={fieldErrors["gm-fixed"] ? "err-gm-fixed" : undefined}
                              onChange={(e) => {
                                setFixedTime(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "gm-fixed"));
                              }}
                            />
                            <FieldErrorText id="err-gm-fixed" message={fieldErrors["gm-fixed"]} />
                          </div>
                        )}
                        {!scheduleEval.valid && scheduleEval.message && (
                          <div
                            role="alert"
                            style={{
                              marginTop: 10,
                              padding: "10px 12px",
                              borderRadius: 10,
                              background: "#fff6e6",
                              border: "1px solid #e7c98f",
                              color: "#7a4b12",
                              fontSize: 12.5,
                              lineHeight: 1.45,
                            }}
                          >
                            <div>{scheduleEval.message}</div>
                            {scheduleEval.suggestion && (
                              <button
                                type="button"
                                onClick={() => applyGmSuggestion(scheduleEval.suggestion!)}
                                style={{
                                  marginTop: 7,
                                  padding: "6px 11px",
                                  borderRadius: 8,
                                  border: "1px solid #006658",
                                  background: "#ffffff",
                                  color: "#006658",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  cursor: "pointer",
                                }}
                              >
                                {scheduleEval.suggestion.label}
                              </button>
                            )}
                          </div>
                        )}
                        <p className="hint">
                          La date et l&apos;heure seront confirmées après vérification des
                          disponibilités.
                        </p>
                      </div>

                      <div className="form-section">
                        <details className="option-details">
                          <summary style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                            <span>
                              Produits et options{" "}
                              <span className="muted" style={{ fontSize: 12, fontWeight: 500 }}>
                                facultatif
                              </span>
                            </span>
                            {(kit || cloth) ? (
                              <span style={{ display: "inline-flex", flexWrap: "wrap", gap: 6 }}>
                                {kit && (
                                  <span
                                    style={{
                                      fontSize: 11,
                                      fontWeight: 700,
                                      background: "#e7f6f0",
                                      color: "#006658",
                                      border: "1px solid #b5ded0",
                                      borderRadius: 99,
                                      padding: "2px 8px",
                                    }}
                                  >
                                    Kit produits (+90 DH)
                                  </span>
                                )}
                                {cloth && (
                                  <span
                                    style={{
                                      fontSize: 11,
                                      fontWeight: 700,
                                      background: "#e7f6f0",
                                      color: "#006658",
                                      border: "1px solid #b5ded0",
                                      borderRadius: 99,
                                      padding: "2px 8px",
                                    }}
                                  >
                                    Torchons (+40 DH)
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span style={{ fontSize: 11, fontWeight: 500, color: "#647a74" }}>
                                Aucune option sélectionnée
                              </span>
                            )}
                          </summary>
                          <div className="option-body">
                            <p className="hint" style={{ marginTop: 0 }}>
                              Le kit fourni par l&apos;agence comprend : nettoyant multi-usage,
                              vitres/dégraissant, vaisselle, bois/parquets et neutralisant
                              d&apos;odeur.
                            </p>
                            <div className="opt-row">
                              <label>
                                <input
                                  type="checkbox"
                                  checked={kit}
                                  onChange={(e) => setKit(e.target.checked)}
                                />{" "}
                                Kit produits d&apos;entretien
                              </label>
                              <b>+90 DH</b>
                            </div>
                            <div className="opt-row">
                              <label>
                                <input
                                  type="checkbox"
                                  checked={cloth}
                                  onChange={(e) => setCloth(e.target.checked)}
                                />{" "}
                                Torchons et serpillières
                              </label>
                              <b>+40 DH</b>
                            </div>
                            <p className="hint">
                              Les produits et textiles ne sont fournis que lorsque l&apos;option
                              correspondante est sélectionnée.
                            </p>
                          </div>
                        </details>
                      </div>

                      <div className="form-card-muted">
                        <Check size={14} strokeWidth={2} aria-hidden="true" className="inline-block mr-1.5 align-[-2px] text-[#007e6d]" />
                        Grand Ménage ponctuel uniquement · Pas de fréquence ni d&apos;abonnement à
                        sélectionner.
                      </div>

                      {errorStep1 && (
                        <div className="error-text" role="alert" style={{ display: "block" }}>
                          {errorStep1}
                        </div>
                      )}

                      <div className="step-action">
                        <button type="button" className="btn full" onClick={handleContinue}>
                          Continuer →
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* STEP 2 */
                    <div className="booking-body" style={{ display: "block" }}>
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

                      {zoneRequiresReview && (
                        <div className="am-location-review" role="status" style={{ marginBottom: 12 }}>
                          {ZONE_VERIFICATION_MESSAGE}
                        </div>
                      )}

                      <div className="form-section">
                        <div className="form-title" style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                          <UserRound size={17} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                          <span>Vos coordonnées</span>
                        </div>
                        <div className="fields">
                          <div className="am-contact-full">
                            <label className="am-contact-label" htmlFor="gm-name">
                              Nom et prénom *
                            </label>
                            <input
                              id="gm-name"
                              className="field"
                              value={fullName}
                              aria-invalid={fieldErrors["gm-name"] ? "true" : undefined}
                              aria-describedby={fieldErrors["gm-name"] ? "err-gm-name" : undefined}
                              onChange={(e) => {
                                setFullName(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "gm-name"));
                              }}
                              autoComplete="name"
                              placeholder="Votre nom complet"
                            />
                            <FieldErrorText id="err-gm-name" message={fieldErrors["gm-name"]} />
                          </div>
                          <div>
                            <label className="field-label" htmlFor="gm-phone">
                              Téléphone *
                            </label>
                            <div style={{ display: "flex", gap: 6 }}>
                              <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                              <input
                                id="gm-phone"
                                type="tel"
                                inputMode="tel"
                                className="field"
                                value={phoneNumber}
                                aria-invalid={fieldErrors["gm-phone"] ? "true" : undefined}
                                aria-describedby={fieldErrors["gm-phone"] ? "err-gm-phone" : undefined}
                                onChange={(e) => {
                                  setPhoneNumber(e.target.value);
                                  setFieldErrors((p) => clearFieldErrorKey(p, "gm-phone"));
                                }}
                                placeholder="06 XX XX XX XX"
                              />
                            </div>
                            <FieldErrorText id="err-gm-phone" message={fieldErrors["gm-phone"]} />
                          </div>
                          <div>
                            <span className="field-label">WhatsApp</span>
                            <label
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 7,
                                fontSize: 12,
                                marginTop: 12,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={whatsappSame}
                                onChange={(e) => setWhatsappSame(e.target.checked)}
                              />{" "}
                              Identique au téléphone
                            </label>
                          </div>
                        </div>

                        {!whatsappSame && (
                          <div style={{ marginTop: 12 }}>
                            <label className="am-contact-label" htmlFor="gm-wa">
                              Autre numéro WhatsApp <small>(facultatif)</small>
                            </label>
                            <div style={{ display: "flex", gap: 6 }}>
                              <PhonePrefixSelect
                                value={whatsappPrefix}
                                onValueChange={setWhatsappPrefix}
                              />
                              <input
                                id="gm-wa"
                                type="tel"
                                inputMode="tel"
                                className="field"
                                value={whatsappNumber}
                                onChange={(e) => setWhatsappNumber(e.target.value)}
                                placeholder="Votre numéro WhatsApp"
                              />
                            </div>
                          </div>
                        )}
                        <p className="am-contact-privacy">
                          Vos coordonnées servent à traiter votre demande et à vous joindre pour
                          confirmer l’intervention.
                        </p>
                      </div>

                      <div className="form-section">
                        <details className="option-details">
                          <summary>J&apos;ai un code promotionnel</summary>
                          <div className="option-body">
                            <PromoCodeInput
                              segment="particulier"
                              service="Grand Ménage"
                              city={city}
                              bookingMode="once"
                              orderAmount={pricing.laborTotal}
                              getPhoneNumber={() => formatPhoneWithPrefix(phonePrefix, phoneNumber)}
                              onApplyPromo={setAppliedPromo}
                            />
                          </div>
                        </details>
                      </div>

                      <div className="form-section">
                        <div className="form-title inline-flex items-center gap-2">
                          <Check size={16} strokeWidth={2} aria-hidden="true" className="text-[#007e6d] shrink-0" />
                          <span>Votre demande, en détail</span>
                        </div>
                        <div className="form-card-muted" style={{ lineHeight: 1.85 }}>
                          <div>
                            <strong>Zone :</strong> {city} — {quartierDisplay}
                          </div>
                          <div>
                            <strong>Logement :</strong> {home} · {staff} intervenantes × {hours} h
                          </div>
                          <div>
                            <strong>Date &amp; créneau :</strong> {formatDateFr(bookingDate)} ·{" "}
                            {slot === "Heure fixe" ? fixedTime : slot}
                          </div>
                          <div>
                            <strong>Total estimé :</strong> {totalFormatted}
                          </div>
                        </div>
                      </div>

                      <div className="form-section">
                        <details className="option-details">
                          <summary>Consulter les prestations incluses et exclues</summary>
                          <div className="option-body">
                            <p className="hint" style={{ marginTop: 0 }}>
                              Inclus : nettoyage approfondi courant, intérieur des placards vidés et
                              du réfrigérateur vidé, surfaces et dessous de petits meubles
                              accessibles, lessivage léger de murs compatibles.
                            </p>
                            <p className="hint">
                              Exclus ou à évaluer : mobilier très lourd, dressing, nettoyage intensif
                              technique, vitres en hauteur, après-chantier, linge et repassage.
                              Intervention dans la limite du temps réservé.
                            </p>
                          </div>
                        </details>
                      </div>

                      <div className="scope-check">
                        <FormPrivacyNotice variant="reservation" className="mb-3" />
                        <label>
                          <input
                            id="gm-scope"
                            type="checkbox"
                            checked={acceptScope}
                            aria-invalid={fieldErrors["gm-scope"] ? "true" : undefined}
                            aria-describedby={fieldErrors["gm-scope"] ? "err-gm-scope" : undefined}
                            onChange={(e) => {
                              setAcceptScope(e.target.checked);
                              setFieldErrors((p) => clearFieldErrorKey(p, "gm-scope"));
                            }}
                          />
                          <span>
                            J&apos;ai lu et j&apos;accepte le{" "}
                            <a
                              href="#prestations"
                              style={{ textDecoration: "underline", color: "var(--green)" }}
                            >
                              périmètre du Grand Ménage
                            </a>{" "}
                            et les{" "}
                            <Link
                              href="/conditions-generales"
                              target="_blank"
                              style={{ textDecoration: "underline", color: "var(--green)", fontWeight: 700 }}
                            >
                              conditions générales de vente des particuliers (FR / AR téléchargeables)
                            </Link>
                            . *
                          </span>
                        </label>
                        <FieldErrorText id="err-gm-scope" message={fieldErrors["gm-scope"]} />

                        <label style={{ marginTop: 8 }}>
                          <input
                            id="gm-early-start"
                            type="checkbox"
                            checked={earlyStartRequested}
                            onChange={(e) => setEarlyStartRequested(e.target.checked)}
                          />
                          <span>
                            (Facultatif · Loi 31-08) Je demande que le service commence avant la
                            fin des sept jours francs. Je comprends que, sauf accord contraire, mon
                            droit de rétractation prend fin dès le commencement effectif de la
                            prestation avec mon accord dans ce délai.
                          </span>
                        </label>
                      </div>

                      {errorStep2 && (
                        <div className="error-text" role="alert" style={{ display: "block" }}>
                          {errorStep2}
                        </div>
                      )}

                      <div className="step-action">
                        <button
                          type="button"
                          className="btn outline"
                          onClick={() => {
                            setStep(1);
                            setErrorStep2("");
                          }}
                        >
                          ← Retour
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          className="btn"
                          onClick={handleSubmit}
                        >
                          {isSubmitting ? "Enregistrement…" : "Confirmer ma demande →"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Récapitulatif dynamique latéral */}
                <aside aria-label="Récapitulatif dynamique" className="summary-card">
                  <div className="summary-header">
                    <strong>Votre Grand Ménage</strong>
                    <span>Estimation en direct · Une seule intervention</span>
                  </div>
                  <div className="summary-body">
                    <div className="summary-lines">
                      <div className="summ-line">
                        <span>Logement</span>
                        <b>{home}</b>
                      </div>
                      <div className="summ-line">
                        <span>Équipe</span>
                        <b>{staff} intervenantes</b>
                      </div>
                      <div className="summ-line">
                        <span>Durée</span>
                        <b>{hours} heures</b>
                      </div>
                      <div className="summ-line">
                        <span>Prestation (70 DH/h)</span>
                        <b>{formatMoney(pricing.laborTotal)}</b>
                      </div>
                      <div className="summ-line">
                        <span>Options</span>
                        <b>{formatMoney(pricing.optionsTotal)}</b>
                      </div>
                      <div className="summ-line">
                        <span>Date souhaitée</span>
                        <b>{formatDateFr(bookingDate)}</b>
                      </div>
                      <div className="summ-line">
                        <span>Frais de déplacement</span>
                        <b>
                          {!zoneId
                            ? "À déterminer selon quartier"
                            : pricing.transportTotal === null
                            ? "Frais à confirmer hors total"
                            : pricing.transportTotal === 0
                            ? "Inclus (0 DH)"
                            : formatMoney(pricing.transportTotal)}
                        </b>
                      </div>
                      {discountFromPromo > 0 && (
                        <div className="summ-line">
                          <span>Code {appliedPromo?.code}</span>
                          <b className="green">−{formatMoney(discountFromPromo)}</b>
                        </div>
                      )}
                    </div>
                    <div className="summary-total">
                      <span>
                        <strong style={{ fontSize: 13, color: "var(--ink)" }}>Total estimé</strong>
                      </span>
                      <strong aria-live="polite">{totalFormatted}</strong>
                    </div>
                    <div className="summary-sidenote">
                      {!zoneId || zoneRequiresReview
                        ? "* Hors déplacement éventuel et options non sélectionnées. La simulation devient précise une fois la ville et le quartier renseignés."
                        : "Paiement en espèces, virement ou chèque après l'intervention."}
                    </div>
                    <div className="reminder" style={{ marginTop: 17 }}>
                      Marrakech : 50 DH de déplacement par intervenante sur les zones tarifées ;
                      zones éloignées ou sur étude (ex. Agafay, hors liste) à confirmer hors total.
                      Le transport n&apos;est jamais remisé.
                    </div>
                  </div>
                </aside>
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
                  alt="Intervenante Agence Ménage en situation de nettoyage dans un salon"
                  src="/assets/embedded/30c8d403a78447488dd6-800w.webp"
                  width={800}
                  height={459}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <div className="hero-badge">
                Nettoyage approfondi
                <br />
                <small className="muted">sur rendez-vous</small>
              </div>
              <div className="photo-caption">
                Une équipe, une prestation définie, un suivi humain.
                <small>Photo d’intervention issue des supports d’Agence Ménage</small>
              </div>
            </div>
          </div>
        </section>

        {/* Confidence strip */}
        <div className="container confidence">
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Users size={16} strokeWidth={2} />
            </span>
            <div>
              <strong>Intervention en binôme minimum</strong>
              <span>Deux intervenantes pour une meilleure organisation des tâches.</span>
            </div>
          </div>
          <div className="conf-item">
            <span className="conf-icon" aria-hidden="true">
              <Check size={18} strokeWidth={2} />
            </span>
            <div>
              <strong>Prestation encadrée</strong>
              <span>Les tâches et leurs limites sont expliquées avant votre demande.</span>
            </div>
          </div>
          <div className="conf-item">
            <span className="conf-icon">◷</span>
            <div>
              <strong>Durée personnalisable</strong>
              <span>De 4 à 8 h par intervenante, selon le besoin.</span>
            </div>
          </div>
        </div>

        {/* Inclus / Exclus */}
        <section className="section white" id="prestations">
          <div className="container">
            <div className="section-head center">
              <div className="label">Le périmètre de votre service</div>
              <h2>Ce qui est inclus… et ce qui ne l&apos;est pas.</h2>
              <p>
                Pas de mauvaises surprises le jour de l’intervention : un Grand Ménage correspond à
                un nettoyage approfondi, pas à une remise à neuf illimitée.
              </p>
            </div>
            <div className="two-grid">
              <div className="info-card included">
                <h3>
                  <span className="green inline-flex items-center mr-1.5 align-[-2px]" aria-hidden="true">
                    <Check size={18} strokeWidth={2} />
                  </span>{" "}
                  Inclus dans le Grand Ménage
                </h3>
                <ul className="bullet-list">
                  <li>
                    <span className="tick" aria-hidden="true">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>Nettoyage approfondi des sols, sanitaires, cuisine et surfaces accessibles.</span>
                  </li>
                  <li>
                    <span className="tick" aria-hidden="true">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>
                      Nettoyage sous les lits et petits meubles, lorsque les zones sont accessibles
                      sans manipulation dangereuse.
                    </span>
                  </li>
                  <li>
                    <span className="tick" aria-hidden="true">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>Nettoyage intérieur des placards de cuisine préalablement vidés.</span>
                  </li>
                  <li>
                    <span className="tick" aria-hidden="true">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>Nettoyage intérieur du réfrigérateur préalablement vidé.</span>
                  </li>
                  <li>
                    <span className="tick" aria-hidden="true">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>Vitres intérieures accessibles, miroirs, portes et surfaces vitrées accessibles.</span>
                  </li>
                  <li>
                    <span className="tick" aria-hidden="true">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>
                      Lessivage léger de murs compatibles, après vérification du revêtement et essai
                      sur une petite zone.
                    </span>
                  </li>
                  <li>
                    <span className="tick" aria-hidden="true">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>
                      Vaisselle courante, poubelles, lits et changement des draps propres fournis,
                      dans le temps réservé.
                    </span>
                  </li>
                </ul>
              </div>
              <div className="info-card excluded">
                <h3>
                  <span style={{ color: "#bb7a38" }}>×</span> Non inclus ou sur évaluation
                </h3>
                <ul className="bullet-list">
                  <li>
                    <span className="cross">×</span>
                    <span>
                      Déplacement de meubles très lourds, armoires, objets dangereux ou fragiles
                      nécessitant du matériel spécialisé.
                    </span>
                  </li>
                  <li>
                    <span className="cross">×</span>
                    <span>Organisation du dressing ou réorganisation approfondie de placards et tiroirs.</span>
                  </li>
                  <li>
                    <span className="cross">×</span>
                    <span>
                      Lessivage de murs fragiles, peinture non lessivable et traitements risquant de
                      détériorer les surfaces.
                    </span>
                  </li>
                  <li>
                    <span className="cross">×</span>
                    <span>
                      Dégraissage extrême, détartrage intensif, taches anciennes ou traitements
                      techniques spécialisés.
                    </span>
                  </li>
                  <li>
                    <span className="cross">×</span>
                    <span>
                      Vitres extérieures difficiles d&apos;accès, façades en hauteur et terrasses
                      nécessitant un traitement intensif.
                    </span>
                  </li>
                  <li>
                    <span className="cross">×</span>
                    <span>Nettoyage après chantier ou après sinistre, lavage de linge et repassage.</span>
                  </li>
                </ul>
                <div className="notice">
                  Les tâches sont réalisées dans le temps réservé et selon l&apos;état réel du
                  logement. Les traitements difficiles peuvent nécessiter une évaluation et un devis
                  complémentaires.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Comparatif Standard vs Grand */}
        <section className="section soft" id="difference">
          <div className="container">
            <div className="section-head">
              <div className="label">Choisir la bonne prestation</div>
              <h2>Ménage standard ou Grand Ménage ?</h2>
              <p>
                Le bon service dépend de l&apos;état du logement et de la profondeur de nettoyage
                recherchée.
              </p>
            </div>
            <div className="comparison">
              <div className="compare-col">
                <strong>Ménage standard</strong>
                <p>
                  Entretien courant : sols, sanitaires, cuisine, chambres et dépoussiérage. Idéal
                  pour un logement entretenu régulièrement.
                </p>
                <p>
                  <strong style={{ fontSize: 15, color: "var(--green)" }}>
                    Dès 240 DH / 4 heures, 1 intervenante
                  </strong>
                </p>
                <Link href="/services/particulier/menage-standard">
                  Découvrir le ménage standard →
                </Link>
              </div>
              <div className="compare-col">
                <strong>Grand Ménage</strong>
                <p>
                  Nettoyage approfondi : intérieurs de placards vidés, réfrigérateur vidé, dessous
                  de meubles accessibles et surfaces plus difficiles.
                </p>
                <p>
                  <strong style={{ fontSize: 15, color: "var(--green)" }}>
                    Dès 560 DH / 4 heures, 2 intervenantes
                  </strong>
                </p>
                <a href="#reservation">Configurer un Grand Ménage →</a>
              </div>
            </div>
          </div>
        </section>

        {/* 3 étapes */}
        <section className="section white">
          <div className="container">
            <div className="section-head center">
              <div className="label">En trois moments simples</div>
              <h2>Votre Grand Ménage, sans démarche compliquée.</h2>
            </div>
            <div className="grid-steps">
              <div className="step-info">
                <div className="num">1</div>
                <h3>Choisissez</h3>
                <p>
                  Indiquez le logement, la superficie, le nombre d&apos;intervenantes et la durée
                  souhaitée.
                </p>
              </div>
              <div className="step-info">
                <div className="num">2</div>
                <h3>Vérifiez</h3>
                <p>
                  Sélectionnez les options, la date et votre adresse. Le récapitulatif détaille les
                  frais applicables.
                </p>
              </div>
              <div className="step-info">
                <div className="num">3</div>
                <h3>Nous confirmons</h3>
                <p>
                  Votre demande est enregistrée ; notre équipe confirme ensuite le créneau et la
                  disponibilité.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ 12 questions */}
        <section className="section white" id="faq">
          <div className="container">
            <div className="section-head center">
              <div className="label">Questions fréquentes</div>
              <h2>Tout savoir sur votre Grand Ménage</h2>
              <p>
                Des réponses pratiques avant de réserver une intervention approfondie à Casablanca,
                Rabat ou Marrakech.
              </p>
            </div>
            <div className="faq-grid">
              <div className="faq-stack">
                <details>
                  <summary>Quelle est la différence entre ménage standard et Grand Ménage ?</summary>
                  <p>
                    Le ménage standard couvre l&apos;entretien courant d&apos;un logement. Le Grand
                    Ménage vise un nettoyage approfondi, notamment de zones moins accessibles et
                    d&apos;éléments intérieurs lorsqu&apos;ils ont été préparés et vidés au préalable.
                  </p>
                </details>
                <details>
                  <summary>Pourquoi faut-il au moins deux intervenantes ?</summary>
                  <p>
                    Le Grand Ménage demande souvent de coordonner plusieurs tâches et de manipuler
                    certains éléments en binôme. Pour cette raison, le minimum est de deux
                    intervenantes pendant quatre heures. Le déplacement de mobilier dangereux ou
                    très lourd reste exclu.
                  </p>
                </details>
                <details>
                  <summary>Le nettoyage intérieur du réfrigérateur est-il inclus ?</summary>
                  <p>
                    Oui, si le réfrigérateur a été vidé avant l&apos;intervention. Le nettoyage de
                    l&apos;intérieur des placards de cuisine est également possible lorsqu&apos;ils
                    sont vides.
                  </p>
                </details>
                <details>
                  <summary>Faites-vous les murs et les surfaces très encrassées ?</summary>
                  <p>
                    Un lessivage léger est envisageable sur les peintures et revêtements compatibles
                    après essai. Les traces très anciennes, les saletés fortement incrustées ou les
                    surfaces délicates peuvent nécessiter un traitement distinct.
                  </p>
                </details>
                <details>
                  <summary>Dois-je fournir les produits de nettoyage ?</summary>
                  <p>
                    Vous pouvez fournir vos propres produits ou ajouter le kit proposé par
                    l&apos;agence à 90 DH. Les torchons et serpillières sont proposés séparément à
                    40 DH.
                  </p>
                </details>
              </div>
              <div className="faq-stack">
                <details>
                  <summary>Le prix du Grand Ménage est-il calculé à la superficie ?</summary>
                  <p>
                    La superficie nous aide à vous recommander une durée et une équipe adaptées. Le
                    tarif de la prestation dépend du nombre d&apos;intervenantes et du nombre
                    d&apos;heures sélectionnés : 70 DH par heure et par intervenante.
                  </p>
                </details>
                <details>
                  <summary>Peut-on réserver un Grand Ménage chaque semaine ?</summary>
                  <p>
                    Le Grand Ménage est proposé en intervention ponctuelle uniquement. Pour un
                    entretien récurrent, découvrez notre service Ménage Standard et ses abonnements.
                  </p>
                </details>
                <details>
                  <summary>Quels sont les frais de transport à Marrakech ?</summary>
                  <p>
                    À Marrakech, 50 DH de déplacement par intervenante s&apos;appliquent sur les
                    zones tarifées (par exemple, deux intervenantes représentent 100 DH). Pour les
                    zones éloignées ou sur étude comme Agafay (ou quartier hors liste), les frais de
                    déplacement restent à confirmer hors total avant validation.
                  </p>
                </details>
                <details>
                  <summary>Puis-je déplacer ou annuler mon rendez-vous ?</summary>
                  <p>
                    Prévenez notre équipe au moins <strong>24 h à l&apos;avance</strong> pour
                    reporter ou annuler votre Grand Ménage ponctuel. En cas d&apos;annulations
                    tardives répétées, un acompte peut être demandé pour une future réservation.
                  </p>
                </details>
                <details>
                  <summary>Ma réservation est-elle confirmée immédiatement ?</summary>
                  <p>
                    Non. L&apos;envoi du formulaire enregistre une demande. Notre équipe confirme
                    ensuite la disponibilité, le créneau et les modalités de l&apos;intervention.
                  </p>
                </details>
                <details>
                  <summary>Quand dois-je régler mon Grand Ménage ponctuel ?</summary>
                  <p>
                    Vous réglez après l’intervention, en espèces, par virement bancaire ou par
                    chèque. En cas d’annulations tardives répétées, un acompte peut être demandé
                    pour les réservations suivantes. Cette règle ne concerne pas le Grand Ménage
                    intégré à un abonnement.
                  </p>
                </details>
                <details>
                  <summary>Que faire si je ne suis pas satisfait de mon ménage ?</summary>
                  <p>
                    Contactez notre service client. Nous examinons chaque réclamation et, si une
                    mauvaise exécution de la prestation convenue relève de notre responsabilité,
                    nous organisons une intervention corrective gratuite, selon nos disponibilités.
                    Si la durée choisie est insuffisante ou si vous souhaitez des tâches
                    supplémentaires, nous pouvons vous proposer un complément payant.
                  </p>
                </details>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
