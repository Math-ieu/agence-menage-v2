"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ClipboardCheck, MapPin, PackagePlus, RefreshCw, Sparkles, Tag } from "lucide-react";
import "@/styles/base.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FormPrivacyNotice from "@/components/FormPrivacyNotice";
import { type AppliedPromo } from "@/components/PromoCodeInput";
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
import {
  V6_SUBSCRIPTION_DISCOUNTS,
  calculateV6ClientPricing,
  formatDateFr,
  getMaxSubscriptionDateISO,
  type V6GrandMonths,
} from "@/lib/v6-pricing";
import {
  evaluatePublicSlot,
  getCasablancaClockNow,
  isFixedHourAvailable,
  isFlexibleSlotAvailable,
  useCasablancaClock,
  type SlotSuggestion,
} from "@/lib/schedule-rules";
import {
  createDemande,
  fetchPublicPricingQuote,
  validatePromoCode,
  type ServerPricingQuote,
} from "@/lib/api";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { createWhatsAppLink, DESTINATION_PHONE_NUMBER } from "@/lib/whatsapp";
import { trackBookingStart, trackFormulaSelected, trackWhatsappClick } from "@/lib/analytics";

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

function MenageStandardSearchParamsSync({
  onSubscriptionMode,
  onUrlPromoCode,
}: {
  onSubscriptionMode: () => void;
  onUrlPromoCode: (code: string) => void;
}) {
  const searchParams = useSearchParams();
  const appliedPromoRef = useRef<string>("");

  useEffect(() => {
    if (searchParams.get("mode") === "abonnement") {
      onSubscriptionMode();
    }
    const rawPromo = (searchParams.get("promo") || searchParams.get("promo_code") || "").trim();
    if (rawPromo && appliedPromoRef.current !== rawPromo.toUpperCase()) {
      const upper = rawPromo.toUpperCase();
      appliedPromoRef.current = upper;
      onUrlPromoCode(upper);
    }
  }, [searchParams, onSubscriptionMode, onUrlPromoCode]);

  return null;
}

export default function MenageStandardClient() {
  const { config } = useSiteConfig();
  const clock = useCasablancaClock();
  const todayISO = clock.todayISO;
  const maxSubISO = useMemo(() => getMaxSubscriptionDateISO(todayISO), [todayISO]);

  // Step & mode
  const [step, setStep] = useState<1 | 2>(1);
  const [mode, setMode] = useState<"once" | "subscription">("once");
  const handleSubscriptionMode = React.useCallback(() => setMode("subscription"), []);

  // Promo state partagé Étape 1 & Étape 2 (source unique serveur `/api/public/pricing/quote/` — AM02/AM04/AM05)
  const [promoInput, setPromoInput] = useState<string>("");
  const [activePromoCode, setActivePromoCode] = useState<string>("");
  const [promoFromUrl, setPromoFromUrl] = useState<boolean>(false);
  const [promoMeta, setPromoMeta] = useState<{
    code: string;
    name: string;
    preserve_on_renewal?: boolean;
    min_passages_per_month?: number | null;
    pricing_rules?: Record<string, unknown>;
  } | null>(null);
  const [serverQuote, setServerQuote] = useState<ServerPricingQuote | null>(null);
  const [promoLoading, setPromoLoading] = useState<boolean>(false);
  const [promoError, setPromoError] = useState<string>("");
  const [promoReasonCode, setPromoReasonCode] = useState<string>("");
  const [promoSuggestedDate, setPromoSuggestedDate] = useState<string | null>(null);

  const handleUrlPromoCode = React.useCallback((code: string) => {
    setPromoFromUrl(true);
    setPromoInput(code);
    setActivePromoCode(code);
  }, []);

  // Location (194 zones + search + "other")
  const [city, setCity] = useState<OperationalCity>("Casablanca");
  const [zoneSearch, setZoneSearch] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [customNeighborhood, setCustomNeighborhood] = useState("");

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

  // Vérification métadonnées promo dès saisie ou préapplication URL (pour afficher les forfaits éligibles)
  useEffect(() => {
    const code = activePromoCode.trim().toUpperCase();
    if (!code) {
      setPromoMeta(null);
      setServerQuote(null);
      setPromoError("");
      setPromoReasonCode("");
      setPromoSuggestedDate(null);
      setAppliedPromo(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await validatePromoCode(code, "particulier", "Ménage Standard", "", {
        city,
        bookingMode: mode,
      });
      if (cancelled) return;
      if (res?.valid) {
        setPromoMeta({
          code: res.code,
          name: res.name,
          preserve_on_renewal: Boolean(res.preserve_on_renewal),
          min_passages_per_month: res.min_passages_per_month ?? null,
          pricing_rules: (res.pricing_rules && typeof res.pricing_rules === "object") ? res.pricing_rules : {},
        });
        setAppliedPromo({
          id: res.id,
          code: res.code,
          name: res.name,
          reduction: res.reduction,
          reduction_type: res.reduction_type,
          promo_type: res.promo_type,
        });
      } else {
        setPromoMeta(null);
        setAppliedPromo(null);
        setServerQuote(null);
        setPromoError(res?.message || "Ce code promotionnel n'est pas applicable à cette configuration.");
        setPromoReasonCode(res?.reason_code || "invalid");
        setPromoSuggestedDate(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activePromoCode, city, mode]);

  // Recalcul serveur unique (AM02) dès qu'un code promo est actif et que la configuration change
  useEffect(() => {
    const code = activePromoCode.trim().toUpperCase();
    if (!code || !promoMeta) {
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPromoLoading(true);
      const res = await fetchPublicPricingQuote(
        {
          service: mode === "subscription" ? "Ménage Standard — Abonnement" : "Ménage Standard",
          segment: "particulier",
          mode: mode === "subscription" ? "subscription" : "once",
          city,
          zone_id: zoneId || (city === "Marrakech" ? "Hivernage" : city === "Rabat" ? "Agdal" : "Maarif"),
          property_type: house,
          people,
          hours,
          date: date || todayISO,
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
          promo_code: code,
          preview_pricing: true,
        },
        controller.signal
      );
      if (controller.signal.aborted || res.reason_code === "aborted") return;
      setPromoLoading(false);
      if (res.ok && res.quote) {
        setServerQuote(res.quote);
        setPromoError("");
        setPromoReasonCode("");
        setPromoSuggestedDate(null);
      } else {
        setServerQuote(null);
        setPromoError(res.error || "Ce code promotionnel n'est pas applicable à cette configuration.");
        setPromoReasonCode(res.reason_code || "quote_error");
        setPromoSuggestedDate(res.suggested_start_date || null);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    activePromoCode,
    promoMeta,
    mode,
    city,
    zoneId,
    house,
    people,
    hours,
    date,
    todayISO,
    timeType,
    slot,
    fixedTime,
    frequencyPerWeek,
    weekdays,
    products,
    cloths,
    grandEnabled,
    grandPeople,
    grandHours,
    grandMonths,
  ]);

  const handleApplyManualPromo = () => {
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoError("Veuillez saisir un code promo.");
      return;
    }
    setPromoError("");
    setPromoReasonCode("");
    setPromoSuggestedDate(null);
    setActivePromoCode(cleaned);
  };

  const handleRemovePromo = () => {
    setPromoInput("");
    setActivePromoCode("");
    setPromoFromUrl(false);
    setPromoMeta(null);
    setServerQuote(null);
    setPromoError("");
    setPromoReasonCode("");
    setPromoSuggestedDate(null);
    setAppliedPromo(null);
  };

  const applyFixedPackagePreset = (kind: "appartement" | "villa") => {
    setMode("subscription");
    setHouse(kind === "villa" ? "Villa" : "Appartement");
    setPeople(kind === "villa" ? 2 : 1);
    setHours(4);
    setFrequencyPerWeek(1);
    setWeekdays((prev) => (prev.length === 1 ? prev : [prev[0] ?? 3]));
    setGrandEnabled(true);
    setGrandMonths("recurring");
    setGrandPeople(2);
    setGrandHours(4);
    setErrorStep1("");
  };

  // Step 2 — Coordonnées
  const [landmark, setLandmark] = useState("");
  const [fullName, setFullName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [sameWhats, setSameWhats] = useState(true);
  const [otherWhatsPrefix, setOtherWhatsPrefix] = useState("+212");
  const [otherWhatsNumber, setOtherWhatsNumber] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [earlyStartRequested, setEarlyStartRequested] = useState(false);

  // Errors & Submission
  const [errorStep1, setErrorStep1] = useState("");
  const [errorStep2, setErrorStep2] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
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

  const effectivePromo = serverQuote?.promo || null;
  const rawPromoDiscount = effectivePromo
    ? Number(effectivePromo.discount_amount || 0)
    : appliedPromo && !promoError
    ? appliedPromo.reduction_type === "pourcentage"
      ? Math.round((pricing.laborTotal * appliedPromo.reduction) / 100)
      : appliedPromo.reduction
    : 0;
  const discountFromPromo = effectivePromo
    ? Math.max(0, rawPromoDiscount)
    : Math.min(rawPromoDiscount, pricing.laborTotal);
  const comparableStandardTotal =
    effectivePromo && typeof effectivePromo.comparable_standard_total === "number"
      ? effectivePromo.comparable_standard_total
      : pricing.total;
  const displayedTotal =
    serverQuote && serverQuote.total !== null && serverQuote.total !== undefined && !promoError
      ? serverQuote.total
      : pricing.total !== null
      ? Math.max(0, Math.round((pricing.total - discountFromPromo) * 100) / 100)
      : null;
  const transportIncludedInPackage = Number(
    effectivePromo?.transport_included_in_package || serverQuote?.transport_included_in_package || 0
  );
  const effectiveTransportTotal =
    serverQuote && !promoError && serverQuote.transport_total !== undefined
      ? serverQuote.transport_total
      : pricing.transportTotal;
  const hasFixedPackages = Boolean(
    promoMeta?.pricing_rules &&
      Array.isArray((promoMeta.pricing_rules as { fixed_packages?: unknown[] }).fixed_packages) &&
      ((promoMeta.pricing_rules as { fixed_packages?: unknown[] }).fixed_packages?.length || 0) > 0
  );
  const fixedPackagesForCity = useMemo(() => {
    if (!hasFixedPackages || !promoMeta?.pricing_rules) return [];
    const pkgs = ((promoMeta.pricing_rules as { fixed_packages?: Array<Record<string, unknown>> }).fixed_packages) || [];
    const cityLow = city.toLowerCase();
    return pkgs.filter((p) => {
      const cities = Array.isArray(p.cities) ? p.cities : [];
      return cities.some((c) => String(c || "").toLowerCase() === cityLow);
    });
  }, [hasFixedPackages, promoMeta, city]);

  const firstMonthHasOnlyOne =
    mode === "subscription" &&
    grandEnabled &&
    grandMonths === "recurring" &&
    (pricing.months?.[0]?.count ?? 0) === 1;

  const zoneNoteMessage = getTravelFeeNotice(city, zoneId, zoneLookup, { isB2B: false });

  const subscriptionHasNoPassages =
    mode === "subscription" &&
    (!pricing.months || !pricing.months.some((m) => m.hasPassages));

  const primarySubMonth =
    mode === "subscription" && pricing.months
      ? pricing.months[pricing.primaryMonthOffset ?? 0] ?? null
      : null;

  const recurringSubMonth = (() => {
    if (mode !== "subscription") return null;
    if (serverQuote && !promoError && Array.isArray(serverQuote.months)) {
      const primaryOff = serverQuote.primary_month_offset ?? 0;
      const m1 = serverQuote.months.find((m) => m.offset === 1);
      if (primaryOff === 0 && m1 && m1.has_passages && m1.total !== null) {
        return {
          name: m1.name,
          count: m1.count,
          total: m1.total,
          comparableTotal: m1.comparable_standard_total ?? null,
        };
      }
      if (
        primaryOff === 1 &&
        serverQuote.recurring_monthly_total !== null &&
        serverQuote.recurring_monthly_total !== undefined
      ) {
        const rawRecurringName =
          serverQuote.recurring_month_name || serverQuote.primary_month_name || "Mois complet";
        const isSameMonthLabel =
          Boolean(serverQuote.primary_month_name) &&
          rawRecurringName === serverQuote.primary_month_name;
        return {
          name: isSameMonthLabel ? "base mensuelle hors options" : rawRecurringName,
          count: serverQuote.recurring_month_count || serverQuote.start_month_count || 4,
          total: serverQuote.recurring_monthly_total,
          comparableTotal: serverQuote.recurring_comparable_standard_total ?? null,
        };
      }
    }
    if (
      pricing.months &&
      (pricing.primaryMonthOffset ?? 0) === 0 &&
      pricing.months[1]?.hasPassages &&
      pricing.months[1]?.total !== null
    ) {
      return {
        name: pricing.months[1].name,
        count: pricing.months[1].count,
        total: pricing.months[1].total,
        comparableTotal: null,
      };
    }
    return null;
  })();

  const isStartMonthProrata = (() => {
    if (mode !== "subscription" || !primarySubMonth || !primarySubMonth.hasPassages) return false;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || weekdays.length === 0) return false;
    const firstDateIso = primarySubMonth.dates?.[0];
    if (!firstDateIso || !/^\d{4}-\d{2}-\d{2}$/.test(firstDateIso)) return false;
    const [sy, sm, sd] = date.split("-").map(Number);
    const [py, pm] = firstDateIso.split("-").map(Number);
    if (sy !== py || sm !== pm || sd <= 1) return false;
    for (let day = 1; day < sd; day++) {
      if (weekdays.includes(new Date(Date.UTC(py, pm - 1, day)).getUTCDay())) return true;
    }
    return false;
  })();

  const totalLabel =
    mode === "subscription" && pricing.primaryMonthName
      ? isStartMonthProrata && primarySubMonth
        ? `Prorata ${pricing.primaryMonthName} (${primarySubMonth.count} passage${primarySubMonth.count > 1 ? "s" : ""})`
        : `Estimation ${pricing.primaryMonthName}`
      : "Estimation de la prestation";

  const totalNote = (() => {
    if (subscriptionHasNoPassages || (mode === "subscription" && displayedTotal === null)) {
      return "Aucun passage prévu";
    }
    const baseNote = !zoneId
      ? "Frais de déplacement à déterminer selon votre quartier"
      : zoneRequiresReview
      ? "Frais de déplacement à confirmer hors total"
      : transportIncludedInPackage > 0
      ? `Déplacement ${city} inclus dans le forfait (${formatMoney(transportIncludedInPackage)})`
      : effectiveTransportTotal && effectiveTransportTotal > 0
      ? `Inclut ${formatMoney(effectiveTransportTotal)} de déplacement`
      : "Déplacement inclus";

    if (mode === "subscription" && recurringSubMonth && recurringSubMonth.total !== null) {
      if (isStartMonthProrata) {
        return `${baseNote} · Mensuel récurrent (${recurringSubMonth.name}) : ${formatMoney(recurringSubMonth.total)}/mois`;
      }
      if (displayedTotal !== null && recurringSubMonth.total !== displayedTotal) {
        return `${baseNote} · Mois suivant : ${formatMoney(recurringSubMonth.total)}/mois`;
      }
    }
    return baseNote;
  })();

  const scheduleEval = useMemo(
    () =>
      evaluatePublicSlot({
        startDateISO: date,
        isSubscription: mode === "subscription",
        weekdays,
        isFixedTime: timeType === "fixed",
        fixedTime,
        flexKind: slot === "matin" ? "morning" : "afternoon",
        clock,
      }),
    [date, mode, weekdays, timeType, fixedTime, slot, clock]
  );

  const effectiveSlotDateISO = scheduleEval.effectiveDateISO;
  const morningFlexCheck = isFlexibleSlotAvailable("morning", effectiveSlotDateISO, clock);
  const afternoonFlexCheck = isFlexibleSlotAvailable("afternoon", effectiveSlotDateISO, clock);

  const applyScheduleSuggestion = (suggestion: SlotSuggestion) => {
    setDate(suggestion.dateISO);
    if (suggestion.slotMode === "fixed" && suggestion.fixedTime) {
      setTimeType("fixed");
      setFixedTime(suggestion.fixedTime);
    } else if (suggestion.slotMode === "flex") {
      setTimeType("flex");
      setSlot(suggestion.flexKind === "morning" ? "matin" : "apres");
    }
    setFieldErrors((p) => {
      const next = clearFieldErrorKey(p, "date");
      return clearFieldErrorKey(next, "fixedTime");
    });
    setErrorStep1("");
    setErrorStep2("");
  };

  const validateStep1 = (): boolean => {
    const liveClock = getCasablancaClockNow();
    const liveTodayISO = liveClock.todayISO;
    const liveMaxSubISO = getMaxSubscriptionDateISO(liveTodayISO);
    const liveSchedule = evaluatePublicSlot({
      startDateISO: date,
      isSubscription: mode === "subscription",
      weekdays,
      isFixedTime: timeType === "fixed",
      fixedTime,
      flexKind: slot === "matin" ? "morning" : "afternoon",
      clock: liveClock,
    });
    const errors: FieldErrors = {};
    if (!zoneId) {
      errors.locationChoice = "Veuillez sélectionner votre quartier ou commune avant de continuer.";
    } else if (zoneId === "other" && !customNeighborhood.trim()) {
      errors.neighborhood = "Veuillez préciser le nom de votre quartier.";
    }
    if (!date || date < liveTodayISO) {
      errors.date = "Veuillez choisir une date à partir d'aujourd'hui.";
    } else if (mode === "subscription" && date > liveMaxSubISO) {
      errors.date =
        "La date de démarrage d'un abonnement ne peut pas dépasser la fin du mois suivant.";
    }
    if (mode === "subscription") {
      if (weekdays.length !== frequencyPerWeek) {
        errors.weekdays = `Veuillez sélectionner exactement ${frequencyPerWeek} jour(s) par semaine.`;
      } else {
        const totalCount = (pricing.months?.[0]?.count || 0) + (pricing.months?.[1]?.count || 0);
        if (totalCount === 0) {
          errors.date = "Aucun passage ne correspond aux jours sélectionnés à partir de cette date.";
        }
      }
      if (activePromoCode && promoReasonCode === "min_passages_not_met" && promoError) {
        errors.date = promoError;
      }
    }
    if (timeType === "fixed" && !fixedTime) {
      errors.fixedTime = "Veuillez sélectionner une heure de début précise.";
    } else if (!errors.date && !liveSchedule.valid && liveSchedule.message) {
      if (liveSchedule.field === "date") {
        errors.date = liveSchedule.message;
      } else {
        errors.fixedTime = liveSchedule.message;
      }
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErrorStep1(
        !liveSchedule.valid && liveSchedule.message && Object.keys(errors).length === 1
          ? liveSchedule.message
          : buildErrorSummary(errors)
      );
      focusFirstInvalidField(errors, ["locationChoice", "neighborhood", "date", "fixedTime"]);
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
      setFieldErrors({});
      bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Re-vérification horaire serveur Africa/Casablanca au dernier clic (RES-01 / RES-02)
    const liveClockAtSubmit = getCasablancaClockNow();
    const liveScheduleAtSubmit = evaluatePublicSlot({
      startDateISO: date,
      isSubscription: mode === "subscription",
      weekdays,
      isFixedTime: timeType === "fixed",
      fixedTime,
      flexKind: slot === "matin" ? "morning" : "afternoon",
      clock: liveClockAtSubmit,
    });
    if (!liveScheduleAtSubmit.valid && liveScheduleAtSubmit.message) {
      setErrorStep2(liveScheduleAtSubmit.message);
      return;
    }

    // Step 2 submit — validation simultanée (C28)
    const errors: FieldErrors = {};
    if (!fullName.trim()) {
      errors.fullName = "Veuillez indiquer votre nom et prénom.";
    }
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phoneNumber);
    if (!phoneNumber.trim()) {
      errors.phone = "Veuillez indiquer votre numéro de téléphone.";
    } else if (!isValidPhone(fullPhone)) {
      errors.phone =
        "Veuillez saisir un numéro de téléphone valide (marocain ou international avec indicatif).";
    }
    const fullWa = sameWhats
      ? fullPhone
      : formatPhoneWithPrefix(otherWhatsPrefix, otherWhatsNumber || phoneNumber);
    if (!sameWhats && otherWhatsNumber.trim() && !isValidPhone(fullWa)) {
      errors.otherWhats =
        "Veuillez saisir un numéro WhatsApp valide (marocain ou international avec indicatif).";
    }
    if (!accepted) {
      errors.accepted =
        "Veuillez cocher la case confirmant votre prise de connaissance du périmètre et des conditions.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErrorStep2(buildErrorSummary(errors));
      focusFirstInvalidField(errors, ["fullName", "phone", "otherWhats", "accepted"]);
      return;
    }
    setErrorStep2("");

    setIsSubmitting(true);
    try {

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
        promo_code: appliedPromo && !promoError ? appliedPromo.code : undefined,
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
          promo_code: appliedPromo && !promoError ? appliedPromo.code : undefined,
          landmark: landmark.trim() || undefined,
          accepted_scope: accepted,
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
        summaryText:
          mode === "subscription"
            ? `Abonnement ${frequencyPerWeek}x/sem · ${people} intervenante(s) × ${hours} h · ${city} (${quartierLabel})`
            : `Ménage ponctuel · ${people} intervenante(s) × ${hours} h · ${city} (${quartierLabel}) · ${formatDateFr(date)}`,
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
      ? `Bonjour Agence Ménage, je viens d'envoyer une demande (${submittedResult.summaryText}).`
      : "Bonjour Agence Ménage, j'ai besoin d'aide pour ma réservation Ménage Standard."
  );

  const quartierDisplay =
    zoneId === "other" ? customNeighborhood.trim() || "Autre quartier" : zoneLookup?.label || "—";

  const selectedDaysDisplay = WEEKDAYS_ORDER.filter((d) => weekdays.includes(d.id))
    .map((d) => d.short)
    .join(", ");

  return (
    <div className="rc3-page">
      <Header />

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
                    if (mode !== "subscription") {
                      trackFormulaSelected("abonnement", "abonnement", { segment: "b2c", city });
                    }
                    setMode("subscription");
                    setStep(1);
                    setErrorStep1("");
                    setTimeout(() => {
                      subBlockRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 40);
                  }}
                >
                  <strong className="inline-flex items-center gap-1.5">
                    <RefreshCw size={14} strokeWidth={2} aria-hidden="true" className="text-[#007e6d] shrink-0" />
                    <span>Voir les abonnements et leurs remises</span>
                  </strong>
                  <span>7 formules hebdomadaires · jusqu’à −25 % →</span>
                </button>
              </div>

              <p className="rc3-quickTrust">
                <span className="inline-flex items-center gap-1">
                  <Check size={12} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Intervention ponctuelle ou abonnement</span>
                </span>{" "}
                ·{" "}
                <span className="inline-flex items-center gap-1">
                  <Check size={12} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Équipe encadrée</span>
                </span>
              </p>

              <div className="rc3-heroPhoto">
                <picture>
                  <source
                    media="(max-width: 1023px)"
                    srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                  />
                  <source
                    type="image/webp"
                    srcSet="/assets/photos/photo-06-menage-standard-640w.webp 640w, /assets/photos/photo-06-menage-standard-1200w.webp 1200w"
                    sizes="(max-width: 1023px) 1px, 560px"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt="Intervenante Agence Ménage entretenant un salon moderne — Ménage Standard"
                    src="/assets/photos/photo-06-menage-standard.jpg"
                    width={1200}
                    height={675}
                    style={{ objectPosition: "50% 30%" }}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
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
                    ? "Demande enregistrée"
                    : step === 1
                    ? "Configurez votre ménage"
                    : "Finalisez votre demande"}
                </h2>
                <p className="rc3-micro" style={{ margin: 0 }}>
                  Deux étapes, sans engagement immédiat sur la disponibilité.
                </p>
                <div className="am-stepper" aria-label="Progression de la réservation">
                  <div className={`am-step ${step === 1 && !submittedResult ? "current" : "done"}`}>
                    <span className="am-step-num">1</span>
                    <span>Votre ménage</span>
                  </div>
                  <div className={`am-step-line ${step === 2 || submittedResult ? "done" : ""}`} />
                  <div className={`am-step ${step === 2 || submittedResult ? "current" : ""}`}>
                    <span className="am-step-num">2</span>
                    <span>Vos coordonnées</span>
                  </div>
                </div>
              </div>

              {submittedResult ? (
                <div style={{ padding: 26, textAlign: "center" }}>
                  <div style={{ color: "var(--green)", lineHeight: 1, display: "inline-flex", alignItems: "center", justifyContent: "center" }} aria-hidden="true">
                    <Check size={44} strokeWidth={2} />
                  </div>
                  <h3 style={{ fontSize: 21, fontWeight: 850, margin: "10px 0 8px" }}>
                    Merci ! Votre demande est enregistrée.
                  </h3>
                  <p className="rc3-muted" style={{ fontSize: 13.5, marginBottom: 14 }}>
                    Notre équipe vérifie les disponibilités et vous contacte rapidement par téléphone
                    ou WhatsApp pour confirmer votre créneau.
                  </p>
                  <div className="rc3-note" style={{ textAlign: "left", marginBottom: 16 }}>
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
                      {/* Bloc Code Promotionnel visible dès l'étape 1 (AM04 / AM05 — préapplication URL ou saisie manuelle) */}
                      <div
                        className="rc3-fieldset"
                        style={{
                          background: effectivePromo && !promoError ? "#ecfdf5" : promoError ? "#fff1f2" : "#f8fafc",
                          border: `1px solid ${effectivePromo && !promoError ? "#a7f3d0" : promoError ? "#fecdd3" : "#e2e8f0"}`,
                          borderRadius: 12,
                          padding: "12px 14px",
                          marginBottom: 14,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                          <span className="inline-flex items-center gap-1.5" style={{ fontSize: 13, fontWeight: 700, color: "#0f3d36" }}>
                            <Tag size={14} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                            <span>
                              {effectivePromo && !promoError
                                ? `Offre ${effectivePromo.code} activée`
                                : "Code promotionnel"}
                            </span>
                          </span>
                          {activePromoCode && (
                            <button
                              type="button"
                              onClick={handleRemovePromo}
                              style={{
                                border: "none",
                                background: "transparent",
                                color: "#475569",
                                fontSize: 12,
                                fontWeight: 600,
                                textDecoration: "underline",
                                cursor: "pointer",
                                padding: 0,
                              }}
                            >
                              Retirer
                            </button>
                          )}
                        </div>

                        {!activePromoCode ? (
                          <div style={{ display: "flex", gap: 8 }}>
                            <input
                              aria-label="Code promotionnel"
                              className="rc3-field"
                              value={promoInput}
                              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleApplyManualPromo();
                                }
                              }}
                              placeholder="Ex. AM2027"
                              style={{ textTransform: "uppercase", fontFamily: "monospace", letterSpacing: "0.04em", flex: 1 }}
                            />
                            <button
                              type="button"
                              onClick={handleApplyManualPromo}
                              disabled={promoLoading}
                              className="rc3-btn secondary"
                              style={{ padding: "0 14px", whiteSpace: "nowrap" }}
                            >
                              {promoLoading ? "Vérif…" : "Appliquer"}
                            </button>
                          </div>
                        ) : (
                          <div style={{ fontSize: 12.5, lineHeight: 1.45 }}>
                            {promoLoading && (
                              <div style={{ color: "#0f766e", fontWeight: 600 }}>
                                Calcul officiel du tarif en cours pour « {activePromoCode} »…
                              </div>
                            )}
                            {!promoLoading && effectivePromo && !promoError && (
                              <>
                                <div style={{ color: "#065f46", fontWeight: 700 }}>
                                  {effectivePromo.package_label
                                    ? `${effectivePromo.package_label} — économie réelle de ${formatMoney(discountFromPromo)}`
                                    : effectivePromo.applied_rule === "standard_subscription_more_favorable"
                                    ? `Tarif abonnement habituel (−${Math.round(pricing.discountRate * 100)} %) conservé car plus avantageux (sans cumul)`
                                    : discountFromPromo > 0
                                    ? `Économie réelle appliquée : −${formatMoney(discountFromPromo)} par rapport au tarif habituel comparable`
                                    : `Code ${effectivePromo.code} actif`}
                                </div>
                                {effectivePromo.preserve_on_renewal && (
                                  <div style={{ color: "#047857", fontSize: 11.5, marginTop: 3 }}>
                                    Avantage maintenu au renouvellement tant que l&apos;abonnement reste actif sans interruption.
                                  </div>
                                )}
                              </>
                            )}
                            {!promoLoading && promoError && (
                              <div role="alert" style={{ color: "#9f1239", fontWeight: 600 }}>
                                <div>{promoError}</div>
                                {promoReasonCode === "min_passages_not_met" && promoSuggestedDate && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDate(promoSuggestedDate);
                                      setFieldErrors((p) => clearFieldErrorKey(p, "date"));
                                      setErrorStep1("");
                                    }}
                                    style={{
                                      marginTop: 7,
                                      padding: "5px 10px",
                                      borderRadius: 8,
                                      border: "1px solid #006658",
                                      background: "#ffffff",
                                      color: "#006658",
                                      fontWeight: 700,
                                      fontSize: 12,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Choisir un démarrage admissible le {formatDateFr(promoSuggestedDate)}
                                  </button>
                                )}
                                {promoReasonCode === "mode_ineligible" && mode === "once" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setMode("subscription");
                                      setErrorStep1("");
                                    }}
                                    style={{
                                      marginTop: 7,
                                      padding: "5px 10px",
                                      borderRadius: 8,
                                      border: "1px solid #006658",
                                      background: "#ffffff",
                                      color: "#006658",
                                      fontWeight: 700,
                                      fontSize: 12,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Passer en mode Abonnement
                                  </button>
                                )}
                              </div>
                            )}
                            {fixedPackagesForCity.length > 0 && mode === "subscription" && (
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                                {fixedPackagesForCity.map((pkg) => {
                                  const isVilla = Number(pkg.people) === 2;
                                  const isSelected =
                                    frequencyPerWeek === 1 &&
                                    people === Number(pkg.people) &&
                                    hours === Number(pkg.hours) &&
                                    grandEnabled &&
                                    grandPeople === Number(pkg.grand_people) &&
                                    grandHours === Number(pkg.grand_hours);
                                  return (
                                    <button
                                      key={String(pkg.code)}
                                      type="button"
                                      onClick={() => applyFixedPackagePreset(isVilla ? "villa" : "appartement")}
                                      style={{
                                        fontSize: 11.5,
                                        fontWeight: 700,
                                        padding: "5px 10px",
                                        borderRadius: 99,
                                        border: `1px solid ${isSelected ? "#007e6d" : "#99d6c5"}`,
                                        background: isSelected ? "#007e6d" : "#ffffff",
                                        color: isSelected ? "#ffffff" : "#005a4d",
                                        cursor: "pointer",
                                      }}
                                    >
                                      {isVilla ? "Forfait Villa" : "Forfait Appartement"} (4 pass. · {formatMoney(Number(pkg.fixed_price_4))})
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            {promoFromUrl && !promoError && (
                              <div style={{ color: "#475569", fontSize: 11, marginTop: 4 }}>
                                Code préappliqué depuis votre lien — vous pouvez modifier votre configuration librement.
                              </div>
                            )}
                          </div>
                        )}
                      </div>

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
                                    setCustomNeighborhood(zoneSearch.trim());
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
                              id="locationChoice"
                              className="rc3-field"
                              value={zoneInFilteredList ? zoneId : ""}
                              aria-invalid={fieldErrors.locationChoice ? "true" : undefined}
                              aria-describedby={fieldErrors.locationChoice ? "err-locationChoice" : undefined}
                              onChange={(e) => {
                                setZoneId(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "locationChoice"));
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
                            <FieldErrorText id="err-locationChoice" message={fieldErrors.locationChoice} />

                            {zoneId === "other" && (
                              <div style={{ marginTop: 8 }}>
                                <label className="rc3-fieldlabel" htmlFor="neighborhood">
                                  Précisez votre quartier *
                                </label>
                                <input
                                  id="neighborhood"
                                  className="rc3-field"
                                  value={customNeighborhood}
                                  aria-invalid={fieldErrors.neighborhood ? "true" : undefined}
                                  aria-describedby={fieldErrors.neighborhood ? "err-neighborhood" : undefined}
                                  onChange={(e) => {
                                    setCustomNeighborhood(e.target.value);
                                    setFieldErrors((p) => clearFieldErrorKey(p, "neighborhood"));
                                  }}
                                  placeholder="Votre quartier"
                                  autoComplete="address-level3"
                                />
                                <FieldErrorText id="err-neighborhood" message={fieldErrors.neighborhood} />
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
                              if (mode !== "once") {
                                trackFormulaSelected("menage_standard", "ponctuel", { segment: "b2c", city });
                              }
                              setMode("once");
                              setErrorStep1("");
                            }}
                          >
                            <strong className="inline-flex items-center gap-1">
                              {mode === "once" && <Check size={13} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />}
                              <span>Une fois</span>
                            </strong>
                            <small>Intervention ponctuelle</small>
                          </button>
                          <button
                            type="button"
                            className={`rc3-mode ${mode === "subscription" ? "active" : ""}`}
                            onClick={() => {
                              if (mode !== "subscription") {
                                trackFormulaSelected("abonnement", "abonnement", { segment: "b2c", city });
                              }
                              setMode("subscription");
                              setErrorStep1("");
                            }}
                          >
                            <strong className="inline-flex items-center gap-1">
                              {mode === "subscription" && <Check size={13} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />}
                              <span>Abonnement</span>
                            </strong>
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
                              {house === h && <Check size={12} strokeWidth={2} aria-hidden="true" className="inline-block mr-1 align-[-1px]" />}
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
                                {hours === h && <Check size={12} strokeWidth={2} aria-hidden="true" className="inline-block mr-1 align-[-1px]" />}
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
                            <RefreshCw size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                            <span>Configurez votre abonnement : fréquence, jours et calendrier</span>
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
                              <span className="inline-flex items-center gap-1.5">
                                <Sparkles size={15} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                                <span>Un Grand Ménage sur le dernier passage du mois</span>
                              </span>
                              <span className="rc3-addonBadge">
                                {grandEnabled ? `Activé · ${grandPeople}×${grandHours} h` : "Option"}
                              </span>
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
                                      <option value="recurring">
                                        Chaque mois de l&apos;abonnement (récurrent)
                                      </option>
                                      <option value="current">
                                        Mois en cours uniquement
                                        {pricing.months?.[0]?.name ? ` (${pricing.months[0].name})` : ""}
                                      </option>
                                      <option value="next">
                                        Mois suivant uniquement
                                        {pricing.months?.[1]?.name ? ` (${pricing.months[1].name})` : ""}
                                      </option>
                                    </select>
                                    <p className="rc3-micro" style={{ margin: "6px 0 0" }}>
                                      {grandMonths === "recurring"
                                        ? "Chaque mois, le dernier passage programmé de votre calendrier est remplacé par un Grand Ménage (sans ajouter de passage supplémentaire)."
                                        : grandMonths === "current"
                                        ? `Seul le dernier passage de ${pricing.months?.[0]?.name || "ce mois-ci"} devient un Grand Ménage ; les mois suivants restent 100 % en Ménage Standard.`
                                        : `Aucun Grand Ménage sur ${pricing.months?.[0]?.name || "le mois en cours"} ; le dernier passage de ${pricing.months?.[1]?.name || "mois suivant"} devient un Grand Ménage.`}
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
                          aria-invalid={fieldErrors.date ? "true" : undefined}
                          aria-describedby={fieldErrors.date ? "err-date" : undefined}
                          onChange={(e) => {
                            setDate(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "date"));
                          }}
                        />
                        <FieldErrorText id="err-date" message={fieldErrors.date} />
                      </div>

                      {/* Créneau */}
                      <div className="rc3-fieldset">
                        <span className="rc3-fieldlabel">Créneau</span>
                        <div className="rc3-row2">
                          <select
                            aria-label="Type de créneau"
                            className="rc3-field"
                            value={timeType}
                            onChange={(e) => {
                              setTimeType(e.target.value as "flex" | "fixed");
                              setFieldErrors((p) => clearFieldErrorKey(p, "fixedTime"));
                            }}
                          >
                            <option value="flex">Créneau flexible</option>
                            <option value="fixed">Heure de début précise</option>
                          </select>
                          {timeType === "flex" ? (
                            <select
                              id="fixedTime"
                              aria-label="Créneau souhaité"
                              className="rc3-field"
                              value={slot}
                              aria-invalid={fieldErrors.fixedTime ? "true" : undefined}
                              aria-describedby={fieldErrors.fixedTime ? "err-fixedTime" : undefined}
                              onChange={(e) => {
                                setSlot(e.target.value as "matin" | "apres");
                                setFieldErrors((p) => clearFieldErrorKey(p, "fixedTime"));
                              }}
                            >
                              <option value="matin" disabled={!morningFlexCheck.available}>
                                Le matin{!morningFlexCheck.available && morningFlexCheck.badge ? ` (${morningFlexCheck.badge})` : ""}
                              </option>
                              <option value="apres" disabled={!afternoonFlexCheck.available}>
                                L&apos;après-midi{!afternoonFlexCheck.available && afternoonFlexCheck.badge ? ` (${afternoonFlexCheck.badge})` : ""}
                              </option>
                            </select>
                          ) : (
                            <select
                              id="fixedTime"
                              aria-label="Heure de début"
                              className="rc3-field"
                              value={fixedTime}
                              aria-invalid={fieldErrors.fixedTime ? "true" : undefined}
                              aria-describedby={fieldErrors.fixedTime ? "err-fixedTime" : undefined}
                              onChange={(e) => {
                                setFixedTime(e.target.value);
                                setFieldErrors((p) => clearFieldErrorKey(p, "fixedTime"));
                              }}
                            >
                              {FIXED_HOURS.map((t) => {
                                const check = isFixedHourAvailable(t, effectiveSlotDateISO, clock);
                                return (
                                  <option key={t} value={t} disabled={!check.available}>
                                    {t}{!check.available && check.badge ? ` (${check.badge})` : ""}
                                  </option>
                                );
                              })}
                            </select>
                          )}
                        </div>
                        <FieldErrorText id="err-fixedTime" message={fieldErrors.fixedTime} />
                        {!scheduleEval.valid && scheduleEval.message && (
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
                            <div>{scheduleEval.message}</div>
                            {scheduleEval.suggestion && (
                              <button
                                type="button"
                                onClick={() => applyScheduleSuggestion(scheduleEval.suggestion!)}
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
                      </div>

                      {/* Calendrier 2 mois (Abonnement) */}
                      {mode === "subscription" && pricing.months && (
                        <div className="rc3-fieldset">
                          <span className="rc3-fieldlabel">
                            Votre calendrier : mois en cours et suivant
                          </span>
                          <div className="rc3-miniMonths">
                            {pricing.months.map((m) => {
                              const srvM =
                                serverQuote && !promoError && Array.isArray(serverQuote.months)
                                  ? serverQuote.months.find((sm) => sm.offset === m.offset)
                                  : null;
                              const displayMonthTotal =
                                srvM && srvM.total !== null && srvM.total !== undefined
                                  ? srvM.total
                                  : m.total;
                              const compMonthTotal =
                                srvM &&
                                typeof srvM.comparable_standard_total === "number" &&
                                (srvM.real_discount_amount || 0) > 0
                                  ? srvM.comparable_standard_total
                                  : null;
                              const monthRealDiscount =
                                srvM && typeof srvM.real_discount_amount === "number"
                                  ? srvM.real_discount_amount
                                  : 0;
                              const monthTransportIncluded = Number(srvM?.transport_included_in_package || 0);
                              const monthTransportDisplay =
                                srvM && srvM.transport_total !== undefined
                                  ? srvM.transport_total
                                  : m.transportTotal;
                              const isPrimary = pricing.primaryMonthOffset === m.offset && m.hasPassages;
                              const showProrataTag = isPrimary && isStartMonthProrata;
                              const showRecurringTag = !isPrimary && m.offset === 1 && m.hasPassages && (pricing.primaryMonthOffset ?? 0) === 0;
                              return (
                                <div
                                  key={m.name}
                                  className={`rc3-month ${isPrimary ? "active-month" : ""}`}
                                >
                                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                                    <b>{m.name}</b>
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
                                        Mois complet récurrent
                                      </span>
                                    )}
                                  </div>
                                  {!m.hasPassages ? (
                                    <small style={{ display: "block", marginTop: 6 }}>
                                      Aucun passage prévu sur ce mois.
                                    </small>
                                  ) : (
                                    <>
                                      <small>
                                        {grandEnabled ? (
                                          m.grandCount > 0 ? (
                                            <>
                                              {m.standardCount} passage{m.standardCount > 1 ? "s" : ""} Standard +{" "}
                                              <strong>1 Grand Ménage</strong>
                                            </>
                                          ) : (
                                            <>
                                              {m.standardCount} passage{m.standardCount > 1 ? "s" : ""} Standard (sans Grand Ménage ce mois-ci)
                                            </>
                                          )
                                        ) : (
                                          <>
                                            {m.count} passage{m.count > 1 ? "s" : ""}
                                          </>
                                        )}
                                      </small>
                                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                                        <strong>
                                          {displayMonthTotal !== null ? formatMoney(displayMonthTotal) : "À confirmer"}
                                        </strong>
                                        {compMonthTotal !== null && (
                                          <span style={{ fontSize: 12, color: "#64748b", textDecoration: "line-through" }}>
                                            {formatMoney(compMonthTotal)}
                                          </span>
                                        )}
                                      </div>
                                      <div className="rc3-rows">
                                        {monthRealDiscount > 0 && effectivePromo ? (
                                          <div style={{ color: "#007e6d", fontWeight: 700 }}>
                                            Économie réelle ({effectivePromo.code}) : −{formatMoney(monthRealDiscount)}
                                          </div>
                                        ) : (
                                          <div>Main-d&apos;œuvre : {formatMoney(m.laborNet)}</div>
                                        )}
                                        {m.optionsTotal > 0 && (
                                          <div>Options démarrage : +{formatMoney(m.optionsTotal)}</div>
                                        )}
                                        <div>
                                          Déplacement :{" "}
                                          {monthTransportIncluded > 0
                                            ? `Inclus dans le forfait (${formatMoney(monthTransportIncluded)})`
                                            : monthTransportDisplay === null
                                            ? "À confirmer hors total"
                                            : monthTransportDisplay === 0
                                            ? "Inclus (0 DH)"
                                            : formatMoney(monthTransportDisplay)}
                                        </div>
                                        {m.grandDate && (
                                          <em>
                                            Grand Ménage substitué au dernier passage :{" "}
                                            {formatDateFr(m.grandDate)} ({grandPeople} pers. × {grandHours} h)
                                          </em>
                                        )}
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
                        <summary style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                          <span className="inline-flex items-center gap-1.5">
                            <PackagePlus size={15} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                            <span>Produits et options (+90 DH / +40 DH)</span>
                          </span>
                          {(products || cloths) ? (
                            <span style={{ display: "inline-flex", flexWrap: "wrap", gap: 6 }}>
                              {products && (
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
                              {cloths && (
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
                        <summary>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={15} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                            <span>Précisions d&apos;adresse (facultatif)</span>
                          </span>
                        </summary>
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
                          aria-invalid={fieldErrors.fullName ? "true" : undefined}
                          aria-describedby={fieldErrors.fullName ? "err-fullName" : undefined}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "fullName"));
                          }}
                          autoComplete="name"
                          placeholder="Votre nom complet"
                          maxLength={200}
                        />
                        <FieldErrorText id="err-fullName" message={fieldErrors.fullName} />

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
                            aria-invalid={fieldErrors.phone ? "true" : undefined}
                            aria-describedby={fieldErrors.phone ? "err-phone" : undefined}
                            onChange={(e) => {
                              setPhoneNumber(e.target.value);
                              setFieldErrors((p) => clearFieldErrorKey(p, "phone"));
                            }}
                            placeholder="06 XX XX XX XX"
                          />
                        </div>
                        <FieldErrorText id="err-phone" message={fieldErrors.phone} />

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
                                aria-invalid={fieldErrors.otherWhats ? "true" : undefined}
                                aria-describedby={fieldErrors.otherWhats ? "err-otherWhats" : undefined}
                                onChange={(e) => {
                                  setOtherWhatsNumber(e.target.value);
                                  setFieldErrors((p) => clearFieldErrorKey(p, "otherWhats"));
                                }}
                                placeholder="Votre numéro WhatsApp"
                              />
                            </div>
                            <FieldErrorText id="err-otherWhats" message={fieldErrors.otherWhats} />
                          </div>
                        )}

                        <p className="am-contact-privacy">
                          Vos coordonnées servent à traiter votre demande et à vous joindre pour
                          confirmer l’intervention.
                        </p>
                      </div>

                      <details className="rc3-accordion" open={Boolean(activePromoCode || promoError)}>
                        <summary>
                          <span className="inline-flex items-center gap-1.5">
                            <Tag size={15} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                            <span>
                              {effectivePromo && !promoError
                                ? `Code promotionnel appliqué : ${effectivePromo.code}`
                                : "J'ai un code promotionnel"}
                            </span>
                          </span>
                        </summary>
                        <div className="rc3-inside">
                          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                            <input
                              aria-label="Saisissez votre code promo"
                              className="rc3-field"
                              value={promoInput}
                              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleApplyManualPromo();
                                }
                              }}
                              placeholder="Saisissez votre code promo (ex. AM2027)"
                              style={{ textTransform: "uppercase", fontFamily: "monospace", letterSpacing: "0.04em", flex: 1 }}
                            />
                            <button
                              type="button"
                              onClick={handleApplyManualPromo}
                              disabled={promoLoading}
                              className="rc3-btn secondary"
                              style={{ padding: "0 14px", whiteSpace: "nowrap" }}
                            >
                              {promoLoading ? "Vérif…" : "Vérifier"}
                            </button>
                            {activePromoCode && (
                              <button
                                type="button"
                                onClick={handleRemovePromo}
                                className="rc3-btn secondary"
                                style={{ padding: "0 12px" }}
                              >
                                Retirer
                              </button>
                            )}
                          </div>
                          {effectivePromo && !promoError && (
                            <div className="rc3-note" style={{ marginBottom: 6 }}>
                              <strong>Code {effectivePromo.code} validé</strong>
                              {effectivePromo.package_label ? ` — ${effectivePromo.package_label}` : ""}
                              {discountFromPromo > 0
                                ? ` : économie réelle de ${formatMoney(discountFromPromo)}.`
                                : effectivePromo.applied_rule === "standard_subscription_more_favorable"
                                ? " : votre tarif d'abonnement habituel reste déjà plus avantageux (aucun cumul)."
                                : "."}
                            </div>
                          )}
                          {promoError && (
                            <p className="rc3-error" role="alert" style={{ margin: "4px 0 6px" }}>
                              {promoError}
                            </p>
                          )}
                          <p className="rc3-micro" style={{ margin: "4px 0 0" }}>
                            Calcul officiel effectué par le serveur. Les options et suppléments de
                            déplacement non inclus restent facturés sans remise.
                          </p>
                        </div>
                      </details>

                      {/* Récapitulatif de la demande (C09 : détail complet abonnement + Grand ménage intégré) */}
                      {(() => {
                        const activeMonth =
                          mode === "subscription" && pricing.months
                            ? pricing.months[pricing.primaryMonthOffset ?? 0]
                            : null;
                        const formatFrDate = (iso: string | null | undefined) => {
                          if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "—";
                          const [y, m, d] = iso.split("-").map(Number);
                          return new Intl.DateTimeFormat("fr-FR", {
                            weekday: "short",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            timeZone: "UTC",
                          }).format(new Date(Date.UTC(y, m - 1, d)));
                        };
                        const startupOptionsDetail: string[] = [];
                        if (products) startupOptionsDetail.push("Kit 5 produits (+90 DH)");
                        if (cloths) startupOptionsDetail.push("Torchons & serpillières (+40 DH)");
                        const grandMonthsLabel =
                          grandMonths === "recurring"
                            ? "chaque mois"
                            : grandMonths === "current"
                            ? "ce mois uniquement"
                            : "mois suivant uniquement";
                        return (
                          <div className="rc3-fieldset">
                            <span className="rc3-fieldlabel">Récapitulatif de votre demande</span>
                            <div className="rc3-summaryBox">
                              <div className="rc3-sumRow">
                                <span>Formule</span>
                                <b>
                                  {mode === "subscription"
                                    ? `Abonnement (${frequencyPerWeek}x/sem · remise −${Math.round(pricing.discountRate * 100)} % sur main-d’œuvre)`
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
                                <span>
                                  {mode === "subscription" ? "Passages Standard" : "Configuration"}
                                </span>
                                <b>
                                  {mode === "subscription" && activeMonth
                                    ? `${activeMonth.standardCount} passage${activeMonth.standardCount > 1 ? "s" : ""} · ${people} pers. × ${hours} h (${house})`
                                    : `${house} · ${people} pers. × ${hours} h`}
                                </b>
                              </div>
                              {mode === "subscription" && grandEnabled && (
                                <div className="rc3-sumRow">
                                  <span>Grand Ménage intégré (substitué au dernier passage)</span>
                                  <b>
                                    {activeMonth && activeMonth.grandCount > 0
                                      ? `1 passage · ${grandPeople} pers. × ${grandHours} h (${grandMonthsLabel}${activeMonth.grandDate ? `, le ${formatFrDate(activeMonth.grandDate)}` : ""})`
                                      : `${grandPeople} pers. × ${grandHours} h (${grandMonthsLabel})`}
                                  </b>
                                </div>
                              )}
                              <div className="rc3-sumRow">
                                <span>Date de démarrage &amp; créneau</span>
                                <b>
                                  {formatFrDate(date)} ·{" "}
                                  {timeType === "fixed"
                                    ? fixedTime
                                    : slot === "matin"
                                    ? "Matin"
                                    : "Après-midi"}
                                </b>
                              </div>
                              {mode === "subscription" && (
                                <div className="rc3-sumRow">
                                  <span>Jours sélectionnés</span>
                                  <b>{selectedDaysDisplay}</b>
                                </div>
                              )}
                              {mode === "subscription" && (
                                <div className="rc3-sumRow">
                                  <span>
                                    Main-d’œuvre {activeMonth ? `(${activeMonth.name}, remise −${Math.round(pricing.discountRate * 100)} % incluse)` : ""}
                                  </span>
                                  <b>{formatMoney(pricing.laborTotal)}</b>
                                </div>
                              )}
                              {pricing.optionsTotal > 0 && (
                                <div className="rc3-sumRow">
                                  <span>
                                    {mode === "subscription"
                                      ? `Options de démarrage (facturées 1 seule fois : ${startupOptionsDetail.join(" + ")})`
                                      : `Options (${startupOptionsDetail.join(" + ")})`}
                                  </span>
                                  <b>+{formatMoney(pricing.optionsTotal)}</b>
                                </div>
                              )}
                              <div className="rc3-sumRow">
                                <span>Frais de déplacement (non remisés)</span>
                                <b>
                                  {transportIncludedInPackage > 0
                                    ? `Inclus dans le forfait (${formatMoney(transportIncludedInPackage)})`
                                    : effectiveTransportTotal === null
                                    ? "À confirmer (hors total)"
                                    : effectiveTransportTotal === 0
                                    ? "Inclus (0 DH)"
                                    : formatMoney(effectiveTransportTotal)}
                                </b>
                              </div>
                              {effectivePromo && !promoError && comparableStandardTotal !== null && (
                                <div className="rc3-sumRow">
                                  <span>Tarif habituel comparable (à périmètre égal)</span>
                                  <b>{formatMoney(comparableStandardTotal)}</b>
                                </div>
                              )}
                              {discountFromPromo > 0 && (
                                <div className="rc3-sumRow" style={{ color: "var(--green)" }}>
                                  <span>
                                    Économie réelle ({effectivePromo?.code || appliedPromo?.code}
                                    {effectivePromo?.package_label ? ` · ${effectivePromo.package_label}` : ""})
                                  </span>
                                  <b>−{formatMoney(discountFromPromo)}</b>
                                </div>
                              )}
                              {effectivePromo && !promoError && discountFromPromo === 0 && effectivePromo.applied_rule === "standard_subscription_more_favorable" && (
                                <div className="rc3-sumRow" style={{ color: "#475569" }}>
                                  <span>Code {effectivePromo.code}</span>
                                  <b>Tarif habituel (−{Math.round(pricing.discountRate * 100)} %) conservé</b>
                                </div>
                              )}
                              <div className="rc3-sumRow total">
                                <span>{totalLabel}</span>
                                <b>
                                  {displayedTotal !== null
                                    ? `${formatMoney(displayedTotal)}${pricing.priceExcludesTravel ? " hors déplacement" : ""}`
                                    : "—"}
                                </b>
                              </div>
                              {mode === "subscription" &&
                                recurringSubMonth &&
                                recurringSubMonth.total !== null &&
                                (isStartMonthProrata || (displayedTotal !== null && recurringSubMonth.total !== displayedTotal)) && (
                                  <div className="rc3-sumRow" style={{ borderTop: "1px dashed #cbd5e1", paddingTop: 8, marginTop: 4 }}>
                                    <span>
                                      Montant mensuel récurrent ({recurringSubMonth.name} · {recurringSubMonth.count} passage{recurringSubMonth.count > 1 ? "s" : ""})
                                    </span>
                                    <b>
                                      {formatMoney(recurringSubMonth.total)}/mois
                                      {recurringSubMonth.comparableTotal && recurringSubMonth.comparableTotal > recurringSubMonth.total
                                        ? ` (au lieu de ${formatMoney(recurringSubMonth.comparableTotal)})`
                                        : ""}
                                      {pricing.priceExcludesTravel ? " hors déplacement" : ""}
                                    </b>
                                  </div>
                                )}
                            </div>
                          </div>
                        );
                      })()}

                      <details className="rc3-accordion">
                        <summary>
                          <span className="inline-flex items-center gap-1.5">
                            <ClipboardCheck size={15} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                            <span>Voir les prestations incluses et exclues</span>
                          </span>
                        </summary>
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

                      <FormPrivacyNotice
                        variant={mode === "subscription" ? "abonnement" : "reservation"}
                        className="mb-3"
                      />

                      <label className="rc3-checkline">
                        <input
                          id="accepted"
                          type="checkbox"
                          checked={accepted}
                          aria-invalid={fieldErrors.accepted ? "true" : undefined}
                          aria-describedby={fieldErrors.accepted ? "err-accepted" : undefined}
                          onChange={(e) => {
                            setAccepted(e.target.checked);
                            setFieldErrors((p) => clearFieldErrorKey(p, "accepted"));
                          }}
                        />
                        <span>
                          J&apos;accepte le récapitulatif et les{" "}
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
                      <FieldErrorText id="err-accepted" message={fieldErrors.accepted} />

                      <label className="rc3-checkline" style={{ marginTop: 8 }}>
                        <input
                          id="early-start"
                          type="checkbox"
                          checked={earlyStartRequested}
                          onChange={(e) => setEarlyStartRequested(e.target.checked)}
                        />
                        <span>
                          (Facultatif · Loi 31-08) Je demande que le service commence le{" "}
                          <strong>{date}</strong>
                          {timeType === "fixed" ? ` à ${fixedTime}` : ""}, avant la fin des sept
                          jours francs. Je comprends que, sauf accord contraire, mon droit de
                          rétractation prend fin dès le commencement effectif de la prestation avec
                          mon accord dans ce délai.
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
                    {mode === "subscription" &&
                    !subscriptionHasNoPassages &&
                    displayedTotal !== null &&
                    recurringSubMonth &&
                    recurringSubMonth.total !== null &&
                    (isStartMonthProrata || recurringSubMonth.total !== displayedTotal) ? (
                      <div className="am-prorata-cards">
                        <div className="am-prorata-box">
                          <div className="am-prorata-meta">
                            <span className="am-prorata-title">
                              {isStartMonthProrata && primarySubMonth
                                ? `1er mois — Prorata ${pricing.primaryMonthName} (${primarySubMonth.count} passage${primarySubMonth.count > 1 ? "s" : ""})`
                                : totalLabel}
                            </span>
                            <span className="am-prorata-sub">
                              {!zoneId
                                ? "Frais de déplacement à déterminer selon votre quartier"
                                : zoneRequiresReview
                                ? "Frais de déplacement à confirmer hors total"
                                : transportIncludedInPackage > 0
                                ? `Déplacement ${city} inclus (${formatMoney(transportIncludedInPackage)})`
                                : effectiveTransportTotal && effectiveTransportTotal > 0
                                ? `Inclut ${formatMoney(effectiveTransportTotal)} de déplacement`
                                : "Déplacement inclus"}
                            </span>
                          </div>
                          <b className="am-prorata-amount">
                            {formatMoney(displayedTotal)}
                            {pricing.priceExcludesTravel ? " (hors dépl.)" : ""}
                          </b>
                        </div>
                        <div className="am-prorata-box recurring">
                          <div className="am-prorata-meta">
                            <span className="am-prorata-title">
                              {isStartMonthProrata
                                ? `Mensuel récurrent (${recurringSubMonth.name} · ${recurringSubMonth.count} passage${recurringSubMonth.count > 1 ? "s" : ""})`
                                : `Mois suivant (${recurringSubMonth.name} · ${recurringSubMonth.count} passage${recurringSubMonth.count > 1 ? "s" : ""})`}
                            </span>
                            <span className="am-prorata-sub">
                              Calculé selon le calendrier réel du mois
                            </span>
                          </div>
                          <b className="am-prorata-amount">
                            {formatMoney(recurringSubMonth.total)}/mois
                          </b>
                        </div>
                      </div>
                    ) : (
                      <div className="rc3-minitotal">
                        <div>
                          <span className="rc3-eyebrow" style={{ letterSpacing: 0 }}>
                            {totalLabel}
                          </span>
                          <div className="rc3-micro">{totalNote}</div>
                        </div>
                        <b>
                          {subscriptionHasNoPassages
                            ? "Aucun passage prévu"
                            : displayedTotal !== null
                            ? formatMoney(displayedTotal)
                            : "—"}
                        </b>
                      </div>
                    )}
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
                <h3 className="inline-flex items-center gap-2">
                  <Check size={18} strokeWidth={2} aria-hidden="true" className="text-[#007e6d]" />
                  <span>Ce qui est inclus</span>
                </h3>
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

      <Suspense fallback={null}>
        <MenageStandardSearchParamsSync
          onSubscriptionMode={handleSubscriptionMode}
          onUrlPromoCode={handleUrlPromoCode}
        />
      </Suspense>
      <Footer />
    </div>
  );
}
