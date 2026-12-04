"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import "@/styles/rc3-mockup.css";
import Rc3Header from "@/components/rc3/Rc3Header";
import Rc3Footer from "@/components/rc3/Rc3Footer";
import PromoCodeInput, { type AppliedPromo } from "@/components/PromoCodeInput";
import { PhonePrefixSelect, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import {
  OPERATIONAL_CITIES,
  ZONE_VERIFICATION_MESSAGE,
  lookupZone,
  searchZones,
  type OperationalCity,
} from "@/constants/locations";
import {
  V6_SUBSCRIPTION_DISCOUNTS,
  calculateV6ClientPricing,
  getMaxSubscriptionDateISO,
  getTodayCasablancaISO,
  type V6GrandMonths,
} from "@/lib/v6-pricing";
import { createDemande } from "@/lib/api";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { trackBookingStart, trackWhatsappClick } from "@/lib/analytics";

const HOUSES = ["Studio", "Appartement", "Duplex", "Villa", "Maison"] as const;
const HOURS_LIST = [4, 5, 6, 7, 8] as const;
const FIXED_HOURS = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00"] as const;

const WEEKDAYS_ORDER = [
  { id: 1, short: "Lun", label: "Lundi" },
  { id: 2, short: "Mar", label: "Mardi" },
  { id: 3, short: "Mer", label: "Mercredi" },
  { id: 4, short: "Jeu", label: "Jeudi" },
  { id: 5, short: "Ven", label: "Vendredi" },
  { id: 6, short: "Sam", label: "Samedi" },
  { id: 0, short: "Dim", label: "Dimanche" },
] as const;

const DIM_CHOICES: Record<"light" | "medium" | "heavy", { title: string; desc: string }> = {
  light: {
    title: "1 intervenante pendant 4 h",
    desc: "Adaptez la durée selon la superficie, le mobilier et les pièces à nettoyer en priorité.",
  },
  medium: {
    title: "1 intervenante pendant 5 à 6 h",
    desc: "Adaptez la durée selon la superficie, le mobilier et les pièces à nettoyer en priorité.",
  },
  heavy: {
    title: "Privilégiez un Grand Ménage",
    desc: "Un nettoyage approfondi en équipe sera probablement plus adapté.",
  },
};

const FAQ_ITEMS: Array<{ q: string; paragraphs: string[] }> = [
  {
    q: "Quelle est la différence entre Ménage Standard et Grand Ménage ?",
    paragraphs: [
      "Le Ménage Standard comprend l'entretien courant. Le Grand Ménage correspond à une intervention approfondie, avec au moins deux intervenantes pendant quatre heures.",
    ],
  },
  {
    q: "Puis-je remplacer le dernier passage de mon abonnement par un Grand Ménage ?",
    paragraphs: [
      "Oui, cette option est proposée lors de la configuration de l'abonnement. Le Grand Ménage remplace le dernier passage prévu du mois : il n'ajoute pas une intervention.",
    ],
  },
  {
    q: "Puis-je reporter un passage de mon abonnement ?",
    paragraphs: [
      "Si vous annulez un passage d’abonnement au moins 24 h à l’avance, vous pouvez le reprogrammer dans le même mois, selon les disponibilités. Dans ce cas, le passage ne donne lieu ni à un avoir ni à un remboursement, sous réserve de vos droits légaux. Deux reports à votre initiative sont autorisés par mois. Au-delà, l’accord exceptionnel du service client est nécessaire. Les reports imputables à Agence Ménage ne sont pas comptabilisés dans ce plafond.",
      "Si vous annulez un passage d’abonnement moins de 24 h à l’avance, il reste intégralement facturé, sans avoir ni remboursement. À titre exceptionnel, la direction peut autoriser un report en cas de circonstance justifiée, sous réserve de vos droits légaux.",
      "Si notre intervenante se présente à l’heure et à l’adresse convenues, mais ne peut pas accéder au logement, notre équipe tente de vous joindre par téléphone et WhatsApp. Après 30 minutes d’attente, si vous restez injoignable et que l’accès est toujours impossible, le passage d’abonnement reste intégralement facturé, sauf dérogation exceptionnelle de la direction.",
    ],
  },
  {
    q: "Que se passe-t-il si Agence Ménage annule un passage de mon abonnement ?",
    paragraphs: [
      "Nous vous prévenons dès que possible et recherchons en priorité une remplaçante le jour même, selon les disponibilités. Si nécessaire, nous vous proposons un autre créneau sans supplément. Si un passage annulé par Agence Ménage ne peut pas être reprogrammé, vous choisissez entre un avoir sur le mois suivant et le remboursement du montant payé pour ce passage.",
    ],
  },
  {
    q: "Quel est le délai de remboursement ?",
    paragraphs: [
      "Lorsqu’un remboursement vous est dû par Agence Ménage, il est effectué sous 7 jours ouvrés, ou plus tôt si la loi l’exige.",
    ],
  },
  {
    q: "Quand dois-je régler mon abonnement ?",
    paragraphs: [
      "Vous réglez le premier mois en début de période, en espèces, par virement bancaire ou par chèque. Pour renouveler votre abonnement, votre commercial vous adresse la facture du mois suivant entre le 15 et le 20. Le règlement doit intervenir avant le 25. Sans règlement dans ce délai, l’abonnement prend fin à l’issue du mois souscrit. Votre abonnement est sans engagement de durée au-delà du mois souscrit.",
    ],
  },
  {
    q: "Que se passe-t-il si mon mois comporte une cinquième semaine ?",
    paragraphs: [
      "Le nombre de passages est calculé à partir de vos jours d'intervention réels. Le dernier passage chronologique est celui qui pourra être transformé en Grand Ménage.",
    ],
  },
  {
    q: "Combien coûte un Grand Ménage dans mon abonnement ?",
    paragraphs: [
      "Le Grand Ménage est calculé à 70 DH par heure et par intervenante, avec un minimum de deux intervenantes pendant quatre heures. Le passage Grand Ménage bénéficie de la même remise d’abonnement que les passages standards. Les frais de transport restent calculés séparément, sans remise.",
    ],
  },
  {
    q: "Les frais de déplacement s'appliquent-ils au Grand Ménage ?",
    paragraphs: [
      "Oui, selon les règles de la ville. À Marrakech, ils sont de 50 DH par intervenante et par passage, y compris celui transformé en Grand Ménage.",
    ],
  },
  {
    q: "Les produits de nettoyage sont-ils fournis ?",
    paragraphs: [
      "Un kit de cinq produits peut être ajouté à la réservation pour 90 DH. Les torchons et serpillières sont proposés en option à 40 DH.",
    ],
  },
  {
    q: "Les horaires et les intervenantes sont-ils confirmés immédiatement ?",
    paragraphs: [
      "La demande est transmise à notre équipe qui confirme ensuite les disponibilités, notamment pour les besoins en plusieurs intervenantes.",
    ],
  },
  {
    q: "Quand dois-je régler mon ménage ponctuel ?",
    paragraphs: [
      "Vous réglez après l’intervention, en espèces, par virement bancaire ou par chèque. En cas d’annulations tardives répétées, un acompte peut être demandé pour les réservations suivantes. Cette règle ne concerne pas les abonnements.",
    ],
  },
  {
    q: "Que faire si je ne suis pas satisfait de mon ménage ?",
    paragraphs: [
      "Contactez notre service client. Nous examinons chaque réclamation et, si une mauvaise exécution de la prestation convenue relève de notre responsabilité, nous organisons une intervention corrective gratuite, selon nos disponibilités. Si la durée choisie est insuffisante ou si vous souhaitez des tâches supplémentaires, nous pouvons vous proposer un complément payant.",
    ],
  },
  {
    q: "Intervenez-vous à Marrakech ?",
    paragraphs: [
      "Oui. Le Ménage Standard est opérationnel à Marrakech, en ponctuel et en abonnement. Les créneaux sont confirmés selon la disponibilité des équipes. Les frais de transport y sont calculés automatiquement à raison de 50 DH par intervenante et par passage.",
    ],
  },
];

function formatMoney(n: number): string {
  return `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2, minimumFractionDigits: 0 })} DH`;
}

function newUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `am_std_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function MenageStandardInner() {
  const searchParams = useSearchParams();
  const { config } = useSiteConfig();
  const todayISO = useMemo(() => getTodayCasablancaISO(), []);
  const maxSubISO = useMemo(() => getMaxSubscriptionDateISO(todayISO), [todayISO]);

  const initialSub = searchParams.get("mode") === "abonnement";

  // Step & mode
  const [step, setStep] = useState<1 | 2>(1);
  const [mode, setMode] = useState<"once" | "subscription">(initialSub ? "subscription" : "once");

  useEffect(() => {
    if (searchParams.get("mode") === "abonnement") {
      setMode("subscription");
    }
  }, [searchParams]);

  // Location (194 zones + search + "other")
  const [city, setCity] = useState<OperationalCity>("Casablanca");
  const [zoneSearch, setZoneSearch] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [customNeighborhood, setCustomNeighborhood] = useState("");

  const filteredZones = useMemo(
    () => searchZones(city, zoneSearch, zoneId || undefined),
    [city, zoneSearch, zoneId]
  );

  const zoneLookup = useMemo(
    () => (zoneId ? lookupZone(city, zoneId) : null),
    [city, zoneId]
  );

  const zoneRequiresReview = Boolean(
    zoneId === "other" || (zoneLookup && zoneLookup.requiresReview)
  );

  // Form configuration
  const [house, setHouse] = useState<string>("Appartement");
  const [dirtHelper, setDirtHelper] = useState<"" | "light" | "medium" | "heavy">("");
  const [hours, setHours] = useState<number>(4);
  const [people, setPeople] = useState<number>(1);
  const [frequencyPerWeek, setFrequencyPerWeek] = useState<number>(1);
  const [expandedFreq, setExpandedFreq] = useState<boolean>(false);
  const [weekdays, setWeekdays] = useState<number[]>([3]); // Mercredi par défaut comme la maquette

  // Grand Ménage intégré
  const [grandEnabled, setGrandEnabled] = useState<boolean>(false);
  const [grandMonths, setGrandMonths] = useState<V6GrandMonths>("recurring");
  const [grandPeople, setGrandPeople] = useState<number>(2);
  const [grandHours, setGrandHours] = useState<number>(4);
  const [grandCustomHours, setGrandCustomHours] = useState<boolean>(false);

  // Date, créneau & options
  const [date, setDate] = useState<string>(todayISO);
  const [timeType, setTimeType] = useState<"flex" | "fixed">("flex");
  const [slot, setSlot] = useState<"matin" | "apres">("matin");
  const [fixedTime, setFixedTime] = useState<string>("09:00");
  const [products, setProducts] = useState<boolean>(false);
  const [cloths, setCloths] = useState<boolean>(false);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);

  // Step 2 — Coordonnées
  const [landmark, setLandmark] = useState("");
  const [fullName, setFullName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [sameWhats, setSameWhats] = useState(true);
  const [otherWhatsPrefix, setOtherWhatsPrefix] = useState("+212");
  const [otherWhatsNumber, setOtherWhatsNumber] = useState("");
  const [accepted, setAccepted] = useState(false);

  // Errors & Submission
  const [errorStep1, setErrorStep1] = useState("");
  const [errorStep2, setErrorStep2] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => newUuid());
  const [submittedResult, setSubmittedResult] = useState<{
    id: number;
    serverPrice: number | null;
    summaryText: string;
  } | null>(null);

  const subBlockRef = useRef<HTMLDivElement>(null);
  const bookingRef = useRef<HTMLDivElement>(null);

  const handleCityChange = (nextCity: OperationalCity) => {
    setCity(nextCity);
    setZoneSearch("");
    setZoneId("");
    setCustomNeighborhood("");
  };

  const handleFrequencyClick = (freq: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    setFrequencyPerWeek(freq);
    const defaultOrder = [1, 2, 3, 4, 5, 6, 0];
    setWeekdays((prev) => {
      if (prev.length === freq) return prev;
      if (prev.length > freq) return prev.slice(0, freq);
      const next = [...prev];
      for (const d of defaultOrder) {
        if (next.length >= freq) break;
        if (!next.includes(d)) next.push(d);
      }
      return next;
    });
    requestAnimationFrame(() => btn?.focus());
  };

  const handleWeekdayClick = (dayId: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    setWeekdays((prev) => {
      if (prev.includes(dayId)) {
        if (prev.length <= 1) return prev;
        return prev.filter((k) => k !== dayId);
      }
      if (prev.length < frequencyPerWeek) {
        return [...prev, dayId];
      }
      return [...prev.slice(1), dayId];
    });
    requestAnimationFrame(() => btn?.focus());
  };

  const pricing = useMemo(
    () =>
      calculateV6ClientPricing({
        service: "menage_standard",
        mode,
        city,
        zoneId,
        people,
        hours,
        startDateISO: date || todayISO,
        frequencyPerWeek,
        weekdays,
        products,
        cloths,
        grandEnabled,
        grandPeople,
        grandHours,
        grandMonths,
        todayISO,
      }),
    [
      mode,
      city,
      zoneId,
      people,
      hours,
      date,
      todayISO,
      frequencyPerWeek,
      weekdays,
      products,
      cloths,
      grandEnabled,
      grandPeople,
      grandHours,
      grandMonths,
    ]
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

  const firstMonthHasOnlyOne =
    mode === "subscription" &&
    grandEnabled &&
    grandMonths === "recurring" &&
    (pricing.months?.[0]?.count ?? 0) === 1;

  const zoneNoteMessage = (() => {
    if (!zoneId) {
      return `Sélectionnez votre quartier ou commune à ${city} pour calculer les éventuels frais de déplacement.`;
    }
    if (zoneRequiresReview) {
      return ZONE_VERIFICATION_MESSAGE;
    }
    if (zoneLookup?.fee === 0) {
      return `Zone couverte sans frais de déplacement supplémentaires (${zoneLookup.label}).`;
    }
    if (zoneLookup?.fee === 50) {
      return `Zone ${zoneLookup.label} : frais de déplacement de 50 DH par intervenante et par passage inclus dans l'estimation.`;
    }
    return "";
  })();

  const totalLabel =
    mode === "subscription" && pricing.primaryMonthName
      ? `Estimation ${pricing.primaryMonthName}`
      : "Estimation de la prestation";

  const totalNote = (() => {
    if (!zoneId) return "Hors transport non encore localisé";
    if (zoneRequiresReview) return "Hors frais de déplacement (zone à vérifier)";
    if (pricing.transportTotal && pricing.transportTotal > 0) {
      return `Inclut ${formatMoney(pricing.transportTotal)} de déplacement`;
    }
    return "Sans frais de déplacement supplémentaires";
  })();

  const validateStep1 = (): boolean => {
    if (!zoneId) {
      setErrorStep1("Veuillez sélectionner votre quartier ou commune avant de continuer.");
      return false;
    }
    if (zoneId === "other" && !customNeighborhood.trim()) {
      setErrorStep1("Veuillez préciser le nom de votre quartier.");
      return false;
    }
    if (!date || date < todayISO) {
      setErrorStep1("Veuillez choisir une date à partir d'aujourd'hui.");
      return false;
    }
    if (mode === "subscription") {
      if (date > maxSubISO) {
        setErrorStep1("La date de démarrage d'un abonnement ne peut pas dépasser la fin du mois suivant.");
        return false;
      }
      if (weekdays.length !== frequencyPerWeek) {
        setErrorStep1(`Veuillez sélectionner exactement ${frequencyPerWeek} jour(s) par semaine.`);
        return false;
      }
      const totalCount = (pricing.months?.[0]?.count || 0) + (pricing.months?.[1]?.count || 0);
      if (totalCount === 0) {
        setErrorStep1("Aucun passage ne correspond aux jours sélectionnés à partir de cette date.");
        return false;
      }
    }
    if (timeType === "fixed" && !fixedTime) {
      setErrorStep1("Veuillez sélectionner une heure de début précise.");
      return false;
    }
    setErrorStep1("");
    return true;
  };

  const handleNextOrSubmit = async () => {
    if (step === 1) {
      if (!validateStep1()) return;
      trackBookingStart(mode === "subscription" ? "abonnement-menage" : "menage-standard", "part");
      setStep(2);
      setErrorStep2("");
      bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Step 2 submit
    setErrorStep2("");
    if (!fullName.trim()) {
      setErrorStep2("Veuillez indiquer votre nom et prénom.");
      return;
    }
    if (!phoneNumber.trim()) {
      setErrorStep2("Veuillez indiquer votre numéro de téléphone.");
      return;
    }
    if (!accepted) {
      setErrorStep2("Veuillez cocher la case confirmant votre prise de connaissance du périmètre et des conditions.");
      return;
    }

    setIsSubmitting(true);
    try {
      const fullPhone = formatPhoneWithPrefix(phonePrefix, phoneNumber);
      const fullWa = sameWhats
        ? fullPhone
        : formatPhoneWithPrefix(otherWhatsPrefix, otherWhatsNumber || phoneNumber);

      const quartierLabel =
        zoneId === "other" ? customNeighborhood.trim() : zoneLookup?.label || "";
      const selectedDayNames = WEEKDAYS_ORDER.filter((d) => weekdays.includes(d.id)).map(
        (d) => d.label
      );
      const horaireLabel =
        timeType === "fixed"
          ? fixedTime
          : slot === "matin"
          ? "Le matin"
          : "L'après-midi";

      const result = await createDemande({
        service: mode === "subscription" ? "Ménage Standard — Abonnement" : "Ménage Standard",
        segment: "particulier",
        audience: "particulier",
        client_nom: fullName.trim(),
        client_phone: fullPhone,
        client_whatsapp: fullWa,
        client_ville: city,
        client_quartier: quartierLabel,
        client_address: landmark.trim() || `${quartierLabel}, ${city}`,
        date_intervention: date,
        heure_intervention: timeType === "fixed" ? fixedTime : undefined,
        preference_horaire: horaireLabel,
        frequency: mode === "subscription" ? "abonnement" : "oneshot",
        frequency_label:
          mode === "subscription"
            ? `${frequencyPerWeek} fois / semaine (${selectedDayNames.join(", ")})`
            : "Intervention ponctuelle",
        prix: displayedTotal,
        is_devis: zoneRequiresReview && pricing.total === null,
        source: mode === "subscription" ? "Site Web V6 — Abonnement" : "Site Web V6 — Ménage Standard",
        idempotency_key: idempotencyKey,
        formulaire_data: {
          pricing_engine: "v6_rc3",
          mode: mode === "subscription" ? "subscription" : "once",
          city,
          zone_id: zoneId,
          custom_zone: customNeighborhood.trim(),
          quartier: quartierLabel,
          property_type: house,
          housing_state_indicative: dirtHelper || undefined,
          people,
          hours,
          scheduling_type: timeType === "fixed" ? "fixed" : "flexible",
          scheduling_slot: timeType === "fixed" ? "fixed" : slot,
          fixed_time: timeType === "fixed" ? fixedTime : "",
          frequency_per_week: mode === "subscription" ? frequencyPerWeek : undefined,
          weekdays: mode === "subscription" ? weekdays : undefined,
          products,
          cloths,
          grand_enabled: mode === "subscription" ? grandEnabled : false,
          grand_people: mode === "subscription" && grandEnabled ? grandPeople : undefined,
          grand_hours: mode === "subscription" && grandEnabled ? grandHours : undefined,
          grand_months: mode === "subscription" && grandEnabled ? grandMonths : undefined,
          promo_code: appliedPromo?.code || undefined,
          landmark: landmark.trim() || undefined,
          accepted_scope: accepted,
        },
      });

      const srvPrice =
        result?.prix !== null && result?.prix !== undefined ? Number(result.prix) : displayedTotal;

      setSubmittedResult({
        id: result.id,
        serverPrice: Number.isFinite(srvPrice) ? srvPrice : displayedTotal,
        summaryText:
          mode === "subscription"
            ? `Abonnement ${frequencyPerWeek}x/sem · ${people} intervenante(s) × ${hours} h · ${city} (${quartierLabel})`
            : `Ménage ponctuel · ${people} intervenante(s) × ${hours} h · ${city} (${quartierLabel}) · ${date}`,
      });
    } catch (err) {
      setErrorStep2(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer votre demande pour le moment. Vos choix sont conservés : réessayez ou écrivez-nous sur WhatsApp."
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
    setOtherWhatsNumber("");
    setLandmark("");
    setAccepted(false);
    setDirtHelper("");
    setErrorStep1("");
    setErrorStep2("");
    setIdempotencyKey(newUuid());
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waConfirmHref = createWhatsAppLink(
    waNumber,
    submittedResult
      ? `Bonjour Agence Ménage, je viens d'envoyer la demande #${submittedResult.id} (${submittedResult.summaryText}).`
      : "Bonjour Agence Ménage, j'ai besoin d'aide pour ma réservation Ménage Standard."
  );

  const quartierDisplay =
    zoneId === "other" ? customNeighborhood.trim() || "Autre quartier" : zoneLookup?.label || "—";

  const selectedDaysDisplay = WEEKDAYS_ORDER.filter((d) => weekdays.includes(d.id))
    .map((d) => d.short)
    .join(", ");

  return (
    <div className="rc3-page">
      <Rc3Header />

      <main id="main-content" style={{ flex: 1 }}>
        {/* HERO + BOOKING CONFIGURATOR (2 colonnes fidèles à la maquette) */}
        <section className="rc3-hero">
          <div className="rc3-container rc3-herogrid">
            {/* Colonne gauche — Copy + Prix départ + Bouton Abonnement + Photo + Keyfacts */}
            <div className="rc3-heroCopy">
              <span className="rc3-tag">Pour particuliers • Casablanca · Rabat · Marrakech</span>
              <h1>Ménage standard à domicile, simple et flexible.</h1>
              <p className="rc3-lead">
                Un intérieur propre, ponctuellement ou en abonnement. Choisissez votre durée, votre
                équipe et votre planning, en quelques instants.
              </p>

              <div className="rc3-starting">
                <strong>Dès 240 DH</strong>
                <span>
                  4 h • 1 intervenante
                  <br />
                  Hors options et déplacements éventuels
                </span>
              </div>

              <div className="rc3-quickEntry">
                <button
                  type="button"
                  className="rc3-quickLink"
                  onClick={() => {
                    setMode("subscription");
                    setStep(1);
                    setErrorStep1("");
                    setTimeout(() => {
                      subBlockRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 40);
                  }}
                >
                  <strong>↻ Voir les abonnements et leurs remises</strong>
                  <span>7 formules hebdomadaires · jusqu’à −25 % →</span>
                </button>
              </div>

              <p className="rc3-quickTrust">
                ✓ Intervention ponctuelle ou abonnement · ✓ Équipe encadrée
              </p>

              <div className="rc3-heroPhoto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="Salon propre et lumineux — illustration du service Ménage Standard"
                  src="/assets/rc3/embedded/dda150ca619d7319c5bf.jpg"
                />
                <small>Visuel illustratif</small>
              </div>

              <div className="rc3-keyfacts">
                <div>
                  <b>1 à 8</b>
                  <small>intervenantes</small>
                </div>
                <div>
                  <b>4 à 8 h</b>
                  <small>durée au choix</small>
                </div>
                <div>
                  <b>2 étapes</b>
                  <small>pour réserver</small>
                </div>
              </div>
            </div>

            {/* Colonne droite — Carte de réservation blanche */}
            <div className="rc3-booking" id="reservation" ref={bookingRef}>
              <div className="rc3-bookHead">
                <span className="rc3-eyebrow">Votre réservation</span>
                <h2>
                  {submittedResult
                    ? `Demande #${submittedResult.id} enregistrée`
                    : step === 1
                    ? "Configurez votre ménage"
                    : "Finalisez votre demande"}
                </h2>
                <p className="rc3-micro" style={{ margin: 0 }}>
                  Deux étapes, sans engagement immédiat sur la disponibilité.
                </p>
                <div className="rc3-progress">
                  <span className="on" />
                  <span className={step === 2 || submittedResult ? "on" : ""} />
                </div>
              </div>

              {submittedResult ? (
                <div style={{ padding: 26, textAlign: "center" }}>
                  <div style={{ fontSize: 54, color: "var(--green)", lineHeight: 1 }}>✓</div>
                  <h3 style={{ fontSize: 21, fontWeight: 850, margin: "10px 0 8px" }}>
                    Merci ! Votre demande est enregistrée.
                  </h3>
                  <p className="rc3-muted" style={{ fontSize: 13.5, marginBottom: 14 }}>
                    Notre équipe vérifie les disponibilités et vous contacte rapidement par téléphone
                    ou WhatsApp pour confirmer votre créneau.
                  </p>
                  <div className="rc3-note" style={{ textAlign: "left", marginBottom: 16 }}>
                    <div>
                      <strong>Référence :</strong> #{submittedResult.id}
                    </div>
                    <div>
                      <strong>Prestation :</strong> {submittedResult.summaryText}
                    </div>
                    <div>
                      <strong>Montant estimé :</strong>{" "}
                      {submittedResult.serverPrice !== null
                        ? formatMoney(submittedResult.serverPrice)
                        : "À confirmer selon votre secteur"}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                    <a
                      href={waConfirmHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsappClick("standard_confirmation", "particulier")}
                      className="rc3-btn"
                      style={{ background: "#1fa855" }}
                    >
                      Confirmer sur WhatsApp
                    </a>
                    <button type="button" className="rc3-btn secondary" onClick={handleRestart}>
                      Faire une nouvelle demande
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {step === 1 ? (
                    <div className="rc3-bookBody">
                      {/* Ville & Quartier (194 zones + recherche + Autre) */}
                      <div className="rc3-fieldset">
                        <div className="rc3-row2">
                          <div>
                            <label className="rc3-fieldlabel" htmlFor="city">
                              Ville *
                            </label>
                            <select
                              id="city"
                              className="rc3-field"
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
                            <label className="rc3-fieldlabel" htmlFor="locationChoice">
                              Quartier ou commune *
                            </label>
                            <label htmlFor="locationSearch" className="am-location-search-label">
                              Rechercher un quartier (facultatif)
                            </label>
                            <input
                              id="locationSearch"
                              className="rc3-field"
                              type="search"
                              value={zoneSearch}
                              onChange={(e) => setZoneSearch(e.target.value)}
                              placeholder="Ex. Agdal, Maarif, Guéliz"
                              autoComplete="off"
                              style={{ marginBottom: 6 }}
                            />
                            <select
                              id="locationChoice"
                              className="rc3-field"
                              value={zoneId}
                              onChange={(e) => setZoneId(e.target.value)}
                            >
                              <option value="">Choisir un quartier ({filteredZones.length})…</option>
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

                            {zoneId === "other" && (
                              <div style={{ marginTop: 8 }}>
                                <label className="rc3-fieldlabel" htmlFor="neighborhood">
                                  Précisez votre quartier *
                                </label>
                                <input
                                  id="neighborhood"
                                  className="rc3-field"
                                  value={customNeighborhood}
                                  onChange={(e) => setCustomNeighborhood(e.target.value)}
                                  placeholder="Votre quartier"
                                  autoComplete="address-level3"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        {zoneRequiresReview ? (
                          <div className="am-location-review" role="status">
                            {zoneNoteMessage}
                          </div>
                        ) : (
                          <div className="rc3-note" role="status" style={{ marginTop: 9 }}>
                            {zoneNoteMessage}
                          </div>
                        )}
                      </div>

                      {/* Formule : Une fois vs Abonnement */}
                      <div className="rc3-fieldset">
                        <span className="rc3-fieldlabel">Votre formule</span>
                        <div className="rc3-modeGrid">
                          <button
                            type="button"
                            className={`rc3-mode ${mode === "once" ? "active" : ""}`}
                            onClick={() => {
                              setMode("once");
                              setErrorStep1("");
                            }}
                          >
                            <strong>{mode === "once" ? "✓ " : ""}Une fois</strong>
                            <small>Intervention ponctuelle</small>
                          </button>
                          <button
                            type="button"
                            className={`rc3-mode ${mode === "subscription" ? "active" : ""}`}
                            onClick={() => {
                              setMode("subscription");
                              setErrorStep1("");
                            }}
                          >
                            <strong>{mode === "subscription" ? "✓ " : ""}Abonnement</strong>
                            <small>Jusqu&apos;à −25 % sur tous les passages, Grand Ménage compris</small>
                          </button>
                        </div>
                      </div>

                      {/* Type de logement */}
                      <div className="rc3-fieldset">
                        <span className="rc3-fieldlabel">Type de logement</span>
                        <div className="rc3-choiceGrid">
                          {HOUSES.map((h) => (
                            <button
                              key={h}
                              type="button"
                              className={`rc3-choice ${house === h ? "active" : ""}`}
                              onClick={() => setHouse(h)}
                            >
                              {house === h ? "✓ " : ""}
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Aide au dimensionnement (identique à la maquette #am-dimension) */}
                      <details className="am-dimension">
                        <summary>Vous ne savez pas combien d’heures choisir ?</summary>
                        <div className="am-dim-inner">
                          <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
                            <legend>Dans quel état se trouve votre logement actuellement ?</legend>
                            {(
                              [
                                {
                                  id: "light",
                                  title: "Bien entretenu",
                                  desc: "Ménage régulier, peu de poussière et de salissures.",
                                },
                                {
                                  id: "medium",
                                  title: "Moyennement sale",
                                  desc: "Poussière, traces et salissures nécessitant davantage de temps.",
                                },
                                {
                                  id: "heavy",
                                  title: "Très sale",
                                  desc: "Salissures accumulées, graisse ou absence d’entretien prolongée.",
                                },
                              ] as const
                            ).map((item) => (
                              <label
                                key={item.id}
                                className={dirtHelper === item.id ? "selected" : ""}
                              >
                                <input
                                  type="radio"
                                  name="am-dim-dirt"
                                  value={item.id}
                                  checked={dirtHelper === item.id}
                                  onChange={() => setDirtHelper(item.id)}
                                />
                                <span>
                                  <strong>{item.title}</strong>
                                  <span>{item.desc}</span>
                                </span>
                              </label>
                            ))}
                          </fieldset>

                          {dirtHelper && (
                            <div className="am-dim-result" role="status" aria-live="polite">
                              <p style={{ margin: "0 0 4px" }}>
                                Notre conseil pour un logement d’environ 100 m², normalement meublé
                                et rangé.
                              </p>
                              <strong>{DIM_CHOICES[dirtHelper].title}</strong>
                              <p style={{ margin: "4px 0" }}>{DIM_CHOICES[dirtHelper].desc}</p>
                              <p className="rc3-micro" style={{ margin: "4px 0 0" }}>
                                Conseil indicatif, sans garantie de résultat intégral dans le temps
                                choisi. Vous restez libre de choisir votre configuration.
                              </p>
                              <div style={{ marginTop: 8, display: "flex", gap: 14, flexWrap: "wrap" }}>
                                {dirtHelper === "heavy" && (
                                  <Link
                                    href="/services/particulier/grand-menage"
                                    style={{
                                      color: "#075c51",
                                      fontWeight: 700,
                                      textDecoration: "underline",
                                    }}
                                  >
                                    Découvrir le Grand Ménage →
                                  </Link>
                                )}
                                <Link
                                  href="/contact"
                                  style={{
                                    color: "#075c51",
                                    fontWeight: 700,
                                    textDecoration: "underline",
                                  }}
                                >
                                  Besoin d’un conseil ? Contactez-nous
                                </Link>
                              </div>
                            </div>
                          )}
                        </div>
                      </details>

                      {/* Durée & Nombre d'intervenantes */}
                      <div className="rc3-row2">
                        <div className="rc3-fieldset">
                          <span className="rc3-fieldlabel">Durée par intervenante</span>
                          <div className="rc3-choiceGrid">
                            {HOURS_LIST.map((h) => (
                              <button
                                key={h}
                                type="button"
                                className={`rc3-choice ${hours === h ? "active" : ""}`}
                                onClick={() => {
                                  setHours(h);
                                  if (!grandCustomHours) setGrandHours(h);
                                }}
                              >
                                {hours === h ? "✓ " : ""}
                                {h}h
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="rc3-fieldset">
                          <span className="rc3-fieldlabel">Nombre d&apos;intervenantes</span>
                          <div className="rc3-counter">
                            <button
                              type="button"
                              aria-label="Diminuer le nombre d'intervenantes"
                              disabled={people <= 1}
                              onClick={() => setPeople((p) => Math.max(1, p - 1))}
                            >
                              −
                            </button>
                            <span>{people}</span>
                            <button
                              type="button"
                              aria-label="Augmenter le nombre d'intervenantes"
                              disabled={people >= 8}
                              onClick={() => setPeople((p) => Math.min(8, p + 1))}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Bloc Abonnement */}
                      {mode === "subscription" && (
                        <div id="subscriptionBlock" ref={subBlockRef}>
                          <div className="rc3-subscriptionIntro">
                            ↻ Configurez votre abonnement : fréquence, jours et calendrier
                          </div>
                          <p className="rc3-micro" style={{ margin: "0 0 12px" }}>
                            Premier mois : règlement en début de période. Renouvellement : règlement
                            avant le 25 du mois précédent. Sans engagement au-delà du mois souscrit.
                          </p>

                          <div className="rc3-fieldset">
                            <span className="rc3-fieldlabel">Fréquence de passage</span>
                            <div className="rc3-freqGrid">
                              {[1, 2, 3, 4, 5, 6, 7]
                                .slice(0, expandedFreq ? 7 : 4)
                                .map((freq) => {
                                  const pct = Math.round(V6_SUBSCRIPTION_DISCOUNTS[freq - 1] * 100);
                                  return (
                                    <button
                                      key={freq}
                                      type="button"
                                      data-am-focus-key={`freq-${freq}`}
                                      aria-pressed={frequencyPerWeek === freq}
                                      className={`rc3-freq ${frequencyPerWeek === freq ? "active" : ""}`}
                                      onClick={(e) => handleFrequencyClick(freq, e)}
                                    >
                                      <span className="rc3-discount">−{pct} %</span>
                                      <b>{freq} fois / semaine</b>
                                      <small>{freq === 7 ? "Tous les jours" : "Jours au choix"}</small>
                                    </button>
                                  );
                                })}
                            </div>
                            <button
                              type="button"
                              className="rc3-linkbtn"
                              onClick={() => setExpandedFreq((prev) => !prev)}
                            >
                              {expandedFreq
                                ? "Voir moins de fréquences ⌃"
                                : "Voir les 3 autres fréquences ⌄"}
                            </button>
                          </div>

                          <div className="rc3-fieldset">
                            <span className="rc3-fieldlabel">
                              Vos jours de passage ({weekdays.length}/{frequencyPerWeek})
                            </span>
                            <div className="rc3-weekdays">
                              {WEEKDAYS_ORDER.map((day) => {
                                const isSelected = weekdays.includes(day.id);
                                return (
                                  <button
                                    key={day.id}
                                    type="button"
                                    data-am-focus-key={`day-${day.id}`}
                                    aria-pressed={isSelected}
                                    className={`rc3-day ${isSelected ? "active" : ""}`}
                                    onClick={(e) => handleWeekdayClick(day.id, e)}
                                  >
                                    {day.short}
                                  </button>
                                );
                              })}
                            </div>
                            <p className="rc3-micro" style={{ margin: "5px 0 0" }}>
                              Jours choisis : {selectedDaysDisplay || "aucun"}.
                            </p>
                          </div>

                          {/* Option Grand Ménage sur le dernier passage du mois */}
                          <details className="rc3-accordion rc3-addon">
                            <summary>
                              <span>✨ Un Grand Ménage sur le dernier passage du mois</span>
                              <span className="rc3-addonBadge">Option</span>
                            </summary>
                            <div className="rc3-inside">
                              <div className="rc3-addonToggle">
                                <div>
                                  <strong>Remplacer un passage standard par un Grand Ménage</strong>
                                  <small>Un seul passage est remplacé : aucun passage ajouté.</small>
                                </div>
                                <input
                                  aria-label="Activer le Grand Ménage mensuel"
                                  type="checkbox"
                                  checked={grandEnabled}
                                  onChange={(e) => setGrandEnabled(e.target.checked)}
                                />
                              </div>

                              {grandEnabled && (
                                <div style={{ marginTop: 12 }}>
                                  <div style={{ marginBottom: 12 }}>
                                    <label className="rc3-fieldlabel" htmlFor="grandMonths">
                                      Quand appliquer cette option ?
                                    </label>
                                    <select
                                      id="grandMonths"
                                      className="rc3-field"
                                      value={grandMonths}
                                      onChange={(e) =>
                                        setGrandMonths(e.target.value as V6GrandMonths)
                                      }
                                    >
                                      <option value="recurring">Chaque mois de l&apos;abonnement</option>
                                      <option value="current">Mois en cours seulement</option>
                                      <option value="next">Mois prochain seulement</option>
                                    </select>
                                    <p className="rc3-micro" style={{ margin: "6px 0 0" }}>
                                      Le dernier passage chronologique du mois devient un Grand
                                      Ménage, même si ce mois compte 4 ou 5 passages.
                                    </p>
                                  </div>

                                  <div className="rc3-row2">
                                    <div>
                                      <span className="rc3-fieldlabel">Équipe Grand Ménage</span>
                                      <div className="rc3-counter">
                                        <button
                                          type="button"
                                          aria-label="Diminuer l'équipe grand ménage"
                                          disabled={grandPeople <= 2}
                                          onClick={() => setGrandPeople((p) => Math.max(2, p - 1))}
                                        >
                                          −
                                        </button>
                                        <span>{grandPeople}</span>
                                        <button
                                          type="button"
                                          aria-label="Augmenter l'équipe grand ménage"
                                          disabled={grandPeople >= 8}
                                          onClick={() => setGrandPeople((p) => Math.min(8, p + 1))}
                                        >
                                          +
                                        </button>
                                      </div>
                                    </div>

                                    <div>
                                      <label className="rc3-fieldlabel" htmlFor="grandHours">
                                        Durée Grand Ménage
                                      </label>
                                      <select
                                        id="grandHours"
                                        className="rc3-field"
                                        value={grandHours}
                                        onChange={(e) => {
                                          setGrandCustomHours(true);
                                          setGrandHours(Number(e.target.value));
                                        }}
                                      >
                                        {[4, 5, 6, 7, 8].map((h) => (
                                          <option key={h} value={h}>
                                            {h} heures
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>

                                  <div className="rc3-note" style={{ marginTop: 10 }}>
                                    Grand Ménage : 70 DH/h/intervenante, minimum 2 personnes × 4 h.{" "}
                                    <Link
                                      href="/services/particulier/grand-menage"
                                      style={{ textDecoration: "underline", fontWeight: 700 }}
                                    >
                                      Voir les prestations spécifiques
                                    </Link>
                                    .
                                  </div>
                                  <div className="rc3-warning" style={{ marginTop: 8 }}>
                                    La remise de votre fréquence d’abonnement s’applique aussi au
                                    Grand Ménage qui remplace le dernier passage du mois. Aucun
                                    supplément de transport n’est remisé.
                                  </div>
                                </div>
                              )}
                            </div>
                          </details>
                        </div>
                      )}

                      {/* Date souhaitée */}
                      <div className="rc3-fieldset">
                        <label className="rc3-fieldlabel" htmlFor="date">
                          {mode === "subscription" ? "Date de démarrage" : "Date souhaitée"}
                        </label>
                        <input
                          id="date"
                          className="rc3-field"
                          type="date"
                          min={todayISO}
                          max={mode === "subscription" ? maxSubISO : undefined}
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                        />
                      </div>

                      {/* Créneau */}
                      <div className="rc3-fieldset">
                        <span className="rc3-fieldlabel">Créneau</span>
                        <div className="rc3-row2">
                          <select
                            aria-label="Type de créneau"
                            className="rc3-field"
                            value={timeType}
                            onChange={(e) => setTimeType(e.target.value as "flex" | "fixed")}
                          >
                            <option value="flex">Créneau flexible</option>
                            <option value="fixed">Heure de début précise</option>
                          </select>
                          {timeType === "flex" ? (
                            <select
                              aria-label="Créneau souhaité"
                              className="rc3-field"
                              value={slot}
                              onChange={(e) => setSlot(e.target.value as "matin" | "apres")}
                            >
                              <option value="matin">Le matin</option>
                              <option value="apres">L&apos;après-midi</option>
                            </select>
                          ) : (
                            <select
                              aria-label="Heure de début"
                              className="rc3-field"
                              value={fixedTime}
                              onChange={(e) => setFixedTime(e.target.value)}
                            >
                              {FIXED_HOURS.map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>

                      {/* Calendrier 2 mois (Abonnement) */}
                      {mode === "subscription" && pricing.months && (
                        <div className="rc3-fieldset">
                          <span className="rc3-fieldlabel">
                            Votre calendrier : mois en cours et suivant
                          </span>
                          <div className="rc3-miniMonths">
                            {pricing.months.map((m) => {
                              const isPrimary = pricing.primaryMonthOffset === m.offset && m.hasPassages;
                              return (
                                <div
                                  key={m.name}
                                  className={`rc3-month ${isPrimary ? "active-month" : ""}`}
                                >
                                  <b>{m.name}</b>
                                  {!m.hasPassages ? (
                                    <small style={{ display: "block", marginTop: 6 }}>
                                      Aucun passage prévu sur ce mois.
                                    </small>
                                  ) : (
                                    <>
                                      <small>
                                        {m.count} passage{m.count > 1 ? "s" : ""}
                                        {m.grandCount > 0 ? " (dont 1 Grand Ménage)" : ""}
                                      </small>
                                      <strong>
                                        {m.total !== null ? formatMoney(m.total) : "À confirmer"}
                                      </strong>
                                      <div className="rc3-rows">
                                        <div>Main-d&apos;œuvre : {formatMoney(m.laborNet)}</div>
                                        {m.optionsTotal > 0 && (
                                          <div>Options démarrage : +{formatMoney(m.optionsTotal)}</div>
                                        )}
                                        <div>
                                          Transport :{" "}
                                          {m.transportTotal !== null
                                            ? formatMoney(m.transportTotal)
                                            : "à vérifier"}
                                        </div>
                                        {m.grandDate && <em>Grand Ménage le {m.grandDate}</em>}
                                      </div>
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {firstMonthHasOnlyOne && (
                            <p className="rc3-warning" style={{ margin: "8px 0 0" }}>
                              Attention : votre premier mois ne comporte qu’un passage programmé. Si
                              vous activez le Grand Ménage chaque mois, ce passage sera lui-même un
                              Grand Ménage.
                            </p>
                          )}
                          <p className="rc3-micro" style={{ margin: "7px 0 0" }}>
                            Selon les jours choisis, une 5ᵉ occurrence hebdomadaire peut modifier le
                            nombre de passages et le montant.
                          </p>
                        </div>
                      )}

                      {/* Produits & options */}
                      <details className="rc3-accordion">
                        <summary>🧴 Produits et options (+90 DH / +40 DH)</summary>
                        <div className="rc3-inside">
                          <p className="rc3-micro" style={{ marginBottom: 10 }}>
                            Le kit comprend nettoyant multi-usage, produit vitres/dégraissant,
                            produit vaisselle, bois/parquets et neutralisant d&apos;odeur. Ces
                            produits sont fournis uniquement si le kit est sélectionné.
                          </p>
                          <label className="rc3-checkline" style={{ marginBottom: 10 }}>
                            <input
                              type="checkbox"
                              checked={products}
                              onChange={(e) => setProducts(e.target.checked)}
                            />
                            <span>Kit produits : +90 DH</span>
                          </label>
                          <label className="rc3-checkline">
                            <input
                              type="checkbox"
                              checked={cloths}
                              onChange={(e) => setCloths(e.target.checked)}
                            />
                            <span>Torchons et serpillières : +40 DH</span>
                          </label>
                          {mode === "subscription" && (
                            <p className="rc3-micro" style={{ margin: "10px 0 0" }}>
                              Produits et textiles : facturés une seule fois au démarrage de
                              l’abonnement. Renouvellement uniquement sur demande.
                            </p>
                          )}
                        </div>
                      </details>

                      {errorStep1 && (
                        <p className="rc3-error" role="alert">
                          {errorStep1}
                        </p>
                      )}

                      <div className="rc3-note" style={{ marginTop: 10 }}>
                        Votre demande sera confirmée par notre équipe selon les disponibilités.
                      </div>
                    </div>
                  ) : (
                    /* ÉTAPE 2 */
                    <div className="rc3-bookBody">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <button
                          type="button"
                          className="rc3-back"
                          onClick={() => {
                            setStep(1);
                            setErrorStep2("");
                          }}
                        >
                          ← Modifier ma prestation
                        </button>
                        <button
                          type="button"
                          onClick={() => window.dispatchEvent(new Event("am-open-help-dialog"))}
                          style={{
                            border: 0,
                            background: "none",
                            color: "#075b50",
                            fontSize: 13,
                            textDecoration: "underline",
                            padding: "0 0 13px",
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

                      <details className="rc3-accordion" open>
                        <summary>📍 Précisions d&apos;adresse (facultatif)</summary>
                        <div className="rc3-inside">
                          <input
                            aria-label="Indication d’adresse"
                            className="rc3-field"
                            value={landmark}
                            onChange={(e) => setLandmark(e.target.value)}
                            placeholder="Résidence, étage, point de repère…"
                          />
                        </div>
                      </details>

                      <div className="rc3-fieldset">
                        <span className="rc3-fieldlabel">Vos coordonnées</span>

                        <label className="am-contact-label" htmlFor="fullName">
                          Nom et prénom *
                        </label>
                        <input
                          id="fullName"
                          className="rc3-field"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          autoComplete="name"
                          placeholder="Votre nom complet"
                          maxLength={200}
                        />

                        <label className="am-contact-label" htmlFor="phone">
                          Téléphone *
                        </label>
                        <div style={{ display: "flex", gap: 8 }}>
                          <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                          <input
                            id="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            className="rc3-field"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="06 XX XX XX XX"
                          />
                        </div>

                        <label className="rc3-checkline" style={{ marginTop: 10 }}>
                          <input
                            type="checkbox"
                            checked={sameWhats}
                            onChange={(e) => setSameWhats(e.target.checked)}
                          />
                          <span>Ce numéro est également mon WhatsApp</span>
                        </label>

                        {!sameWhats && (
                          <div style={{ marginTop: 8 }}>
                            <label className="am-contact-label" htmlFor="otherWhats">
                              Autre numéro WhatsApp <small>(facultatif)</small>
                            </label>
                            <div style={{ display: "flex", gap: 8 }}>
                              <PhonePrefixSelect
                                value={otherWhatsPrefix}
                                onValueChange={setOtherWhatsPrefix}
                              />
                              <input
                                id="otherWhats"
                                type="tel"
                                inputMode="tel"
                                className="rc3-field"
                                value={otherWhatsNumber}
                                onChange={(e) => setOtherWhatsNumber(e.target.value)}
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

                      <details className="rc3-accordion">
                        <summary>🏷️ J&apos;ai un code promotionnel</summary>
                        <div className="rc3-inside">
                          <PromoCodeInput
                            segment="particulier"
                            service="Ménage Standard"
                            city={city}
                            bookingMode={mode}
                            orderAmount={pricing.laborTotal}
                            getPhoneNumber={() => formatPhoneWithPrefix(phonePrefix, phoneNumber)}
                            onApplyPromo={setAppliedPromo}
                          />
                          <p className="rc3-micro" style={{ margin: "8px 0 0" }}>
                            Une remise n&apos;est appliquée qu&apos;après validation réelle par le
                            système. Elle porte sur les prestations éligibles, hors transport.
                          </p>
                        </div>
                      </details>

                      {/* Récapitulatif de la demande */}
                      <div className="rc3-fieldset">
                        <span className="rc3-fieldlabel">Récapitulatif de votre demande</span>
                        <div className="rc3-summaryBox">
                          <div className="rc3-sumRow">
                            <span>Formule</span>
                            <b>
                              {mode === "subscription"
                                ? `Abonnement (${frequencyPerWeek}x/sem · −${Math.round(pricing.discountRate * 100)} %)`
                                : "Ponctuel (1 fois)"}
                            </b>
                          </div>
                          <div className="rc3-sumRow">
                            <span>Zone</span>
                            <b>
                              {city} — {quartierDisplay}
                            </b>
                          </div>
                          <div className="rc3-sumRow">
                            <span>Configuration</span>
                            <b>
                              {house} · {people} pers. × {hours} h
                            </b>
                          </div>
                          <div className="rc3-sumRow">
                            <span>Date &amp; créneau</span>
                            <b>
                              {date} ·{" "}
                              {timeType === "fixed"
                                ? fixedTime
                                : slot === "matin"
                                ? "Matin"
                                : "Après-midi"}
                            </b>
                          </div>
                          {mode === "subscription" && (
                            <div className="rc3-sumRow">
                              <span>Jours</span>
                              <b>{selectedDaysDisplay}</b>
                            </div>
                          )}
                          {pricing.optionsTotal > 0 && (
                            <div className="rc3-sumRow">
                              <span>Options produits / textiles</span>
                              <b>+{formatMoney(pricing.optionsTotal)}</b>
                            </div>
                          )}
                          <div className="rc3-sumRow">
                            <span>Transport</span>
                            <b>
                              {pricing.transportTotal !== null
                                ? formatMoney(pricing.transportTotal)
                                : "À confirmer"}
                            </b>
                          </div>
                          {discountFromPromo > 0 && (
                            <div className="rc3-sumRow" style={{ color: "var(--green)" }}>
                              <span>Code {appliedPromo?.code}</span>
                              <b>−{formatMoney(discountFromPromo)}</b>
                            </div>
                          )}
                          <div className="rc3-sumRow total">
                            <span>{totalLabel}</span>
                            <b>{displayedTotal !== null ? formatMoney(displayedTotal) : "—"}</b>
                          </div>
                        </div>
                      </div>

                      <details className="rc3-accordion">
                        <summary>☑ Voir les prestations incluses et exclues</summary>
                        <div className="rc3-inside">
                          <p className="rc3-micro" style={{ marginBottom: 6 }}>
                            <strong>Ménage standard :</strong> sols, pièces de vie, cuisine courante,
                            sanitaires, vaisselle courante, lits, vitres intérieures accessibles.
                          </p>
                          <p className="rc3-micro" style={{ marginBottom: grandEnabled ? 6 : 0 }}>
                            <strong>Exclus :</strong> repassage, lessive, intérieur des appareils et
                            placards, grands nettoyages intensifs, meubles lourds et travaux après
                            chantier.
                          </p>
                          {mode === "subscription" && grandEnabled && (
                            <p className="rc3-micro" style={{ marginBottom: 0 }}>
                              <strong>Grand Ménage en option :</strong> nettoyage approfondi selon
                              périmètre spécifique, placards intérieurs vidés, réfrigérateur préparé,
                              zones accessibles ; pas de déplacement de mobilier très lourd ou
                              dangereux.
                            </p>
                          )}
                        </div>
                      </details>

                      <p className="am-privacy-notice">
                        Vos informations servent à traiter votre demande.{" "}
                        <Link href="/confidentialite">Confidentialité</Link> ·{" "}
                        <Link href="/conditions-generales">Conditions générales</Link>.
                      </p>

                      <label className="rc3-checkline">
                        <input
                          type="checkbox"
                          checked={accepted}
                          onChange={(e) => setAccepted(e.target.checked)}
                        />
                        <span>
                          J&apos;ai pris connaissance du périmètre et des conditions de ma demande.
                        </span>
                      </label>

                      {errorStep2 && (
                        <p className="rc3-error" role="alert">
                          {errorStep2}
                        </p>
                      )}

                      <p className="rc3-micro" style={{ margin: "10px 0 0" }}>
                        L&apos;envoi constitue une demande. Les horaires et disponibilités restent à
                        confirmer par Agence Ménage.
                      </p>
                    </div>
                  )}

                  {/* Footer collant interne de la carte */}
                  <div className="rc3-bookFooter">
                    <div className="rc3-minitotal">
                      <div>
                        <span className="rc3-eyebrow" style={{ letterSpacing: 0 }}>
                          {totalLabel}
                        </span>
                        <div className="rc3-micro">{totalNote}</div>
                      </div>
                      <b>{displayedTotal !== null ? formatMoney(displayedTotal) : "—"}</b>
                    </div>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      className="rc3-btn full"
                      style={{ marginTop: 12 }}
                      onClick={handleNextOrSubmit}
                    >
                      {step === 1
                        ? "Continuer →"
                        : isSubmitting
                        ? "Enregistrement en cours…"
                        : "Envoyer ma demande"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2 — Prestations incluses / exclues */}
        <section className="rc3-sections white" id="prestations">
          <div className="rc3-container">
            <div className="rc3-heading">
              <span className="rc3-eyebrow">Prestations et limites</span>
              <h2>Un ménage standard aux tâches clairement définies.</h2>
              <p>Tout ce que comprend votre ménage, pour savoir exactement à quoi vous attendre.</p>
            </div>
            <div className="rc3-infoCols">
              <div className="rc3-info plus">
                <h3>✓ Ce qui est inclus</h3>
                <ul>
                  <li>Entretien courant des sols, pièces de vie et sanitaires</li>
                  <li>Dépoussiérage des surfaces accessibles</li>
                  <li>Nettoyage courant de la cuisine et vaisselle habituelle</li>
                  <li>Lits et changement de draps propres fournis</li>
                  <li>Vitres intérieures accessibles, miroirs et balcons sécurisés</li>
                  <li>Rangement léger dans le temps réservé</li>
                </ul>
              </div>
              <div className="rc3-info minus">
                <h3>× Ce qui n&apos;est pas inclus</h3>
                <ul>
                  <li>Lessive, repassage, rangement approfondi</li>
                  <li>Intérieur du four, réfrigérateur, appareils, placards et tiroirs</li>
                  <li>Saletés anciennes, graisses et tartre fortement incrustés</li>
                  <li>Nettoyage après travaux, post-sinistre ou remise en état</li>
                  <li>Déplacement de meubles très lourds, nettoyage en hauteur</li>
                  <li>Garde d&apos;enfants et préparation des repas</li>
                </ul>
              </div>
            </div>
            <p className="rc3-warning" style={{ marginTop: 20 }}>
              Les tâches sont réalisées dans la limite du temps et de l&apos;effectif réservés. Une
              prestation exclue ne devient pas incluse parce qu&apos;il reste du temps.
            </p>
          </div>
        </section>

        {/* SECTION 3 — Abonnement + Grand Ménage mensuel */}
        <section className="rc3-sections soft">
          <div className="rc3-container">
            <div className="rc3-heading">
              <span className="rc3-eyebrow">Un abonnement qui s&apos;adapte à votre quotidien</span>
              <h2>Et parfois, un Grand Ménage à la place d&apos;un passage.</h2>
              <p>
                Vous choisissez vos jours habituels, puis activez l&apos;option quand vous souhaitez
                que le dernier passage du mois soit plus approfondi.
              </p>
            </div>
            <div className="rc3-infoCols">
              <div className="rc3-info">
                <h3>Abonnement standard</h3>
                <p className="rc3-muted">
                  Une équipe de 1 à 8 intervenantes, de 4 à 8 heures, selon la fréquence de 1 à 7
                  fois par semaine.
                </p>
                <p style={{ marginBottom: 0 }}>
                  <strong>
                    Remise d’abonnement sur tous les passages, y compris le Grand Ménage : jusqu’à
                    −25 %.
                  </strong>
                </p>
              </div>
              <div className="rc3-info">
                <h3>Option Grand Ménage mensuel</h3>
                <p className="rc3-muted">
                  Le dernier passage programmé du mois est remplacé par un Grand Ménage, avec 2
                  intervenantes minimum et la même remise d’abonnement que les autres passages.
                </p>
                <p style={{ marginBottom: 0 }}>
                  <strong>Ce n&apos;est pas un passage supplémentaire.</strong>
                </p>
              </div>
            </div>
            <p className="rc3-micro" style={{ marginTop: 13 }}>
              La répartition exacte et le calcul des deux prochains mois restent visibles avant
              l&apos;envoi. Pour les mois suivants, le calendrier sera recalculé selon les jours
              programmés.
            </p>
          </div>
        </section>

        {/* SECTION 4 — FAQ 14 questions (grille 2 colonnes) */}
        <section className="rc3-sections white" id="faq">
          <div className="rc3-container">
            <div className="rc3-heading">
              <span className="rc3-eyebrow">Questions fréquentes</span>
              <h2>Les réponses avant de réserver</h2>
            </div>
            <div className="rc3-faqCols">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  {item.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5 — Bandeau CTA sombre */}
        <section className="rc3-seoCta">
          <div
            className="rc3-container"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div>
              <h2 style={{ fontSize: 26, fontWeight: 850, marginBottom: 4, color: "#fff" }}>
                Prêt à organiser votre ménage ?
              </h2>
              <p style={{ margin: 0, color: "#d9f0e6", fontSize: 15 }}>
                Ponctuel, en abonnement ou avec Grand Ménage mensuel.
              </p>
            </div>
            <a className="rc3-btn secondary" href="#reservation">
              Configurer ma prestation ↑
            </a>
          </div>
        </section>
      </main>

      <Rc3Footer />
    </div>
  );
}

export default function MenageStandardClient() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#f4faf7" }} />}>
      <MenageStandardInner />
    </Suspense>
  );
}
