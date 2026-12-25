"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import "@/styles/base.css";
import "@/styles/b2b.css";
import "@/styles/pages.css";
import { createContactLead, uploadPublicAttachments } from "@/lib/api";
import { PhonePrefixSelect, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import { isValidPhone } from "@/lib/phone-validation";

type Lang = "fr" | "ar";

interface BiText {
  fr: string;
  ar: string;
}

interface OptionItem extends BiText {
  value: string;
}

interface FieldErrorState {
  field: string;
  fr: string;
  ar: string;
}

const JOBS: OptionItem[] = [
  { value: "fdm", fr: "Femme de ménage", ar: "عاملة نظافة" },
  { value: "agent", fr: "Agent de nettoyage", ar: "عامل نظافة" },
  { value: "vitrier", fr: "Vitrier", ar: "تنظيف الزاج" },
  { value: "machine", fr: "Machiniste", ar: "الخدمة بماكينات النظافة" },
  { value: "housekeeping", fr: "Personnel housekeeping", ar: "النظافة فالفنادق" },
  { value: "gouvernante", fr: "Gouvernante", ar: "مسؤولة على النظافة فالفندق" },
  { value: "chef", fr: "Chef d’équipe", ar: "رئيس فريق النظافة" },
  { value: "superviseur", fr: "Superviseur", ar: "مشرف على النظافة" },
  { value: "poly", fr: "Agent polyvalent", ar: "عامل نظافة كيدير مهام مختلفة" },
  { value: "autre", fr: "Autre", ar: "خدمة أخرى" },
];

const CITIES: OptionItem[] = [
  { value: "casa", fr: "Casablanca", ar: "كازا" },
  { value: "rabat", fr: "Rabat", ar: "الرباط" },
  { value: "marrakech", fr: "Marrakech", ar: "مراكش" },
  { value: "other", fr: "Autre", ar: "مدينة أخرى" },
];

const EXPERIENCES: OptionItem[] = [
  { value: "none", fr: "Sans expérience", ar: "ما عنديش تجربة" },
  { value: "lt1", fr: "Moins d’un an", ar: "قل من عام" },
  { value: "1-3", fr: "1 à 3 ans", ar: "من عام حتى لـ 3 سنين" },
  { value: "3-5", fr: "3 à 5 ans", ar: "من 3 حتى لـ 5 سنين" },
  { value: "5+", fr: "Plus de 5 ans", ar: "كثر من 5 سنين" },
];

const AVAILABILITIES: OptionItem[] = [
  { value: "now", fr: "Disponible immédiatement", ar: "نقدر نبدا دابا" },
  { value: "soon", fr: "Disponible prochainement", ar: "نقدر نبدا قريب" },
  { value: "part", fr: "Disponible à temps partiel", ar: "نقدر نخدم بنص الوقت" },
];

const MISSIONS: OptionItem[] = [
  { value: "home", fr: "Ménage chez les particuliers", ar: "النظافة ديال الديور" },
  { value: "office", fr: "Ménage de bureaux", ar: "النظافة ديال المكاتب" },
  { value: "airbnb", fr: "Ménage Airbnb", ar: "النظافة ديال شقق الكراء السياحي" },
  { value: "construction", fr: "Nettoyage de fin de chantier", ar: "النظافة من بعد الأشغال" },
  { value: "permanent", fr: "Poste permanent en entreprise", ar: "خدمة قارة فشركة" },
];

interface MetierCardItem extends BiText {
  desc: BiText;
}

const METIER_CARDS: MetierCardItem[] = [
  {
    fr: "Femme de ménage",
    ar: "عاملة نظافة",
    desc: {
      fr: "Entretien courant et grand ménage chez nos clients particuliers et en résidences.",
      ar: "النظافة اليومية والكبيرة فالديور والإقامات السكنية.",
    },
  },
  {
    fr: "Agent de nettoyage",
    ar: "عامل نظافة",
    desc: {
      fr: "Nettoyage de bureaux, commerces, locaux professionnels et remises en état.",
      ar: "تنظيف المكاتب والمحلات والشركات وإعادة تهيئة الفضاءات.",
    },
  },
  {
    fr: "Vitrier",
    ar: "تنظيف الزاج",
    desc: {
      fr: "Nettoyage de vitrines, baies vitrées et façades vitrées en toute sécurité.",
      ar: "تنظيف الزاج ديال الواجهات والشراجم والعمارات بطريقة آمنة.",
    },
  },
  {
    fr: "Machiniste",
    ar: "الخدمة بماكينات النظافة",
    desc: {
      fr: "Utilisation d’autolaveuses et monobrosses pour le traitement des sols professionnels.",
      ar: "الخدمة بماكينات غسيل وتلميع الأرضيات فالشركات والمشاريع.",
    },
  },
  {
    fr: "Personnel housekeeping",
    ar: "النظافة فالفنادق",
    desc: {
      fr: "Préparation des chambres, parties communes et hébergements touristiques aux standards hôteliers.",
      ar: "تجهيز وتنظيف الغرف والمرافق فالفنادق والرياضات والشقق السياحية.",
    },
  },
  {
    fr: "Gouvernante",
    ar: "مسؤولة على النظافة فالفندق",
    desc: {
      fr: "Contrôle qualité des chambres, encadrement des équipes d’étage et suivi du linge.",
      ar: "مراقبة جودة نظافة الغرف وتنظيم فريق النظافة واللينج فالفندق.",
    },
  },
  {
    fr: "Chef d’équipe",
    ar: "رئيس فريق النظافة",
    desc: {
      fr: "Organisation des tâches sur site, accueil des agents et respect des consignes.",
      ar: "تنظيم الخدمة فالموقع وتوجيه الفريق والحرص على احترام الشروط.",
    },
  },
  {
    fr: "Superviseur",
    ar: "مشرف على النظافة",
    desc: {
      fr: "Pilotage multi-sites, contrôle qualité régulier et relation directe avec les clients.",
      ar: "متابعة عدة مواقع ومراقبة الجودة والتواصل المباشر مع الزبناء.",
    },
  },
  {
    fr: "Agent polyvalent",
    ar: "عامل نظافة كيدير مهام مختلفة",
    desc: {
      fr: "Interventions variées selon les besoins : entretien courant, fin de chantier ou renfort d’équipe.",
      ar: "خدمة متنوعة على حساب الحاجة: نظافة يومية، بعد الأشغال ولا مساعدة الفريق.",
    },
  },
];

const BENEFITS: Array<{ title: BiText; desc: BiText }> = [
  {
    title: { fr: "Diversité des missions", ar: "خدمات متنوعة" },
    desc: {
      fr: "Particuliers, bureaux, hôtels et entreprises.",
      ar: "الديور والمكاتب والفنادق والشركات.",
    },
  },
  {
    title: { fr: "Opportunités régulières", ar: "فرص خدمة منتظمة" },
    desc: {
      fr: "Selon les besoins et votre profil.",
      ar: "على حساب الحاجة والتجربة ديالك.",
    },
  },
  {
    title: { fr: "Accompagnement", ar: "المواكبة" },
    desc: {
      fr: "Une équipe à votre écoute.",
      ar: "فريق كيسمع ليك.",
    },
  },
  {
    title: { fr: "Évolution professionnelle", ar: "طور راسك فالخدمة" },
    desc: {
      fr: "Des missions adaptées à vos compétences.",
      ar: "خدمات على حساب المهارات ديالك.",
    },
  },
  {
    title: { fr: "Plusieurs villes", ar: "مدن مختلفة" },
    desc: {
      fr: "Casablanca, Rabat, Marrakech et projets nationaux.",
      ar: "كازا والرباط ومراكش ومشاريع فمدن أخرى فالمغرب.",
    },
  },
  {
    title: { fr: "Cadre professionnel", ar: "خدمة منظمة" },
    desc: {
      fr: "Des conditions clairement définies.",
      ar: "شروط الخدمة واضحة.",
    },
  },
];

const RECRUIT_STEPS: Array<{ title: BiText; desc: BiText }> = [
  {
    title: { fr: "Déposez votre candidature", ar: "صيفط طلب الخدمة" },
    desc: {
      fr: "Renseignez votre profil et vos coordonnées.",
      ar: "عمر المعلومات ديالك على الخدمة والتليفون.",
    },
  },
  {
    title: { fr: "Présélection", ar: "دراسة الطلب" },
    desc: {
      fr: "Notre équipe étudie les profils selon ses besoins.",
      ar: "الفريق ديالنا كيشوف الطلبات على حساب الحاجة.",
    },
  },
  {
    title: { fr: "Entretien et vérifications", ar: "مقابلة والتأكد من المعلومات" },
    desc: {
      fr: "Si votre profil correspond, nous vous contactons.",
      ar: "إلا كان الطلب ديالك مناسب، غادي نتاصلو بيك.",
    },
  },
  {
    title: { fr: "Proposition de mission", ar: "اقتراح خدمة" },
    desc: {
      fr: "Selon les opportunités et les conditions convenues.",
      ar: "على حساب الفرص المتوفرة والشروط اللي نتافقو عليها.",
    },
  },
];

const ZONES: BiText[] = [
  { fr: "Casablanca", ar: "كازا" },
  { fr: "Rabat", ar: "الرباط" },
  { fr: "Marrakech", ar: "مراكش" },
];

const FAQ_LIST: Array<{ q: BiText; a: BiText }> = [
  {
    q: {
      fr: "Le CV est-il obligatoire ?",
      ar: "واش ضروري تكون عندي سيرة ذاتية؟",
    },
    a: {
      fr: "Non, il est facultatif.",
      ar: "لا، غير إلا كانت عندك.",
    },
  },
  {
    q: {
      fr: "Puis-je postuler sans expérience ?",
      ar: "واش نقدر نسجل بلا تجربة؟",
    },
    a: {
      fr: "Oui. Les possibilités dépendent des besoins et des qualifications requises.",
      ar: "إيه، على حساب الخدمة اللي كاينة والمهارات المطلوبة.",
    },
  },
  {
    q: {
      fr: "Puis-je postuler depuis une autre ville ?",
      ar: "واش نقدر نسجل من مدينة أخرى؟",
    },
    a: {
      fr: "Oui, indiquez votre ville.",
      ar: "إيه، غير كتب سميّة المدينة ديالك.",
    },
  },
  {
    q: {
      fr: "Comment serai-je contacté ?",
      ar: "كيفاش غادي تتاصلو بيا؟",
    },
    a: {
      fr: "Par téléphone si une opportunité correspond à votre profil.",
      ar: "فالتليفون إلا كانت شي فرصة مناسبة ليك.",
    },
  },
  {
    q: {
      fr: "Une candidature garantit-elle un emploi ?",
      ar: "واش التسجيل كيعني غادي نخدم بالضرورة؟",
    },
    a: {
      fr: "Non. Elle sera étudiée selon les besoins.",
      ar: "لا، غادي ندرسو الطلب ديالك على حساب الحاجة.",
    },
  },
];

const MAX_CV_BYTES = 5 * 1024 * 1024;

function normalizeMockupPhone(raw: string): string {
  const normalized = raw
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x6f0))
    .trim();
  if (!/^\+?[0-9\s().-]+$/.test(normalized)) return "";
  return normalized.replace(/[^0-9]/g, "");
}

function isValidMoroccanPhone(raw: string): boolean {
  const p = normalizeMockupPhone(raw);
  return /^(0[5-7]\d{8}|212[5-7]\d{8}|00212[5-7]\d{8})$/.test(p);
}

function formatMoroccanPhoneForApi(raw: string): string {
  const p = normalizeMockupPhone(raw);
  if (p.startsWith("00212")) return `+${p.slice(2)}`;
  if (p.startsWith("212")) return `+${p}`;
  if (p.startsWith("0")) return `+212${p.slice(1)}`;
  return p;
}

export default function EspaceEmployeClient() {
  const [lang, setLang] = useState<Lang>("fr");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 fields
  const [job, setJob] = useState("");
  const [city, setCity] = useState("");
  const [otherCity, setOtherCity] = useState("");
  const [district, setDistrict] = useState("");
  const [experience, setExperience] = useState("");
  const [availability, setAvailability] = useState("");
  const [missions, setMissions] = useState<string[]>([]);

  // Step 2 fields
  const [fullName, setFullName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phone, setPhone] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [consentFutureMissions, setConsentFutureMissions] = useState(false);
  const [showRhPrivacyDetails, setShowRhPrivacyDetails] = useState(false);

  const [fieldError, setFieldError] = useState<FieldErrorState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);

  const t = (text: BiText) => text[lang];
  const txt = (fr: string, ar: string) => (lang === "ar" ? ar : fr);

  // Read optional ?lang=ar query parameter on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("lang") === "ar") {
        setLang("ar");
      }
    }
  }, []);

  // Sync html[lang], html[dir] and document.title, and ALWAYS restore LTR on unmount
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang === "ar" ? "ar-MA" : "fr";
    html.dir = lang === "ar" ? "rtl" : "ltr";
    document.title =
      lang === "ar"
        ? "خدم فمجال النظافة فالمغرب | Agence Ménage"
        : "Recrutement agents de nettoyage au Maroc | Agence Ménage";

    return () => {
      html.lang = "fr";
      html.dir = "ltr";
    };
  }, [lang]);

  // Mobile header navigation close behavior (click outside, Escape, resize > 900px)
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!headerRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && !headerRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        if (toggleBtnRef.current && getComputedStyle(toggleBtnRef.current).display !== "none") {
          toggleBtnRef.current.focus();
        }
      }
    };
    const onResize = () => {
      if (window.innerWidth > 900) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const clearFieldError = (fieldName?: string) => {
    setFieldError((prev) => {
      if (!prev) return null;
      if (!fieldName || prev.field === fieldName) return null;
      return prev;
    });
  };

  const triggerFieldError = (field: string, fr: string, ar: string, focusId: string) => {
    setFieldError({ field, fr, ar });
    setTimeout(() => {
      const el = document.getElementById(focusId);
      if (el) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 20);
  };

  const toggleMission = (val: string) => {
    clearFieldError("missions");
    setMissions((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const handleCvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearFieldError("cv");
    const file = e.target.files?.[0] || null;
    if (!file) {
      setCvFile(null);
      return;
    }
    if (!/\.(pdf|docx?|jpe?g|png)$/i.test(file.name) || file.size > MAX_CV_BYTES) {
      triggerFieldError(
        "cv",
        "CV : PDF, DOC, DOCX, JPG, JPEG ou PNG, 5 Mo maximum.",
        "السيرة الذاتية: PDF ولا DOC ولا DOCX ولا صورة JPG/JPEG/PNG، ما تفوتش 5 ميغا.",
        "cv"
      );
      setCvFile(null);
      e.target.value = "";
      return;
    }
    setCvFile(file);
  };

  const scrollToCandidature = () => {
    const el = document.getElementById("candidature");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNextStep = () => {
    if (!job) {
      triggerFieldError("job", "Choisissez un métier.", "اختار الخدمة اللي بغيتي.", "job");
      return;
    }
    if (!city) {
      triggerFieldError(
        "city",
        "Choisissez votre ville de résidence.",
        "اختار المدينة فين ساكن.",
        "city-casa"
      );
      return;
    }
    if (city === "other" && !otherCity.trim()) {
      triggerFieldError("otherCity", "Indiquez votre ville.", "كتب سميّة المدينة.", "otherCity");
      return;
    }
    if (!district.trim()) {
      triggerFieldError(
        "district",
        "Indiquez votre quartier.",
        "كتب الحي اللي ساكن فيه.",
        "district"
      );
      return;
    }
    if (!experience) {
      triggerFieldError(
        "experience",
        "Indiquez votre expérience.",
        "اختار شحال عندك ديال التجربة.",
        "exp-none"
      );
      return;
    }
    if (!availability) {
      triggerFieldError(
        "availability",
        "Indiquez votre disponibilité.",
        "اختار فوقاش تقدر تبدا.",
        "avail-now"
      );
      return;
    }
    if (missions.length === 0) {
      triggerFieldError(
        "missions",
        "Choisissez au moins un type de mission.",
        "اختار نوع واحد ديال الخدمة على الأقل.",
        "mission-home"
      );
      return;
    }

    setFieldError(null);
    setStep(2);
    scrollToCandidature();
    setTimeout(() => {
      document.getElementById("fullName")?.focus({ preventScroll: true });
    }, 60);
  };

  const findLabel = (items: OptionItem[], value: string, targetLang: Lang = lang) =>
    items.find((i) => i.value === value)?.[targetLang] || value;

  const resolvedCityFR = city === "other" ? otherCity.trim() : findLabel(CITIES, city, "fr");
  const resolvedCityDisplay = city === "other" ? otherCity.trim() : findLabel(CITIES, city);

  const summaryItems = [
    job ? findLabel(JOBS, job) : "",
    resolvedCityDisplay,
    district.trim(),
    experience ? findLabel(EXPERIENCES, experience) : "",
    availability ? findLabel(AVAILABILITIES, availability) : "",
    missions.map((m) => findLabel(MISSIONS, m)).join(lang === "ar" ? "، " : ", "),
  ].filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== 2) {
      handleNextStep();
      return;
    }

    if (!fullName.trim()) {
      triggerFieldError(
        "fullName",
        "Indiquez votre nom et prénom.",
        "كتب الاسم الكامل ديالك.",
        "fullName"
      );
      return;
    }
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phone);
    if (!isValidPhone(fullPhone)) {
      triggerFieldError(
        "phone",
        "Indiquez un numéro de téléphone valide (marocain ou international avec indicatif).",
        "كتب رقم تليفون صحيح (مغربي أو دولي مع الرمز).",
        "phone"
      );
      return;
    }
    if (cvFile && (!/\.(pdf|docx?|jpe?g|png)$/i.test(cvFile.name) || cvFile.size > MAX_CV_BYTES)) {
      triggerFieldError(
        "cv",
        "CV : PDF, DOC, DOCX, JPG, JPEG ou PNG, 5 Mo maximum.",
        "السيرة الذاتية: PDF ولا DOC ولا DOCX ولا صورة JPG/JPEG/PNG، ما تفوتش 5 ميغا.",
        "cv"
      );
      return;
    }
    if (!consent) {
      triggerFieldError(
        "consent",
        "Votre accord est nécessaire pour traiter votre candidature.",
        "خاصك توافق باش نقدروا ندرسو طلب الخدمة ديالك.",
        "consent"
      );
      return;
    }

    setFieldError(null);
    setSubmitting(true);

    try {
      let attachmentIds: string[] = [];
      if (cvFile) {
        const uploaded = await uploadPublicAttachments([cvFile], "recrutement");
        attachmentIds = uploaded.map((item) => item.id);
      }

      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const jobFr = findLabel(JOBS, job, "fr");
      const expFr = findLabel(EXPERIENCES, experience, "fr");
      const availFr = findLabel(AVAILABILITIES, availability, "fr");
      const missionsFr = missions.map((m) => findLabel(MISSIONS, m, "fr"));

      const capturedAt = new Date().toISOString();
      const rhPolicyVersion = "2026-12-rc4-rh-v1";
      const notesParts = [
        `Langue du formulaire : ${lang === "ar" ? "الدارجة (Darija)" : "Français"}`,
        `Poste recherché : ${jobFr}`,
        `Ville : ${resolvedCityFR}`,
        `Quartier : ${district.trim()}`,
        `Expérience : ${expFr}`,
        `Disponibilité : ${availFr}`,
        `Missions souhaitées : ${missionsFr.join(", ")}`,
        cvFile ? `CV joint : ${cvFile.name}` : "CV : Non fourni",
        `Accord candidature : Oui (${rhPolicyVersion}, ${capturedAt})`,
        `Accord futures missions (2 ans max hors CV) : ${consentFutureMissions ? "Oui" : "Non"}`,
      ];

      await createContactLead({
        segment: "candidat",
        channel: "recruitment_form",
        entity_name: fullName.trim(),
        contact_name: fullName.trim(),
        phone: fullPhone,
        city: resolvedCityFR,
        service: jobFr,
        notes: notesParts.join("\n"),
        source_page: "/espace-employe",
        attachment_ids: attachmentIds,
        idempotency_key: idempotencyKeyRef.current,
        consent_application: true,
        consent_future_missions: consentFutureMissions,
        consent_language: lang === "ar" ? "ary" : "fr",
        consent_policy_version: rhPolicyVersion,
        consent_captured_at: capturedAt,
      });

      setSubmitted(true);
      idempotencyKeyRef.current = null;
      scrollToCandidature();
      setTimeout(() => successRef.current?.focus({ preventScroll: true }), 80);
    } catch (err) {
      const apiMsg = err instanceof Error && err.message ? err.message : "";
      setFieldError({
        field: "submit",
        fr: apiMsg || "L’envoi de votre candidature n’a pas abouti pour le moment. Veuillez réessayer.",
        ar: "وقع مشكل مؤقت فإرسال الطلب ديالك. عاود المحاولة من بعد.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setStep(1);
    setJob("");
    setCity("");
    setOtherCity("");
    setDistrict("");
    setExperience("");
    setAvailability("");
    setMissions([]);
    setFullName("");
    setPhone("");
    setCvFile(null);
    if (cvInputRef.current) cvInputRef.current.value = "";
    setConsent(false);
    setFieldError(null);
    idempotencyKeyRef.current = null;
    scrollToCandidature();
    setTimeout(() => document.getElementById("job")?.focus({ preventScroll: true }), 60);
  };

  const renderFieldError = (field: string) => {
    if (!fieldError || fieldError.field !== field) return null;
    return (
      <p className="error reFieldError" id="reFieldError" role="alert">
        {txt(fieldError.fr, fieldError.ar)}
      </p>
    );
  };

  return (
    <div className="rc3-page rc3-b2b rc3-recruit">
      {/* Header fidèle à la maquette 14_Recrutement_V1.html */}
      <header className="v5-header" data-version="V5" ref={headerRef}>
        <div className="v5-inner">
          <Link
            className="v5-logo"
            href="/"
            aria-label={txt("Agence Ménage – Accueil", "Agence Ménage – الرئيسية")}
          >
            <img
              src="/assets/embedded/1b1891a868b5c9dc37a8.png"
              alt="Agence Ménage"
              width={132}
              height={57}
            />
          </Link>

          <nav
            className="v5-desktop"
            aria-label={txt("Navigation principale", "القائمة الرئيسية")}
          >
            <Link href="/">{txt("Accueil", "الرئيسية")}</Link>
            <a href="#metiers">{txt("Nos métiers", "أنواع الخدمة")}</a>
            <a href="#candidature">{txt("Recrutement", "خدم معانا")}</a>
          </nav>

          <div
            className="v5-lang"
            role="group"
            aria-label={txt("Choix de la langue", "اختيار اللغة")}
          >
            <button
              id="fr"
              type="button"
              aria-pressed={lang === "fr"}
              onClick={() => setLang("fr")}
            >
              FR
            </button>
            <button
              id="ar"
              type="button"
              lang="ar"
              aria-pressed={lang === "ar"}
              onClick={() => setLang("ar")}
            >
              الدارجة
            </button>
          </div>

          <button
            ref={toggleBtnRef}
            type="button"
            className="v5-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="v5-mobile"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <Menu size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>{txt("Menu", "القائمة")}</span>
          </button>
        </div>

        <nav
          id="v5-mobile"
          className={`v5-mobile ${mobileMenuOpen ? "open" : ""}`}
          aria-label={txt("Navigation mobile", "قائمة الهاتف")}
          hidden={!mobileMenuOpen}
        >
          <Link href="/" onClick={() => setMobileMenuOpen(false)}>
            {txt("Accueil", "الرئيسية")}
          </Link>
          <a href="#metiers" onClick={() => setMobileMenuOpen(false)}>
            {txt("Nos métiers", "أنواع الخدمة")}
          </a>
          <a href="#candidature" onClick={() => setMobileMenuOpen(false)}>
            {txt("Recrutement", "خدم معانا")}
          </a>
        </nav>
      </header>

      <main id="main-content">
        {/* Hero fidèle à la maquette */}
        <section className="hero about-hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">{txt("REJOIGNEZ NOS ÉQUIPES", "خدم معانا")}</span>
              <h1>
                {txt(
                  "Construisons votre avenir professionnel ensemble.",
                  "كتقلب على خدمة فمجال النظافة؟"
                )}
              </h1>
              <p className="lead">
                {lang === "ar" ? (
                  <>
                    عمر هاد الاستمارة باش تسجل معانا فـ{" "}
                    <bdi dir="ltr" style={{ display: "inline-block" }}>
                      Agence Ménage
                    </bdi>
                    . إلا كنت كتقلب على خدمة فمجال النظافة، مرحبا بيك.
                  </>
                ) : (
                  "Vous recherchez des opportunités de travail dans le nettoyage ? Déposez votre candidature auprès d’Agence Ménage."
                )}
              </p>
              <a className="btn" href="#candidature">
                {txt("Déposer ma candidature →", "صيفط طلب الخدمة")}
              </a>
            </div>

            <figure className="about-hero-photo">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/assets/embedded/30c8d403a78447488dd6-480w.avif 480w, /assets/embedded/30c8d403a78447488dd6-800w.avif 800w"
                  sizes="(max-width: 760px) 100vw, 640px"
                />
                <source
                  type="image/webp"
                  srcSet="/assets/embedded/30c8d403a78447488dd6-480w.webp 480w, /assets/embedded/30c8d403a78447488dd6-800w.webp 800w"
                  sizes="(max-width: 760px) 100vw, 640px"
                />
                <img
                  alt="Agence Ménage"
                  src="/assets/embedded/30c8d403a78447488dd6-800w.webp"
                  width={640}
                  height={350}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <figcaption>
                {txt(
                  "Une photographie authentique de notre activité.",
                  "تصويرة حقيقية من الخدمة ديالنا."
                )}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Formulaire en 2 étapes fidèle à la maquette */}
        <section className="sections white" id="candidature">
          <div className="container reFormWrap">
            <div className="reIntro">
              <h2>{txt("Votre candidature", "طلب الخدمة ديالك")}</h2>
              <p>
                {txt(
                  "Deux étapes simples. Les champs marqués * sont obligatoires.",
                  "غير جوج خطوات. الخانات اللي فيها * ضروري تعمرها."
                )}
              </p>
              <p>
                {txt(
                  "Le recrutement se fait uniquement via ce formulaire.",
                  "باش تسجل معانا، خاصك تعمر غير هاد الاستمارة."
                )}
              </p>
            </div>

            <form className="reForm" id="apply" onSubmit={handleSubmit} noValidate>
              <div className="reProgress">
                <div className={step === 1 && !submitted ? "active" : ""} id="p1">
                  <span>{txt("1. Votre profil", "١. المعلومات على الخدمة")}</span>
                </div>
                <div className={step === 2 || submitted ? "active" : ""} id="p2">
                  <span>{txt("2. Vos coordonnées", "٢. المعلومات الشخصية")}</span>
                </div>
              </div>

              {submitted ? (
                <div
                  id="success"
                  className="reSuccess"
                  ref={successRef}
                  role="status"
                  tabIndex={-1}
                >
                  <h2>{txt("Candidature envoyée", "تم إرسال طلب الخدمة ديالك")}</h2>
                  <p>
                    {txt(
                      "Notre équipe pourra vous contacter si une opportunité correspond à votre profil.",
                      "الفريق ديالنا يقدر يتاصل بيك إلا كانت شي فرصة مناسبة ليك."
                    )}
                  </p>
                  <button
                    className="btn secondary"
                    id="newApplication"
                    type="button"
                    onClick={resetForm}
                  >
                    {txt("Nouvelle candidature", "طلب جديد")}
                  </button>
                </div>
              ) : (
                <>
                  <div id="step1" hidden={step !== 1}>
                    <fieldset>
                      <legend id="jobLegend">
                        <span>{txt("Poste recherché *", "فاش بغيتي تخدم؟ *")}</span>
                      </legend>
                      <select
                        className="field"
                        id="job"
                        aria-labelledby="jobLegend"
                        name="job"
                        value={job}
                        onChange={(e) => {
                          clearFieldError("job");
                          setJob(e.target.value);
                        }}
                        aria-invalid={fieldError?.field === "job" ? "true" : undefined}
                        aria-describedby={fieldError?.field === "job" ? "reFieldError" : undefined}
                        required
                      >
                        <option value="">{txt("Choisir un métier", "اختار الخدمة")}</option>
                        {JOBS.map((item) => (
                          <option key={item.value} value={item.value}>
                            {t(item)}
                          </option>
                        ))}
                      </select>
                      {renderFieldError("job")}
                    </fieldset>

                    <fieldset>
                      <legend>
                        <span>{txt("Ville de résidence *", "فين ساكن؟ *")}</span>
                      </legend>
                      <div className="rechoices">
                        {CITIES.map((item) => (
                          <label key={item.value}>
                            <input
                              id={`city-${item.value}`}
                              name="city"
                              required
                              type="radio"
                              value={item.value}
                              checked={city === item.value}
                              onChange={(e) => {
                                clearFieldError("city");
                                setCity(e.target.value);
                              }}
                              aria-invalid={fieldError?.field === "city" ? "true" : undefined}
                            />
                            <span>{t(item)}</span>
                          </label>
                        ))}
                      </div>
                      {renderFieldError("city")}

                      <div hidden={city !== "other"} id="otherCityWrap" style={{ marginTop: 10 }}>
                        <label htmlFor="otherCity">
                          <span>{txt("Précisez la ville *", "كتب سميّة المدينة *")}</span>
                        </label>
                        <input
                          className="field"
                          id="otherCity"
                          name="otherCity"
                          type="text"
                          value={otherCity}
                          onChange={(e) => {
                            clearFieldError("otherCity");
                            setOtherCity(e.target.value);
                          }}
                          aria-invalid={fieldError?.field === "otherCity" ? "true" : undefined}
                          aria-describedby={
                            fieldError?.field === "otherCity" ? "reFieldError" : undefined
                          }
                          required={city === "other"}
                        />
                        {renderFieldError("otherCity")}
                      </div>
                    </fieldset>

                    <fieldset>
                      <label htmlFor="district">
                        <span>{txt("Quartier *", "شنو هو الحي ديالك؟ *")}</span>
                      </label>
                      <input
                        className="field"
                        id="district"
                        maxLength={100}
                        name="district"
                        required
                        type="text"
                        value={district}
                        onChange={(e) => {
                          clearFieldError("district");
                          setDistrict(e.target.value);
                        }}
                        aria-invalid={fieldError?.field === "district" ? "true" : undefined}
                        aria-describedby={
                          fieldError?.field === "district" ? "reFieldError" : undefined
                        }
                      />
                      {renderFieldError("district")}
                    </fieldset>

                    <fieldset>
                      <legend>
                        <span>
                          {txt("Expérience professionnelle *", "شحال عندك ديال التجربة؟ *")}
                        </span>
                      </legend>
                      <div className="rechoices">
                        {EXPERIENCES.map((item) => (
                          <label key={item.value}>
                            <input
                              id={`exp-${item.value}`}
                              name="experience"
                              required
                              type="radio"
                              value={item.value}
                              checked={experience === item.value}
                              onChange={(e) => {
                                clearFieldError("experience");
                                setExperience(e.target.value);
                              }}
                              aria-invalid={fieldError?.field === "experience" ? "true" : undefined}
                            />
                            <span>{t(item)}</span>
                          </label>
                        ))}
                      </div>
                      {renderFieldError("experience")}
                    </fieldset>

                    <fieldset>
                      <legend>
                        <span>{txt("Disponibilité *", "فوقاش تقدر تخدم؟ *")}</span>
                      </legend>
                      <div className="rechoices">
                        {AVAILABILITIES.map((item) => (
                          <label key={item.value}>
                            <input
                              id={`avail-${item.value}`}
                              name="availability"
                              required
                              type="radio"
                              value={item.value}
                              checked={availability === item.value}
                              onChange={(e) => {
                                clearFieldError("availability");
                                setAvailability(e.target.value);
                              }}
                              aria-invalid={
                                fieldError?.field === "availability" ? "true" : undefined
                              }
                            />
                            <span>{t(item)}</span>
                          </label>
                        ))}
                      </div>
                      {renderFieldError("availability")}
                    </fieldset>

                    <fieldset>
                      <legend>
                        <span>
                          {txt(
                            "Missions souhaitées * (au moins une)",
                            "شنو نوع الخدمة اللي بغيتي؟ * (اختار وحدة على الأقل)"
                          )}
                        </span>
                      </legend>
                      <div className="rechoices">
                        {MISSIONS.map((item) => (
                          <label key={item.value}>
                            <input
                              id={`mission-${item.value}`}
                              name="missions"
                              type="checkbox"
                              value={item.value}
                              checked={missions.includes(item.value)}
                              onChange={() => toggleMission(item.value)}
                              aria-invalid={fieldError?.field === "missions" ? "true" : undefined}
                            />
                            <span>{t(item)}</span>
                          </label>
                        ))}
                      </div>
                      {renderFieldError("missions")}
                    </fieldset>

                    <button className="btn" id="next" type="button" onClick={handleNextStep}>
                      {txt("Continuer →", "كمل ←")}
                    </button>
                  </div>

                  <div id="step2" hidden={step !== 2}>
                    <fieldset>
                      <label htmlFor="fullName">
                        <span>{txt("Nom et prénom *", "الاسم الكامل *")}</span>
                      </label>
                      <input
                        autoComplete="name"
                        className="field"
                        id="fullName"
                        maxLength={200}
                        name="fullName"
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          clearFieldError("fullName");
                          setFullName(e.target.value);
                        }}
                        aria-invalid={fieldError?.field === "fullName" ? "true" : undefined}
                        aria-describedby={
                          fieldError?.field === "fullName" ? "reFieldError" : undefined
                        }
                      />
                      {renderFieldError("fullName")}

                      <label htmlFor="phone">
                        <span>{txt("Téléphone / WhatsApp *", "التليفون / واتساب *")}</span>
                      </label>
                      <div dir="ltr" style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
                        <PhonePrefixSelect
                          value={phonePrefix}
                          onValueChange={(val) => {
                            clearFieldError("phone");
                            setPhonePrefix(val);
                          }}
                        />
                        <input
                          autoComplete="tel"
                          className="field"
                          style={{ flex: 1, minWidth: 0 }}
                          dir="ltr"
                          id="phone"
                          maxLength={24}
                          name="phone"
                          required
                          type="tel"
                          inputMode="tel"
                          placeholder={phonePrefix === "+212" ? "06 12 34 56 78" : "Numéro avec indicatif"}
                          value={phone}
                          onChange={(e) => {
                            clearFieldError("phone");
                            setPhone(e.target.value);
                          }}
                          aria-invalid={fieldError?.field === "phone" ? "true" : undefined}
                          aria-describedby={
                            fieldError?.field === "phone" ? "reFieldError" : undefined
                          }
                        />
                      </div>
                      {renderFieldError("phone")}
                    </fieldset>

                    <fieldset>
                      <label htmlFor="cv">
                        <span>{txt("CV (facultatif)", "السيرة الذاتية (إلا كانت عندك)")}</span>
                      </label>
                      <div
                        className={`reFileBox ${fieldError?.field === "cv" ? "hasError" : ""}`}
                      >
                        <input
                          ref={cvInputRef}
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          className="reFileInput"
                          id="cv"
                          name="cv"
                          type="file"
                          onChange={handleCvChange}
                          aria-invalid={fieldError?.field === "cv" ? "true" : undefined}
                          aria-describedby={fieldError?.field === "cv" ? "reFieldError" : undefined}
                        />
                        <button
                          type="button"
                          className="reFileTrigger"
                          onClick={() => cvInputRef.current?.click()}
                        >
                          {txt("Choisir un fichier", "اختار ملف")}
                        </button>
                        <span className="reFileName" dir="auto">
                          {cvFile
                            ? cvFile.name
                            : txt("Aucun fichier choisi", "ما كاين تا ملف مختار")}
                        </span>
                        {cvFile && (
                          <button
                            type="button"
                            className="reFileClear"
                            aria-label={txt("Retirer le fichier", "حيد الملف")}
                            onClick={() => {
                              setCvFile(null);
                              if (cvInputRef.current) cvInputRef.current.value = "";
                              clearFieldError("cv");
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      {renderFieldError("cv")}
                      <p className="reNote">
                        {txt(
                          "CV facultatif • PDF, DOC, DOCX, JPG, JPEG ou PNG • 5 Mo maximum. N’envoyez ni CIN, ni casier judiciaire, ni certificat médical ici.",
                          "السيرة الذاتية ماشي ضرورية. إلا بغيتي تصيفطها (PDF • DOC • DOCX • JPG • JPEG • PNG)، ما تفوتش 5 ميغا. ما تصيفطش هنا البطاقة الوطنية ولا السجل العدلي ولا شهادة طبية."
                        )}
                      </p>
                    </fieldset>

                    <div className="summaryBox" id="summary" style={{ marginBottom: 12 }}>
                      {summaryItems.map((item, idx) => (
                        <React.Fragment key={`${idx}-${item}`}>
                          {idx > 0 && <span aria-hidden="true"> · </span>}
                          <bdi dir="auto">{item}</bdi>
                        </React.Fragment>
                      ))}
                    </div>

                    {/* Notice pré-collecte RH FR / Darija (02_Textes_site_FR_AR.html p. 11) */}
                    <div
                      style={{
                        background: "#f4faf7",
                        border: "1px solid #cce3da",
                        borderRadius: 12,
                        padding: "12px 14px",
                        marginBottom: 12,
                        fontSize: 13,
                        lineHeight: 1.6,
                        color: "#1e3a34",
                      }}
                    >
                      <p style={{ margin: 0 }}>
                        {lang === "ar" ? (
                          <>
                            <strong>AGENCE MENAGE SARL AU</strong> هي المسؤولة على المعلومات ديالك.
                            الخانات اللي فيها النجمة (*) ضرورية باش نقراو الطلب ديالك. الخانات
                            الأخرى اختيارية. إلا بغيتي تشوف المعلومات ديالك أو تصلحها أو تعترض على
                            استعمالها، راسلنا فـ{" "}
                            <a
                              href="mailto:contact@agencemenage.ma"
                              style={{ color: "#006b69", fontWeight: 700, textDecoration: "underline" }}
                            >
                              contact@agencemenage.ma
                            </a>
                            .{" "}
                          </>
                        ) : (
                          <>
                            <strong>AGENCE MENAGE SARL AU</strong> · Les champs * sont nécessaires à
                            l&apos;étude de votre candidature. Sans les champs obligatoires nous
                            pourrions ne pas pouvoir donner suite. Les autres sont facultatifs.
                            Accès, rectification et opposition auprès de{" "}
                            <a
                              href="mailto:contact@agencemenage.ma"
                              style={{ color: "#006b69", fontWeight: 700, textDecoration: "underline" }}
                            >
                              contact@agencemenage.ma
                            </a>
                            .{" "}
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowRhPrivacyDetails((v) => !v)}
                          aria-expanded={showRhPrivacyDetails}
                          style={{
                            background: "transparent",
                            border: 0,
                            padding: 0,
                            color: "#006b69",
                            fontWeight: 700,
                            textDecoration: "underline",
                            cursor: "pointer",
                            fontSize: "inherit",
                          }}
                        >
                          {showRhPrivacyDetails
                            ? txt("Masquer", "خفي التفاصيل")
                            : txt("En savoir plus", "المزيد")}
                        </button>
                      </p>

                      {showRhPrivacyDetails && (
                        <div
                          style={{
                            marginTop: 8,
                            paddingTop: 8,
                            borderTop: "1px solid #cce3da",
                            fontSize: 12.5,
                          }}
                        >
                          {lang === "ar" ? (
                            <p style={{ margin: 0 }}>
                              فريق التوظيف والناس المكلفين بالتقنيات المسموح ليهم كيستعملو المعلومات
                              باش نقراو الطلب ونتاصلو بيك (خوادم في باريس وأمستردام وتخزين الملفات
                              في سان خوزي). كنمسحو السيرة الذاتية والنسخ ديالها فـ 180 يوم على الأكثر
                              من نهار توصلنا بها. إلا ما تقبلش طلبك وما وافقتيش نتاصلو بيك من بعد،
                              كنمسحو الملف ملي كيسالي التوظيف. فالإنترنت يقدرو ناس آخرين يشوفو
                              المعلومات بلا إذن. ممكن نتاصلو بالمشغلين السابقين اللي عطيتينا
                              المعلومات ديالهم باش نتأكدو من التجربة ديالك. تقدر توضح أي اختلاف قبل
                              القرار.{" "}
                              <Link
                                href="/confidentialite"
                                style={{ color: "#006b69", fontWeight: 700, textDecoration: "underline" }}
                              >
                                سياسة الخصوصية
                              </Link>
                              .
                            </p>
                          ) : (
                            <p style={{ margin: 0 }}>
                              Notre équipe recrutement et nos prestataires techniques habilités
                              (hébergement site Paris, API/base Amsterdam, stockage fichiers San
                              Jose) utilisent vos informations pour examiner votre demande et vous
                              contacter. CV et copies supprimés dès que possible et sous 180 jours
                              après réception. Sans accord pour de futures missions, dossier non
                              retenu supprimé dès la clôture. Avec accord, nous conservons les
                              renseignements utiles hors CV pendant deux ans maximum dès le dépôt.
                              Retrait à tout moment par courriel à contact@agencemenage.ma. Sur
                              Internet, des tiers non autorisés peuvent intercepter des
                              informations. Nous pouvons vérifier vos références auprès des anciens
                              employeurs dont vous nous avez communiqué les coordonnées ; vous
                              pourrez expliquer tout écart avant notre décision.{" "}
                              <Link
                                href="/confidentialite"
                                style={{ color: "#006b69", fontWeight: 700, textDecoration: "underline" }}
                              >
                                Politique de confidentialité
                              </Link>
                              .
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Choix 1 (requis pour la candidature en cours, décoché par défaut) */}
                    <label className="reConsent">
                      <input
                        id="consent"
                        name="consent"
                        required
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          clearFieldError("consent");
                          setConsent(e.target.checked);
                        }}
                        aria-invalid={fieldError?.field === "consent" ? "true" : undefined}
                        aria-describedby={
                          fieldError?.field === "consent" ? "reFieldError" : undefined
                        }
                      />
                      <span>
                        {lang === "ar"
                          ? "كنوافق على استعمال المعلومات ديالي لدراسة طلب الخدمة ديالي. *"
                          : "J’accepte l’utilisation de mes données pour ma candidature. *"}
                      </span>
                    </label>
                    {renderFieldError("consent")}

                    {/* Choix 2 (distinct, facultatif, décoché par défaut — refus ne bloque jamais) */}
                    <label className="reConsent" style={{ marginTop: 8 }}>
                      <input
                        id="consentFutureMissions"
                        name="consentFutureMissions"
                        type="checkbox"
                        checked={consentFutureMissions}
                        onChange={(e) => setConsentFutureMissions(e.target.checked)}
                      />
                      <span>
                        {lang === "ar"
                          ? "كنوافق تعاودو تتاصلو بيا على ود مهام أخرى لمدة عامين. هاد الاختيار ما كيأثرش على طلبي الحالي. غير المعلومات الضرورية بلا السيرة الذاتية كتبقى حتى لعامين من نهار دفعت الطلب. نقدر نسحب الموافقة فأي وقت."
                          : "J’accepte d’être recontacté(e) pour de futures missions pendant deux ans (facultatif : un refus ne change rien à la candidature en cours ; seules les informations utiles hors CV sont conservées au plus deux ans dès le dépôt, avec retrait à tout moment)."}
                      </span>
                    </label>
                    {renderFieldError("submit")}

                    <button className="btn" type="submit" disabled={submitting}>
                      {submitting
                        ? txt("Envoi en cours...", "كنصيفطو الطلب ديالك...")
                        : txt("Envoyer ma candidature", "صيفط طلب الخدمة")}
                    </button>
                    <button
                      className="btn secondary"
                      id="back"
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setFieldError(null);
                        setStep(1);
                        scrollToCandidature();
                      }}
                    >
                      {txt("Retour", "رجع")}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </section>

        {/* Nos métiers */}
        <section className="sections soft" id="metiers">
          <div className="container">
            <div className="heading">
              <h2>{txt("Nos métiers", "المهن ديالنا")}</h2>
              <p>
                {txt(
                  "Profils recherchés selon les besoins actuels et futurs.",
                  "كنقلبو على هاد المهن على حساب الخدمة اللي محتاجين دابا ولا من بعد."
                )}
              </p>
            </div>
            <div className="rhGrid">
              {METIER_CARDS.map((card) => (
                <article key={card.fr} className="rhCard">
                  <h3 style={{ margin: "0 0 6px" }}>{t(card)}</h3>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: "#4f6d65" }}>
                    {t(card.desc)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Pourquoi nous rejoindre */}
        <section className="sections white" id="avantages">
          <div className="container">
            <div className="heading">
              <h2>{txt("Pourquoi nous rejoindre ?", "علاش تخدم معانا؟")}</h2>
            </div>
            <div className="rhGrid">
              {BENEFITS.map((item) => (
                <article key={item.title.fr} className="rhCard">
                  <h3>{t(item.title)}</h3>
                  <p>{t(item.desc)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Les étapes du recrutement */}
        <section className="sections soft" id="etapes">
          <div className="container">
            <div className="heading">
              <h2>{txt("Les étapes du recrutement", "كيفاش كيدوز التسجيل؟")}</h2>
            </div>
            <div className="rhGrid four">
              {RECRUIT_STEPS.map((item) => (
                <article key={item.title.fr} className="rhCard">
                  <h3>{t(item.title)}</h3>
                  <p>{t(item.desc)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Nos zones de recrutement */}
        <section className="sections white" id="zones">
          <div className="container">
            <div className="heading">
              <h2>{txt("Nos zones de recrutement", "فين كنقلبو على الناس للخدمة؟")}</h2>
            </div>
            <div className="rhGrid">
              {ZONES.map((zone) => (
                <article key={zone.fr} className="rhCard">
                  <h3>{t(zone)}</h3>
                  <p>
                    {txt(
                      "Candidatures ouvertes selon les besoins.",
                      "كنقبلو طلبات الخدمة على حساب الحاجة."
                    )}
                  </p>
                </article>
              ))}
            </div>
            <p style={{ marginTop: 16, color: "var(--muted)" }}>
              {txt(
                "Autres villes : selon les projets professionnels.",
                "مدن أخرى على حساب مشاريع الشركات."
              )}
            </p>
          </div>
        </section>

        {/* Questions fréquentes */}
        <section className="sections soft" id="faq">
          <div className="container">
            <div className="heading">
              <h2>{txt("Questions fréquentes", "أسئلة كيتسولو بزاف")}</h2>
            </div>
            {FAQ_LIST.map((item, idx) => (
              <details key={idx} className="reFAQ">
                <summary>{t(item.q)}</summary>
                <p>{t(item.a)}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* Footer fidèle à la maquette 14_Recrutement_V1.html */}
      <footer className="am-footer">
        <div className="am-footer-wrap">
          <div className="footerCols">
            <div>
              <Link className="am-footer-brand" href="/">
                <img
                  alt="Agence Ménage"
                  className="am-footer-logo"
                  src="/assets/embedded/1b1891a868b5c9dc37a8.png"
                  width={132}
                  height={56}
                  loading="lazy"
                  decoding="async"
                />
              </Link>
              <p>
                {txt("Nettoyage professionnel au Maroc.", "خدمات النظافة المهنية فالمغرب.")}
              </p>
            </div>
            <div>
              <h3>Agence Ménage</h3>
              <Link href="/">{txt("Accueil", "الصفحة الرئيسية")}</Link>
              <Link href="/a-propos">{txt("À propos", "شكون حنا")}</Link>
            </div>
            <div>
              <h3>{txt("Recrutement", "خدم معانا")}</h3>
              <a href="#metiers">{txt("Nos métiers", "المهن ديالنا")}</a>
              <a href="#candidature">{txt("Déposer une candidature", "صيفط طلب الخدمة")}</a>
            </div>
            <div>
              <h3>{txt("Informations", "معلومات")}</h3>
              <a href="#faq">{txt("Questions fréquentes", "أسئلة كيتسولو بزاف")}</a>
              <p>
                {txt(
                  "Candidatures : formulaire uniquement.",
                  "التسجيل للخدمة غير بهاد الاستمارة."
                )}
              </p>
            </div>
          </div>

          <div className="footBottom">
            <Link href="/mentions-legales">{txt("Mentions légales", "معلومات قانونية")}</Link> ·{" "}
            <Link href="/confidentialite">
              {txt("Confidentialité des candidatures", "سرية معلومات طلب الخدمة")}
            </Link>
            <br />
            <bdi dir="ltr">© AGENCE MENAGE SARL AU — RC Casablanca 704771 · contact@agencemenage.ma</bdi>
          </div>
        </div>
      </footer>
    </div>
  );
}
