"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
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
import {
  OPERATIONAL_CITIES,
  getTravelFeeNotice,
  getZonesForCity,
  searchZones,
} from "@/constants/locations";
import {
  calculateV6ClientPricing,
  formatDateFr,
  getMaxSubscriptionDateISO,
} from "@/lib/v6-pricing";
import {
  classifyBureauxPeriod,
  evaluatePublicSlot,
  getCasablancaClockNow,
  getMinTimeForDate,
  isFlexibleSlotAvailable,
  useCasablancaClock,
  type SlotSuggestion,
} from "@/lib/schedule-rules";
import { createDemande } from "@/lib/api";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { isValidPhone, normalizePhone } from "@/lib/phone-validation";
import { trackBookingStart, trackFormulaSelected, trackPhoneClick } from "@/lib/analytics";

const VERIFICATION_MSG =
  "Pour cette zone, notre équipe vérifiera la disponibilité et vous communiquera les frais de déplacement avant toute confirmation.";

const DAY_BUTTONS = [
  { label: "Lun", jsDay: 1 },
  { label: "Mar", jsDay: 2 },
  { label: "Mer", jsDay: 3 },
  { label: "Jeu", jsDay: 4 },
  { label: "Ven", jsDay: 5 },
  { label: "Sam", jsDay: 6 },
  { label: "Dim", jsDay: 0 },
] as const;

const FREQ_OPTIONS = [
  { value: 1, label: "1 fois/semaine · −10 %" },
  { value: 2, label: "2 fois/semaine · −15 %" },
  { value: 3, label: "3 fois/semaine · −15 %" },
  { value: 4, label: "4 fois/semaine · −20 %" },
  { value: 5, label: "5 fois/semaine · −20 %" },
  { value: 6, label: "6 fois/semaine · −25 %" },
  { value: 7, label: "7 fois/semaine · −25 %" },
] as const;

const BUREAUX_SECTORS = [
  {
    title: "Bureaux et entreprises",
    desc: "PME, startups, sièges sociaux, agences et centres d’appels.",
    icon: <path d="M3 21h18M5 21V4h14v17M9 8h1m4 0h1M9 12h1m4 0h1M9 16h1m4 0h1" />,
  },
  {
    title: "Cabinets médicaux",
    desc: "Médecins, dentistes et paramédicaux : accueil, salles d’attente et espaces non techniques.",
    icon: <path d="M4 7h16v13H4zM9 7V4h6v3M12 10v7m-3-3.5h6" />,
  },
  {
    title: "Professions libérales",
    desc: "Cabinets d’avocats, notaires, experts-comptables et architectes.",
    icon: <path d="M12 3v18M5 21h14M4 7h16M6 7l-4 8h8L6 7m12 0-4 8h8l-4-8" />,
  },
  {
    title: "Espaces de coworking",
    desc: "Centres d’affaires, bureaux partagés et salles de réunion.",
    icon: <path d="M4 5h16v9H4zM2 18h20M8 14v4m8-4v4" />,
  },
  {
    title: "Commerces et showrooms",
    desc: "Boutiques, concessions automobiles et espaces d’exposition.",
    icon: <path d="M3 9h18L19 4H5zM5 9v12h14V9M9 21v-7h6v7" />,
  },
  {
    title: "Banques et assurances",
    desc: "Agences bancaires, assurances et bureaux administratifs.",
    icon: <path d="M3 8l9-5 9 5H3zm1 13h16M6 10v8m6-8v8m6-8v8" />,
  },
  {
    title: "Établissements éducatifs",
    desc: "Écoles privées, centres de formation et espaces administratifs.",
    icon: <path d="M2 7l10-4 10 4-10 4zM6 9v7l6 3 6-3V9M22 7v8" />,
  },
  {
    title: "Entrepôts et hangars",
    desc: "Bureaux, sanitaires et parties communes des sites industriels et logistiques.",
    icon: <path d="M3 21V8l9-5 9 5v13M7 21V11h10v10M7 15h10m-10 3h10" />,
  },
  {
    title: "Immeubles professionnels",
    desc: "Halls, parties communes et espaces administratifs.",
    icon: <path d="M3 21h18M5 21V9h6v12M11 21V3h8v18M14 7h2m-2 4h2m-2 4h2" />,
  },
] as const;

function formatMoney(n: number): string {
  return `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} DH`;
}

function buildMonthCalendar(todayISO: string, offset: 0 | 1) {
  const [ty, tm] = todayISO.split("-").map(Number);
  const first = new Date(Date.UTC(ty, tm - 1 + offset, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const startPad = (first.getUTCDay() + 6) % 7; // Monday = 0
  return { daysInMonth, startPad };
}

function MenageBureauxSearchParamsSync({
  onCityChange,
  onSubscriptionMode,
}: {
  onCityChange: (nextCity: string) => void;
  onSubscriptionMode: () => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const v = searchParams.get("ville") || searchParams.get("city");
    if (v && (OPERATIONAL_CITIES as readonly string[]).includes(v)) {
      onCityChange(v);
    }
    if (searchParams.get("mode") === "abonnement") {
      onSubscriptionMode();
    }
  }, [searchParams, onCityChange, onSubscriptionMode]);

  return null;
}

export default function MenageBureauxClient() {
  const { config } = useSiteConfig();
  const phoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;

  const clock = useCasablancaClock();
  const todayISO = clock.todayISO;
  const maxSubISO = useMemo(() => getMaxSubscriptionDateISO(todayISO), [todayISO]);

  const [step, setStep] = useState<1 | 2>(1);
  const [mode, setMode] = useState<"once" | "subscription">("once");
  const [city, setCity] = useState<string>("Casablanca");
  const [zoneSearch, setZoneSearch] = useState("");
  const [zoneChoice, setZoneChoice] = useState("");
  const [zoneCustom, setZoneCustom] = useState("");

  const [hours, setHours] = useState<number>(4);
  const [staff, setStaff] = useState<number>(1);
  const [freq, setFreq] = useState<number>(1);
  const [days, setDays] = useState<number[]>([1]);
  const [startDate, setStartDate] = useState<string>(todayISO);
  const [period, setPeriod] = useState<string>("Flexible");
  const [exactTime, setExactTime] = useState<string>("");
  const [products, setProducts] = useState<boolean>(false);

  // Step 2 fields
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [ice, setIce] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const bookingStartedRef = useRef(false);

  const handleSubscriptionMode = React.useCallback(() => {
    setMode("subscription");
    setHours(2);
  }, []);

  const markBookingStarted = () => {
    if (!bookingStartedRef.current) {
      bookingStartedRef.current = true;
      trackBookingStart("menage_bureaux", "entreprise");
    }
  };

  const cityZones = useMemo(() => getZonesForCity(city), [city]);
  const filteredZones = useMemo(
    () => searchZones(city, zoneSearch),
    [city, zoneSearch]
  );

  const handleZoneSearchChange = (nextQuery: string) => {
    setZoneSearch(nextQuery);
  };

  const zoneInFilteredList =
    zoneChoice === "other" || filteredZones.some((z) => z.id === zoneChoice);

  const effectiveZoneId = zoneChoice === "other" ? "__other__" : zoneChoice;
  const locationText =
    zoneChoice === "other"
      ? zoneCustom.trim()
      : cityZones.find((z) => z.id === zoneChoice)?.label || "";
  const locationReady =
    Boolean(zoneChoice) && (zoneChoice !== "other" || Boolean(zoneCustom.trim()));

  const pricing = useMemo(
    () =>
      calculateV6ClientPricing({
        service: "menage_bureaux",
        mode,
        city,
        zoneId: effectiveZoneId,
        people: staff,
        hours,
        startDateISO: startDate || todayISO,
        frequencyPerWeek: freq,
        weekdays: days,
        products,
        todayISO,
      }),
    [mode, city, effectiveZoneId, staff, hours, startDate, freq, days, products, todayISO]
  );

  const locationReview = Boolean(zoneChoice) && pricing.priceExcludesTravel;
  const daysValid = mode === "once" || days.length === freq;

  const perPassageBaseHT = staff * hours * 60;
  const perPassageProdHT = products ? 90 : 0;
  const perPassageTravelHT =
    pricing.zone.fee === 0 || pricing.zone.fee === 50 ? staff * pricing.zone.fee : null;
  const perPassageNetHT =
    Math.round(
      (perPassageBaseHT * (1 - pricing.discountRate) +
        perPassageProdHT +
        (perPassageTravelHT ?? 0)) *
        100
    ) / 100;

  const months = pricing.months;
  const activeMonth = months
    ? months.find((m) => m.count > 0) || months[0]
    : null;
  const recurringSubMonth =
    mode === "subscription" &&
    months &&
    activeMonth === months[0] &&
    months[1].count > 0 &&
    months[1].total !== null
      ? months[1]
      : null;

  const isStartMonthProrata = (() => {
    if (mode !== "subscription" || !activeMonth || activeMonth.count === 0) return false;
    if (!startDate || !/^\d{4}-\d{2}-\d{2}$/.test(startDate) || days.length === 0) return false;
    const firstDateIso = activeMonth.dates?.[0];
    if (!firstDateIso || !/^\d{4}-\d{2}-\d{2}$/.test(firstDateIso)) return false;
    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [py, pm] = firstDateIso.split("-").map(Number);
    if (sy !== py || sm !== pm || sd <= 1) return false;
    for (let day = 1; day < sd; day++) {
      if (days.includes(new Date(Date.UTC(py, pm - 1, day)).getUTCDay())) return true;
    }
    return false;
  })();

  const totalHT = mode === "subscription" ? pricing.total ?? 0 : pricing.total ?? 0;
  const tva20 = Math.round(totalHT * 0.2 * 100) / 100;
  const totalTTC = Math.round((totalHT + tva20) * 100) / 100;

  const zoneNoticeText = getTravelFeeNotice(
    city,
    zoneChoice,
    zoneChoice ? pricing.zone : null,
    { isB2B: true }
  );

  const bureauxTravelDetailNearTotal = !zoneChoice
    ? "Frais de déplacement HT à déterminer selon votre quartier"
    : locationReview
      ? "Frais de déplacement à confirmer hors total HT"
      : perPassageTravelHT === 0
        ? "Déplacement inclus (0 DH HT)"
        : `Déplacement inclus : +${formatMoney(perPassageTravelHT ?? 0)} HT/passage (50 DH HT / intervenante)`;

  const handleModeSwitch = (nextMode: "once" | "subscription") => {
    markBookingStarted();
    if (mode !== nextMode) {
      trackFormulaSelected(
        "menage_bureaux",
        nextMode === "subscription" ? "abonnement" : "ponctuel",
        { segment: "b2b", city }
      );
    }
    setMode(nextMode);
    if (nextMode === "subscription") {
      if (mode !== "subscription") setHours(2);
      if (startDate > maxSubISO) setStartDate(todayISO);
    } else {
      if (hours < 4) setHours(4);
    }
    setError("");
  };

  const handleFreqChange = (nextFreq: number) => {
    setFreq(nextFreq);
    setDays([1, 2, 3, 4, 5, 6, 0].slice(0, nextFreq));
    setError("");
  };

  const toggleDay = (jsDay: number) => {
    if (days.includes(jsDay)) {
      setDays(days.filter((d) => d !== jsDay));
    } else if (days.length < freq) {
      setDays([...days, jsDay]);
    }
    setError("");
  };

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    setZoneSearch("");
    setZoneChoice("");
    setZoneCustom("");
    setError("");
  };

  const goToStep = (n: 1 | 2) => {
    setStep(n);
    setError("");
    setFieldErrors({});
    const el = document.getElementById("reservation");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const bureauxScheduleEval = useMemo(() => {
    const kind = classifyBureauxPeriod(period);
    return evaluatePublicSlot({
      startDateISO: startDate,
      isSubscription: mode === "subscription",
      weekdays: days,
      isFixedTime: kind === "fixed",
      fixedTime: exactTime,
      flexKind: kind === "evening" ? "evening" : "morning",
      clock,
      isBureaux: true,
    });
  }, [startDate, mode, days, period, exactTime, clock]);

  const effectiveBureauxDateISO = bureauxScheduleEval.effectiveDateISO;
  const bureauxMorningCheck = isFlexibleSlotAvailable("morning", effectiveBureauxDateISO, clock);
  const bureauxEveningCheck = isFlexibleSlotAvailable("evening", effectiveBureauxDateISO, clock);
  const bureauxMinTime = getMinTimeForDate(effectiveBureauxDateISO, clock);

  const applyBureauxSuggestion = (suggestion: SlotSuggestion) => {
    setStartDate(suggestion.dateISO);
    if (suggestion.slotMode === "fixed" && suggestion.fixedTime) {
      setPeriod("Heure précise");
      setExactTime(suggestion.fixedTime);
    } else if (suggestion.slotMode === "flex") {
      setPeriod(suggestion.flexKind === "evening" ? "Après fermeture" : "Flexible");
      setExactTime("");
    }
    setFieldErrors((p) => {
      const next = clearFieldErrorKey(p, "startDate");
      return clearFieldErrorKey(next, "exactTime");
    });
    setError("");
  };

  const handleNextOrSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");

    const liveClock = getCasablancaClockNow();
    const liveTodayISO = liveClock.todayISO;
    const liveMaxSubISO = getMaxSubscriptionDateISO(liveTodayISO);
    const periodKind = classifyBureauxPeriod(period);
    const liveSchedule = evaluatePublicSlot({
      startDateISO: startDate,
      isSubscription: mode === "subscription",
      weekdays: days,
      isFixedTime: periodKind === "fixed",
      fixedTime: exactTime,
      flexKind: periodKind === "evening" ? "evening" : "morning",
      clock: liveClock,
      isBureaux: true,
    });

    if (step === 1) {
      const errors: FieldErrors = {};
      if (!zoneChoice) {
        errors.locationChoice = "Choisissez votre quartier ou commune.";
      } else if (zoneChoice === "other" && !zoneCustom.trim()) {
        errors.zone = "Précisez le nom de votre quartier.";
      }
      if (!startDate || startDate < liveTodayISO) {
        errors.startDate = "Choisissez une date valide (aujourd’hui ou ultérieure).";
      } else if (mode === "subscription" && startDate > liveMaxSubISO) {
        errors.startDate =
          "La date de démarrage doit être comprise dans ce mois-ci ou le mois prochain.";
      }
      if (mode === "subscription") {
        if (!daysValid) {
          errors.days = "Complétez les jours d’intervention.";
        } else if (months && months[0].count === 0 && months[1].count === 0) {
          errors.startDate = "Aucun passage prévu dans la période choisie.";
        }
      }
      if (period === "Heure précise" && !exactTime) {
        errors.exactTime = "Indiquez une heure précise.";
      } else if (!errors.startDate && !liveSchedule.valid && liveSchedule.message) {
        if (liveSchedule.field === "date") {
          errors.startDate = liveSchedule.message;
        } else {
          errors.exactTime = liveSchedule.message;
        }
      }
      setFieldErrors(errors);
      if (Object.keys(errors).length > 0) {
        setError(
          !liveSchedule.valid && liveSchedule.message && Object.keys(errors).length === 1
            ? liveSchedule.message
            : buildErrorSummary(errors)
        );
        focusFirstInvalidField(errors, ["locationChoice", "zone", "startDate", "exactTime"]);
        return;
      }
      goToStep(2);
      return;
    }

    // Re-vérification horaire serveur Africa/Casablanca au dernier clic (RES-01 / RES-02)
    if (!liveSchedule.valid && liveSchedule.message) {
      setError(liveSchedule.message);
      return;
    }

    // Step 2 validation simultanée (C28) & submission
    const errors: FieldErrors = {};
    if (!company.trim()) {
      errors.company = "Veuillez renseigner le nom de votre entreprise.";
    }
    if (!contact.trim()) {
      errors.contact = "Veuillez renseigner le nom du contact.";
    }
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phone);
    if (!phone.trim() || !isValidPhone(fullPhone)) {
      errors.phone =
        "Veuillez saisir un numéro de téléphone valide (format marocain ou international).";
    }
    if (!address.trim()) {
      errors.address = "Veuillez renseigner l’adresse des bureaux.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["company", "contact", "phone", "address"]);
      return;
    }

    setSubmitting(true);
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `bur-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const selectedDayLabels = DAY_BUTTONS.filter((d) => days.includes(d.jsDay)).map(
        (d) => d.label
      );

      const res = await createDemande({
        service: "Ménage de bureaux",
        segment: "entreprise",
        audience: "entreprise",
        client_nom: contact.trim(),
        client_entity: company.trim(),
        client_phone: normalizePhone(fullPhone),
        client_email: email.trim() || null,
        client_address: address.trim(),
        client_ville: city,
        client_quartier: locationText,
        date_intervention: startDate,
        heure_intervention: period === "Heure précise" ? exactTime : undefined,
        preference_horaire:
          period === "Heure précise" ? "Heure précise" : period,
        frequency: mode === "subscription" ? "abonnement" : "oneshot",
        frequency_label:
          mode === "subscription"
            ? `${freq} fois/semaine (${selectedDayLabels.join(", ")})`
            : "Ponctuel",
        is_devis: locationReview,
        prix: locationReview ? null : totalHT,
        idempotency_key: idempotencyKeyRef.current,
        formulaire_data: {
          pricing_engine: "v6_rc3",
          tax_mode: "HT",
          mode,
          city,
          zone_id: effectiveZoneId,
          zone_label: locationText,
          zone_fee_ht: pricing.zone.fee,
          price_excludes_travel: locationReview,
          people: staff,
          hours,
          frequency_per_week: mode === "subscription" ? freq : 1,
          weekdays: mode === "subscription" ? days : [],
          products,
          scheduling_type: period === "Heure précise" ? "fixed" : period,
          fixed_time: period === "Heure précise" ? exactTime : null,
          surface_m2: area ? Number(area) : null,
          ice: ice.trim() || null,
          notes: notes.trim() || null,
          estimated_total_ht: totalHT,
          estimated_tva_20: tva20,
          estimated_total_ttc: totalTTC,
          suggest_rh_360: Boolean(pricing.suggestRh360),
        },
      });

      setSubmittedRef(res?.id ? `BUR-${res.id}` : "Confirmée");
      idempotencyKeyRef.current = null;
      const el = document.getElementById("reservation");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Votre demande n’a pas pu être enregistrée. Vos informations restent conservées : vous pouvez réessayer ou nous contacter directement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setStep(1);
    setMode("once");
    setHours(4);
    setStaff(1);
    setFreq(1);
    setDays([1]);
    setStartDate(todayISO);
    setPeriod("Flexible");
    setExactTime("");
    setProducts(false);
    setCompany("");
    setContact("");
    setPhone("");
    setEmail("");
    setAddress("");
    setArea("");
    setIce("");
    setNotes("");
    setError("");
  };

  const minHours = mode === "subscription" ? 2 : 4;
  const hourOptions = Array.from({ length: 9 - minHours }, (_, i) => minHours + i);

  return (
    <div className="rc3-page rc3-b2b">
      <Header />

      <main id="main-content">
        {/* 1. HERO + CONFIGURATEUR MÉNAGE DE BUREAUX */}
        <section className="hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">Entreprises • Casablanca · Rabat · Marrakech</span>
              <h1>Nettoyage de bureaux et locaux professionnels.</h1>
              <p className="lead">
                Des espaces de travail propres, un planning adapté à votre activité. Réservez une
                intervention ponctuelle ou organisez votre entretien régulier.
              </p>
              <div className="starting">
                <strong>60 DH HT/h</strong>
              </div>
              <p className="micro">
                Par intervenante, hors options et déplacements. Minimum 4 h en ponctuel, 2 h en
                abonnement.
              </p>
              <div className="quickEntry">
                <button
                  className="quickLink"
                  type="button"
                  onClick={() => {
                    handleModeSwitch("subscription");
                    goToStep(1);
                  }}
                >
                  <strong>Voir les abonnements et leurs remises</strong>
                  <span>7 fréquences hebdomadaires · jusqu’à −25 % →</span>
                </button>
              </div>
              <div className="selling">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Équipe encadrée</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Planning personnalisé</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Facturation professionnelle</span>
                </span>
              </div>
              <div className="heroPhoto" style={{ marginTop: 18 }}>
                <picture>
                  <source
                    media="(max-width: 1023px)"
                    srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                  />
                  <source
                    type="image/webp"
                    srcSet="/assets/photos/photo-10-menage-bureaux-640w.webp 640w, /assets/photos/photo-10-menage-bureaux-1200w.webp 1200w"
                    sizes="(max-width: 1023px) 1px, 520px"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt="Intervenantes Agence Ménage entretenant des bureaux professionnels modernes"
                    src="/assets/photos/photo-10-menage-bureaux.jpg"
                    width={1200}
                    height={675}
                    style={{ objectPosition: "50% 35%" }}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <small>Visuel illustratif — entretien de bureaux et locaux professionnels</small>
              </div>
              <div className="keyfacts">
                <div>
                  <b>4 h</b>
                  <small>minimum ponctuel</small>
                </div>
                <div>
                  <b>2 h</b>
                  <small>minimum abonnement</small>
                </div>
                <div>
                  <b>7 j</b>
                  <small>fréquences possibles</small>
                </div>
              </div>
              <div className="info desktopRH" style={{ marginTop: 20 }}>
                <h3>Un besoin de personnel dédié ?</h3>
                <p className="micro">
                  Découvrez nos offres Personnel de ménage dédié et Nettoyage clé en main pour un contrat adapté
                  à vos locaux.
                </p>
                <Link className="btn secondary" href="/entreprise">
                  Solutions entreprises →
                </Link>
              </div>
            </div>

            <div className="booking" id="reservation">
              <div className="bookHead">
                <span className="eyebrow">Votre réservation professionnelle</span>
                <h2>Configurez votre ménage de bureaux</h2>
                <p className="micro">
                  Deux étapes · disponibilité et prix final confirmés par notre équipe.
                </p>
                <div className="am-stepper" aria-label="Progression de la réservation">
                  <div className={`am-step ${step === 1 && !submittedRef ? "current" : "done"}`}>
                    <span className="am-step-num">1</span>
                    <span>Votre besoin</span>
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
                  <p>
                    Notre équipe entreprises vous recontacte rapidement pour confirmer vos
                    disponibilités et conditions.
                  </p>
                  <button className="btn secondary" type="button" onClick={resetForm}>
                    Nouvelle demande
                  </button>
                </div>
              ) : (
                <form id="bookForm" onSubmit={handleNextOrSubmit} noValidate>
                  <p className="am-privacy-notice" style={{ padding: "12px 22px 0", margin: 0 }}>
                    Vos informations servent à traiter votre demande.{" "}
                    <Link href="/confidentialite">Confidentialité</Link>.
                  </p>

                  {step === 1 ? (
                    <div className="bookBody" id="step1">
                      <div className="row2 fieldset">
                        <div>
                          <label className="fieldlabel" htmlFor="city">
                            Ville *
                          </label>
                          <select
                            className="field"
                            id="city"
                            value={city}
                            onChange={(e) => {
                              markBookingStarted();
                              handleCityChange(e.target.value);
                            }}
                          >
                            {OPERATIONAL_CITIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="fieldlabel" htmlFor="locationChoice">
                            Quartier ou commune *
                          </label>
                          <label
                            htmlFor="locationSearch"
                            className="am-location-search-label"
                          >
                            Rechercher un quartier (facultatif)
                          </label>
                          <input
                            id="locationSearch"
                            className="field"
                            type="search"
                            placeholder="Ex. Agdal"
                            autoComplete="off"
                            aria-controls="locationChoice"
                            value={zoneSearch}
                            onChange={(e) => handleZoneSearchChange(e.target.value)}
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
                                marginTop: 6,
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
                                  markBookingStarted();
                                  setZoneChoice("other");
                                  setZoneCustom(zoneSearch.trim());
                                  setError("");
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
                          {zoneChoice && zoneChoice !== "other" && !zoneInFilteredList && locationText && (
                            <div
                              role="status"
                              style={{
                                fontSize: 12,
                                color: "#005a4d",
                                background: "#e9f7f1",
                                border: "1px solid #b8e0d2",
                                borderRadius: 10,
                                padding: "6px 10px",
                                marginTop: 6,
                                marginBottom: 6,
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8,
                              }}
                            >
                              <span>
                                Sélection active conservée : <strong>{locationText}</strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => setZoneChoice("")}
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
                            className="field"
                            id="locationChoice"
                            value={zoneInFilteredList ? zoneChoice : ""}
                            aria-invalid={fieldErrors.locationChoice ? "true" : undefined}
                            aria-describedby={fieldErrors.locationChoice ? "err-locationChoice" : undefined}
                            onChange={(e) => {
                              markBookingStarted();
                              setZoneChoice(e.target.value);
                              if (e.target.value !== "other") setZoneCustom("");
                              setFieldErrors((p) => clearFieldErrorKey(p, "locationChoice"));
                              setError("");
                            }}
                          >
                            <option value="">
                              {zoneSearch.trim() && filteredZones.length === 0
                                ? "Aucun quartier correspondant — choisissez « Hors liste »"
                                : `Choisir votre quartier ou commune (${filteredZones.length})`}
                            </option>
                            {filteredZones.map((z) => (
                              <option key={z.id} value={z.id}>
                                {z.label}
                              </option>
                            ))}
                            <option value="other">
                              Mon quartier ne figure pas dans la liste
                            </option>
                          </select>
                          <FieldErrorText id="err-locationChoice" message={fieldErrors.locationChoice} />
                          {zoneChoice === "other" && (
                            <>
                              <label
                                className="fieldlabel"
                                htmlFor="zone"
                                style={{ marginTop: 8 }}
                              >
                                Précisez votre quartier *
                              </label>
                              <input
                                className="field"
                                id="zone"
                                placeholder="Votre quartier"
                                type="text"
                                value={zoneCustom}
                                aria-invalid={fieldErrors.zone ? "true" : undefined}
                                aria-describedby={fieldErrors.zone ? "err-zone" : undefined}
                                onChange={(e) => {
                                  setZoneCustom(e.target.value);
                                  setFieldErrors((p) => clearFieldErrorKey(p, "zone"));
                                }}
                              />
                              <FieldErrorText id="err-zone" message={fieldErrors.zone} />
                            </>
                          )}
                        </div>
                      </div>

                      <div
                        className={`note fieldset ${locationReview ? "am-location-review" : ""}`}
                        role="status"
                      >
                        {zoneNoticeText}
                      </div>

                      <div className="fieldset">
                        <span className="fieldlabel">Votre formule</span>
                        <div className="modeGrid">
                          <button
                            className={`mode ${mode === "once" ? "active" : ""}`}
                            type="button"
                            onClick={() => handleModeSwitch("once")}
                          >
                            <strong>Ponctuel</strong>
                            <small>4 h minimum</small>
                          </button>
                          <button
                            className={`mode ${mode === "subscription" ? "active" : ""}`}
                            type="button"
                            onClick={() => handleModeSwitch("subscription")}
                          >
                            <strong>Abonnement</strong>
                            <small>2 h minimum · jusqu’à −25 %</small>
                          </button>
                        </div>
                      </div>

                      <div className="row2 fieldset">
                        <div>
                          <label className="fieldlabel" htmlFor="hours">
                            Durée par intervenante
                          </label>
                          <select
                            className="field"
                            id="hours"
                            value={hours}
                            onChange={(e) => {
                              markBookingStarted();
                              setHours(Number(e.target.value));
                            }}
                          >
                            {hourOptions.map((h) => (
                              <option key={h} value={h}>
                                {h} h
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="fieldlabel" htmlFor="staff">
                            Nombre d’intervenantes
                          </label>
                          <select
                            className="field"
                            id="staff"
                            value={staff}
                            onChange={(e) => {
                              markBookingStarted();
                              setStaff(Number(e.target.value));
                            }}
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {mode === "subscription" && (
                        <div id="subscriptionBlock" className="fieldset">
                          <label className="fieldlabel" htmlFor="freq">
                            Fréquence hebdomadaire
                          </label>
                          <select
                            className="field"
                            id="freq"
                            value={freq}
                            onChange={(e) => handleFreqChange(Number(e.target.value))}
                          >
                            {FREQ_OPTIONS.map((f) => (
                              <option key={f.value} value={f.value}>
                                {f.label}
                              </option>
                            ))}
                          </select>

                          <span className="fieldlabel" style={{ marginTop: 12 }}>
                            Jours d’intervention
                          </span>
                          <div className="weekdays">
                            {DAY_BUTTONS.map((d) => {
                              const active = days.includes(d.jsDay);
                              return (
                                <button
                                  key={d.jsDay}
                                  type="button"
                                  className={`day ${active ? "active" : ""}`}
                                  aria-pressed={active}
                                  onClick={() => toggleDay(d.jsDay)}
                                >
                                  {d.label}
                                </button>
                              );
                            })}
                          </div>
                          <p className="micro" style={{ marginTop: 6 }}>
                            {daysValid
                              ? `Jours sélectionnés : ${days.length}`
                              : `Sélectionnez ${freq} jours.`}
                          </p>
                        </div>
                      )}

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="date">
                          {mode === "once" ? "Date souhaitée" : "Date de démarrage"}
                        </label>
                        <input
                          className="field"
                          id="date"
                          type="date"
                          min={todayISO}
                          max={mode === "subscription" ? maxSubISO : undefined}
                          value={startDate}
                          onChange={(e) => {
                            markBookingStarted();
                            setStartDate(e.target.value);
                          }}
                          required
                        />
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="period">
                          Horaire souhaité
                        </label>
                        <select
                          className="field"
                          id="period"
                          value={period}
                          onChange={(e) => {
                            setPeriod(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "exactTime"));
                          }}
                        >
                          <option value="Flexible" disabled={!bureauxMorningCheck.available}>
                            Flexible{!bureauxMorningCheck.available && bureauxMorningCheck.badge ? ` (${bureauxMorningCheck.badge})` : ""}
                          </option>
                          <option value="Avant ouverture" disabled={!bureauxMorningCheck.available}>
                            Avant ouverture{!bureauxMorningCheck.available && bureauxMorningCheck.badge ? ` (${bureauxMorningCheck.badge})` : ""}
                          </option>
                          <option value="Pendant les heures de travail" disabled={!bureauxMorningCheck.available}>
                            Pendant les heures de travail{!bureauxMorningCheck.available && bureauxMorningCheck.badge ? ` (${bureauxMorningCheck.badge})` : ""}
                          </option>
                          <option value="Après fermeture" disabled={!bureauxEveningCheck.available}>
                            Après fermeture{!bureauxEveningCheck.available && bureauxEveningCheck.badge ? ` (${bureauxEveningCheck.badge})` : ""}
                          </option>
                          <option value="Heure précise">Heure précise</option>
                        </select>
                        {period === "Heure précise" && (
                          <input
                            id="exactTime"
                            aria-label="Heure précise"
                            className="field"
                            type="time"
                            min={bureauxMinTime}
                            style={{ marginTop: 8 }}
                            value={exactTime}
                            aria-invalid={fieldErrors.exactTime ? "true" : undefined}
                            aria-describedby={fieldErrors.exactTime ? "err-exactTime" : undefined}
                            onChange={(e) => {
                              setExactTime(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "exactTime"));
                            }}
                          />
                        )}
                        <FieldErrorText id="err-exactTime" message={fieldErrors.exactTime} />
                        {!bureauxScheduleEval.valid && bureauxScheduleEval.message && (
                          <div
                            role="alert"
                            style={{
                              marginTop: 8,
                              padding: "10px 12px",
                              borderRadius: 10,
                              background: "#fff6e6",
                              border: "1px solid #e7c98f",
                              color: "#7a4b12",
                              fontSize: 12.5,
                              lineHeight: 1.45,
                            }}
                          >
                            <div>{bureauxScheduleEval.message}</div>
                            {bureauxScheduleEval.suggestion && (
                              <button
                                type="button"
                                onClick={() => applyBureauxSuggestion(bureauxScheduleEval.suggestion!)}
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
                                {bureauxScheduleEval.suggestion.label}
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <details className="accordion" open>
                        <summary>Produits et matériel</summary>
                        <div className="inside">
                          <label className="checkline">
                            <input
                              id="products"
                              type="checkbox"
                              checked={products}
                              onChange={(e) => setProducts(e.target.checked)}
                            />
                            Fourniture de produits et matériel courant : +90 DH HT par passage
                          </label>
                          <p className="micro" style={{ marginTop: 8, marginBottom: 0 }}>
                            Sans option, le client fournit les produits et équipements nécessaires.
                            Aspirateur, machines et consommables sanitaires spécifiques sur demande.
                          </p>
                        </div>
                      </details>

                      {mode === "subscription" && pricing.suggestRh360 && (
                        <div className="note fieldset">
                          Votre besoin régulier peut être éligible à une offre de personnel dédié.{" "}
                          <Link href="/entreprise" style={{ textDecoration: "underline" }}>
                            <b>Découvrir Personnel dédié / Clé en main →</b>
                          </Link>{" "}
                          Vous pouvez continuer votre réservation.
                        </div>
                      )}

                      {mode === "subscription" && months && (
                        <div className="fieldset">
                          <p className="micro">
                            Démarrage possible ce mois-ci ou le mois prochain dans ce calcul.
                          </p>
                          <h3 style={{ fontSize: 14, fontWeight: 700, margin: "10px 0 8px" }}>
                            Calendrier et estimation mensuelle
                          </h3>
                          <div className="miniMonths">
                            {months.map((m, idx) => {
                              const cal = buildMonthCalendar(todayISO, idx as 0 | 1);
                              const hitDays = new Set(
                                m.dates.map((iso) => Number(iso.slice(8, 10)))
                              );
                              const showProrataTag = activeMonth === m && isStartMonthProrata;
                              const showRecurringTag = idx === 1 && activeMonth === months[0] && m.count > 0;
                              return (
                                <div key={m.name} className="month">
                                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                                    <b>
                                      {idx === 0 ? "Mois en cours" : "Mois suivant"} · {m.name}
                                    </b>
                                    {showProrataTag && (
                                      <span
                                        style={{
                                          fontSize: 10,
                                          fontWeight: 700,
                                          background: "#fef3c7",
                                          color: "#92400e",
                                          border: "1px solid #fcd34d",
                                          borderRadius: 99,
                                          padding: "1px 7px",
                                        }}
                                      >
                                        Prorata démarrage
                                      </span>
                                    )}
                                    {showRecurringTag && (
                                      <span
                                        style={{
                                          fontSize: 10,
                                          fontWeight: 700,
                                          background: "#e7f6f0",
                                          color: "#006658",
                                          border: "1px solid #b5ded0",
                                          borderRadius: 99,
                                          padding: "1px 7px",
                                        }}
                                      >
                                        Mensuel récurrent
                                      </span>
                                    )}
                                  </div>
                                  <div className="calendar">
                                    {["L", "M", "M", "J", "V", "S", "D"].map((l, i) => (
                                      <small key={i}>{l}</small>
                                    ))}
                                    {Array.from({ length: cal.startPad }).map((_, i) => (
                                      <span key={`p-${i}`} />
                                    ))}
                                    {Array.from({ length: cal.daysInMonth }, (_, i) => {
                                      const dayNum = i + 1;
                                      return (
                                        <span
                                          key={dayNum}
                                          className={hitDays.has(dayNum) ? "hit" : ""}
                                        >
                                          {dayNum}
                                        </span>
                                      );
                                    })}
                                  </div>
                                  <div className="rows">
                                    {m.count} passage{m.count > 1 ? "s" : ""} · {m.count * hours * staff} h
                                  </div>
                                  <strong>
                                    {!daysValid
                                      ? "Jours à compléter"
                                      : m.count > 0 && m.total !== null
                                        ? `${formatMoney(m.total)} HT${
                                            locationReview ? " hors déplacement" : ""
                                          }`
                                        : "Aucun passage"}
                                  </strong>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bookBody" id="step2">
                      {locationReview && (
                        <div className="am-location-review" role="status" style={{ marginBottom: 12 }}>
                          {VERIFICATION_MSG}
                        </div>
                      )}
                      <button
                        className="back"
                        type="button"
                        onClick={() => goToStep(1)}
                      >
                        ← Modifier ma prestation
                      </button>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="company">
                          Entreprise *
                        </label>
                        <input
                          autoComplete="organization"
                          className="field"
                          id="company"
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

                      <div className="row2 fieldset">
                        <div>
                          <label className="fieldlabel" htmlFor="contact">
                            Nom du contact *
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
                        <div>
                          <label className="fieldlabel" htmlFor="phone">
                            Téléphone *
                          </label>
                          <div style={{ display: "flex", gap: 6 }}>
                            <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                            <input
                              autoComplete="tel"
                              className="field"
                              id="phone"
                              type="tel"
                              placeholder="06 XX XX XX XX"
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
                        <label className="fieldlabel" htmlFor="address">
                          Adresse des bureaux *
                        </label>
                        <input
                          autoComplete="street-address"
                          className="field"
                          id="address"
                          value={address}
                          aria-invalid={fieldErrors.address ? "true" : undefined}
                          aria-describedby={fieldErrors.address ? "err-address" : undefined}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "address"));
                          }}
                          required
                        />
                        <FieldErrorText id="err-address" message={fieldErrors.address} />
                      </div>

                      <div className="row2 fieldset">
                        <div>
                          <label className="fieldlabel" htmlFor="area">
                            Surface indicative (m²)
                          </label>
                          <input
                            className="field"
                            id="area"
                            min={1}
                            type="number"
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="fieldlabel" htmlFor="ice">
                            ICE (facultatif)
                          </label>
                          <input
                            className="field"
                            id="ice"
                            inputMode="numeric"
                            value={ice}
                            onChange={(e) => setIce(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="notes">
                          Consignes et accès (facultatif)
                        </label>
                        <textarea
                          className="field"
                          id="notes"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>

                      <div className="summaryBox">
                        <div className="sumRow">
                          <span>Formule</span>
                          <b>{mode === "subscription" ? "Abonnement" : "Ponctuel"}</b>
                        </div>
                        <div className="sumRow">
                          <span>Ville</span>
                          <b>{city}</b>
                        </div>
                        <div className="sumRow">
                          <span>Quartier</span>
                          <b>{locationText || "À préciser"}</b>
                        </div>
                        <div className="sumRow">
                          <span>Date</span>
                          <b>{formatDateFr(startDate)}</b>
                        </div>
                        <div className="sumRow">
                          <span>Horaire</span>
                          <b>
                            {period}
                            {period === "Heure précise" && exactTime ? ` ${exactTime}` : ""}
                          </b>
                        </div>
                        <div className="sumRow">
                          <span>Durée et équipe</span>
                          <b>
                            {hours} h × {staff}
                          </b>
                        </div>
                        <div className="sumRow">
                          <span>Ménage par passage</span>
                          <b>{formatMoney(perPassageBaseHT)} HT</b>
                        </div>
                        <div className="sumRow">
                          <span>Remise</span>
                          <b>{Math.round(pricing.discountRate * 100)} %</b>
                        </div>
                        <div className="sumRow">
                          <span>Produits par passage</span>
                          <b>{formatMoney(perPassageProdHT)} HT</b>
                        </div>
                        <div className="sumRow">
                          <span>Frais de déplacement par passage (HT)</span>
                          <b>
                            {!zoneChoice
                              ? "À déterminer selon votre quartier"
                              : locationReview
                                ? "Frais à confirmer hors total"
                                : perPassageTravelHT === 0
                                  ? "Inclus (0 DH HT)"
                                  : `+${formatMoney(perPassageTravelHT ?? 0)} HT`}
                          </b>
                        </div>
                        <div className="sumRow">
                          <span>Montant par passage</span>
                          <b>
                            {formatMoney(perPassageNetHT)} HT
                            {locationReview ? " hors déplacement" : ""}
                          </b>
                        </div>
                        {mode === "subscription" && months && (
                          <>
                            <div className="sumRow">
                              <span>Fréquence</span>
                              <b>{freq} / semaine</b>
                            </div>
                            <div className="sumRow">
                              <span>
                                {isStartMonthProrata && activeMonth === months[0]
                                  ? `Mois de démarrage — prorata (${months[0].name})`
                                  : `Mois en cours (${months[0].name})`}
                              </span>
                              <b>{months[0].count} passage{months[0].count > 1 ? "s" : ""}</b>
                            </div>
                            <div className="sumRow">
                              <span>
                                {recurringSubMonth
                                  ? `Montant mensuel récurrent (${months[1].name} · ${months[1].count} passage${months[1].count > 1 ? "s" : ""})`
                                  : `Mois suivant (${months[1].name})`}
                              </span>
                              <b>
                                {months[1].count > 0 && months[1].total !== null
                                  ? `${formatMoney(months[1].total)} HT/mois${
                                      locationReview ? " hors déplacement" : ""
                                    }`
                                  : "Aucun passage"}
                              </b>
                            </div>
                          </>
                        )}
                        <div className="sumRow total">
                          <span>
                            {locationReview
                              ? isStartMonthProrata && activeMonth
                                ? `Sous-total prorata ${activeMonth.name} HT (hors déplacement)`
                                : "Sous-total hors déplacement HT"
                              : mode === "subscription" && activeMonth
                                ? isStartMonthProrata
                                  ? `Montant prorata ${activeMonth.name} (${activeMonth.count} passage${activeMonth.count > 1 ? "s" : ""}) HT`
                                  : `Montant ${activeMonth.name} HT`
                                : "Total HT"}
                          </span>
                          <b>
                            {formatMoney(totalHT)}
                            {locationReview ? " hors déplacement" : ""}
                          </b>
                        </div>
                        <div className="sumRow">
                          <span>
                            {locationReview
                              ? "TVA indicative sur sous-total 20 %"
                              : "TVA indicative 20 %"}
                          </span>
                          <b>{formatMoney(tva20)}</b>
                        </div>
                        <div className="sumRow">
                          <span>
                            {locationReview
                              ? "Sous-total TTC hors déplacement"
                              : "Total TTC indicatif"}
                          </span>
                          <b>
                            {formatMoney(totalTTC)}
                            {locationReview ? " hors déplacement" : ""}
                          </b>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bookFooter">
                    {mode === "subscription" && activeMonth && months && daysValid && activeMonth.count > 0 ? (
                      <div className="am-prorata-cards">
                        <div className="am-prorata-box">
                          <div className="am-prorata-meta">
                            <span className="am-prorata-title">
                              {isStartMonthProrata
                                ? `1er mois — Prorata ${activeMonth.name} (${activeMonth.count} passage${activeMonth.count > 1 ? "s" : ""})`
                                : `${activeMonth.name} (${activeMonth.count} passage${activeMonth.count > 1 ? "s" : ""})`}
                            </span>
                            <span className="am-prorata-sub">
                              {bureauxTravelDetailNearTotal}
                            </span>
                          </div>
                          <b className="am-prorata-amount">
                            {formatMoney(totalHT)} HT
                            {locationReview ? " (hors dépl.)" : ""}
                          </b>
                        </div>
                        <div className="am-prorata-box recurring">
                          <div className="am-prorata-meta">
                            <span className="am-prorata-title">
                              {isStartMonthProrata
                                ? `Mensuel récurrent (${months[1].name} · ${months[1].count} passage${months[1].count > 1 ? "s" : ""})`
                                : `Mois suivant (${months[1].name} · ${months[1].count} passage${months[1].count > 1 ? "s" : ""})`}
                            </span>
                            <span className="am-prorata-sub">
                              Variable selon le nombre réel de jours ouvrés du mois
                            </span>
                          </div>
                          <b className="am-prorata-amount">
                            {months[1].count > 0 && months[1].total !== null
                              ? `${formatMoney(months[1].total)} HT/mois`
                              : "Aucun passage"}
                          </b>
                        </div>
                      </div>
                    ) : (
                      <div className="minitotal">
                        <div>
                          <span className="eyebrow">
                            {mode === "subscription" && activeMonth
                              ? isStartMonthProrata
                                ? `Prorata ${activeMonth.name} (${activeMonth.count} passage${activeMonth.count > 1 ? "s" : ""}) · HT`
                                : `${activeMonth.name} · HT`
                              : "Estimation par passage · HT"}
                          </span>
                          <div className="micro">
                            {mode === "subscription" && activeMonth && activeMonth.count === 0
                              ? "Aucun passage prévu sur ce mois."
                              : bureauxTravelDetailNearTotal}
                          </div>
                        </div>
                        <b>
                          {!daysValid
                            ? "À compléter"
                            : mode === "subscription" && activeMonth && activeMonth.count === 0
                              ? "Aucun passage prévu"
                              : `${formatMoney(totalHT)} HT${
                                  locationReview ? " (hors dépl.)" : ""
                                }`}
                        </b>
                      </div>
                    )}
                    {error && (
                      <div className="error" role="alert">
                        <p style={{ margin: 0 }}>{error}</p>
                        {step === 2 && (
                          <p style={{ margin: "6px 0 0", fontSize: "0.85em", fontWeight: 500 }}>
                            Besoin d&apos;aide immédiate ? Appelez le{" "}
                            <a href="tel:+212522200239" style={{ textDecoration: "underline" }}>
                              05 22 20 02 39
                            </a>{" "}
                            ou écrivez-nous sur{" "}
                            <a
                              href="https://wa.me/212664331463"
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ textDecoration: "underline" }}
                            >
                              WhatsApp (06 64 33 14 63)
                            </a>
                            .
                          </p>
                        )}
                      </div>
                    )}
                    {step === 2 && (
                      <div style={{ marginBottom: 12 }}>
                        <FormPrivacyNotice variant="devis" />
                        <p style={{ margin: "6px 0 0", fontSize: 12, color: "#475569" }}>
                          Prestation professionnelle B2B : soumise au devis et aux conditions
                          commerciales professionnelles dédiées (hors CGV des particuliers).
                        </p>
                      </div>
                    )}
                    <button
                      className="btn full"
                      type="submit"
                      disabled={submitting}
                    >
                      {step === 1
                        ? "Continuer →"
                        : submitting
                          ? "Envoi en cours…"
                          : "Envoyer ma demande de réservation"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* MOBILE RH CARD */}
        <section className="sections soft mobileRH">
          <div className="container">
            <div className="info">
              <h3>Besoin de personnel dédié ?</h3>
              <p>Découvrez nos solutions de Personnel de ménage dédié et de Nettoyage clé en main.</p>
              <Link className="btn secondary" href="/entreprise">
                Solutions entreprises →
              </Link>
            </div>
          </div>
        </section>

        {/* RÉFÉRENCES B2B */}
        <B2bReferences />

        {/* SECTEURS BUREAUX */}
        <section className="sections soft" id="secteurs">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos secteurs d’intervention</span>
              <h2>À chaque activité, sa solution de nettoyage</h2>
              <p>
                À Casablanca, Rabat et Marrakech, nous adaptons l’entretien courant de vos locaux
                professionnels à votre activité, à vos horaires et à vos espaces.
              </p>
            </div>
            <div className="sectorGrid">
              {BUREAUX_SECTORS.map((s) => (
                <article key={s.title} className="sectorCard">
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
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </article>
              ))}
            </div>
            <div className="sectorNote">
              <div>
                <h3>Des besoins plus spécifiques ?</h3>
                <p>
                  Pour le bionettoyage, les zones techniques, les grandes surfaces de hangars ou le
                  nettoyage industriel, une étude préalable est nécessaire. Découvrez nos solutions
                  Personnel de ménage dédié et Nettoyage clé en main pour un périmètre adapté à votre site.
                </p>
              </div>
              <Link className="btn secondary" href="/entreprise">
                Solutions entreprises →
              </Link>
            </div>
            <div className="sectorContact">
              <h3>Votre activité ne figure pas dans cette liste ?</h3>
              <p>Notre équipe étudie vos besoins pour vous proposer une solution adaptée.</p>
              <a
                className="btn"
                href={phoneHref}
                onClick={() => trackPhoneClick("bureaux_sectors")}
              >
                Parler à un conseiller
              </a>
            </div>
          </div>
        </section>

        {/* INCLUS / NON INCLUS */}
        <section className="sections white" id="prestations">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Le périmètre du service</span>
              <h2>Un entretien courant adapté à votre activité</h2>
              <p>Les tâches sont réalisées dans la limite du temps réservé et de l’effectif choisi.</p>
            </div>
            <div className="infoCols">
              <div className="info plus">
                <h3>Inclus</h3>
                <ul>
                  <li>Bureaux : dépoussiérage, surfaces accessibles, sols, corbeilles</li>
                  <li>Salles de réunion : tables, chaises, poignées et sols</li>
                  <li>Sanitaires : nettoyage et désinfection courante, miroirs</li>
                  <li>Kitchenettes : plans de travail, éviers et extérieur des appareils</li>
                  <li>
                    Accueil, halls, couloirs et escaliers ; vitrages accessibles, entretien courant
                  </li>
                </ul>
              </div>
              <div className="info minus">
                <h3>Non inclus / sur devis</h3>
                <ul>
                  <li>Façades vitrées, shampouinage, fauteuils et canapés</li>
                  <li>
                    Cristallisation, décapage mécanique des sols, désinsectisation et dératisation
                  </li>
                  <li>Nettoyage informatique technique, manipulation de documents</li>
                  <li>Entretien des espaces verts</li>
                  <li>Nettoyage après travaux : service Fin de Chantier</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ENGAGEMENTS PRO */}
        <section className="sections soft">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos engagements</span>
              <h2>Une organisation pensée pour les professionnels</h2>
            </div>
            <div className="infoCols">
              <div className="info">
                <h3>Continuité &amp; remplacement</h3>
                <p>
                  Priorité à la même intervenante en abonnement. Solution de remplacement en cas
                  d’absence, selon disponibilité.
                </p>
              </div>
              <div className="info">
                <h3>Horaires adaptés</h3>
                <p>
                  Avant, pendant ou après l’ouverture de vos bureaux, après confirmation du
                  planning.
                </p>
              </div>
              <div className="info">
                <h3>Facturation &amp; interlocuteur</h3>
                <p>
                  Facturation mensuelle pour les abonnements et contact pour les modifications.
                </p>
              </div>
              <div className="info">
                <h3>Suivi qualité</h3>
                <p>Suivi des prestations et traitement des réclamations.</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="sections white" id="faq">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Questions fréquentes</span>
              <h2>Ménage de bureaux à Casablanca, Rabat et Marrakech</h2>
            </div>
            <div className="faqCols">
              <details>
                <summary>Quel est le tarif du ménage de bureaux ?</summary>
                <p>
                  60 DH HT par heure et par intervenante. Minimum 4 h en ponctuel ou 2 h en
                  abonnement. Remises de 10 à 25 % sur le ménage selon la fréquence.
                </p>
              </details>
              <details>
                <summary>Les produits sont-ils inclus ?</summary>
                <p>
                  Non. L’option produits et matériel courant coûte 90 DH HT par passage, même en
                  abonnement. Machines spécifiques et consommables sur demande.
                </p>
              </details>
              <details>
                <summary>Quels frais à Marrakech ?</summary>
                <p>
                  À Marrakech, 50 DH HT par intervenante et par passage sont intégrés au tarif des
                  secteurs habituels. À Casablanca et Rabat, le montant dépend du quartier
                  sélectionné. Dans certains secteurs, notre équipe confirme la disponibilité et
                  les frais avant toute confirmation.
                </p>
              </details>
              <details>
                <summary>Comment calculez-vous mon abonnement ?</summary>
                <p>
                  Selon les jours programmés réellement présents dans chaque mois, à compter de la
                  date de démarrage. La remise s’applique au ménage uniquement.
                </p>
              </details>
              <details>
                <summary>Pouvez-vous nettoyer avant l’ouverture ?</summary>
                <p>
                  Oui, sous réserve de disponibilité et de confirmation du créneau avec votre
                  entreprise.
                </p>
              </details>
              <details>
                <summary>Et pour un agent dédié à plein temps ?</summary>
                <p>
                  Découvrez nos offres Personnel de ménage dédié ou Nettoyage clé en main, sur devis adapté au site.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="seoCta">
          <div className="container">
            <h2>Organisons l’entretien de vos bureaux.</h2>
            <a className="btn secondary" href="#reservation">
              Réserver →
            </a>
            <a
              className="btn secondary"
              href={phoneHref}
              onClick={() => trackPhoneClick("bureaux_bottom_cta")}
            >
              Appeler
            </a>
          </div>
        </section>
      </main>

      <Suspense fallback={null}>
        <MenageBureauxSearchParamsSync
          onCityChange={setCity}
          onSubscriptionMode={handleSubscriptionMode}
        />
      </Suspense>
      <Footer />
    </div>
  );
}
