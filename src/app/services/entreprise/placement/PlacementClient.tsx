"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { SERVICE_COLORS } from "@/constants/service-colors";
import { ChevronDown, ChevronUp } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceHeroSection from "@/components/ServiceHeroSection";
import OtherServices from "@/components/OtherServices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { getConfirmationMessage } from "@/lib/whatsapp";
import { sendBookingEmail } from "@/lib/email";
import { Checkbox } from "@/components/ui/checkbox";
import PromoCodeInput from "@/components/PromoCodeInput";
import { PhonePrefixSelect, type PhonePrefixHandle, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import serviceMenagePonctuel from "@/assets/service-placement-gestion.webp";
import "@/styles/sticky-summary.css";
import { FREQUENCES } from "@/app/frequences";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { CASABLANCA_NEIGHBORHOODS, DEFAULT_CITY, CITIES, SURCHARGE_CITIES, NEIGHBORHOODS_BY_CITY } from "@/constants/locations";
import { SubscriptionScheduler, JourPassage, ProrataInfo } from "@/components/booking/SubscriptionScheduler";

const INITIAL_FORM_DATA = {
    serviceType: "flexible",
    structureType: "bureaux",
    frequency: "oneshot",
    subFrequency: "2foisParSemaine",
    joursPassage: [
        { jour: 'lundi', heure_debut: '09:00', heure_fin: '17:00' },
        { jour: 'jeudi', heure_debut: '09:00', heure_fin: '17:00' }
    ] as JourPassage[],
    numberOfPeople: 1,
    city: DEFAULT_CITY,
    neighborhood: "",
    schedulingTime: "morning",
    schedulingType: "flexible",
    schedulingDate: "",
    fixedTime: "14:00",
    entityName: "",
    contactPerson: "",
    phoneNumber: "",
    phonePrefix: "+212",
    useWhatsappForPhone: true,
    whatsappPrefix: "+212",
    whatsappNumber: "",
    email: "",
    changeRepereNotes: ""
};

const frequencies = FREQUENCES;

const getFrequencyLabel = (value: string, subValue: string) => {
    if (value === "oneshot") return "Une fois";
    const freq = frequencies.find(f => f.value === subValue);
    return freq ? `Abonnement - ${freq.label}` : "Abonnement";
};

export default function PlacementClient() {
    const [wasValidated, setWasValidated] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
    const [prorataInfo, setProrataInfo] = useState<ProrataInfo | null>(null);
    const [showForm, setShowForm] = useState(false);
    const formRef = useRef<HTMLDivElement>(null);

    const [formData, setFormData] = useState(INITIAL_FORM_DATA);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [customerName, setCustomerName] = useState("");
    const [promoCode, setPromoCode] = useState<any>(null);
    const router = useRouter();

    // Champs texte non-contrôlés (lus au submit) pour éviter de re-rendre tout
    // le formulaire à chaque frappe (optimisation INP).
    const entityNameRef = useRef<HTMLInputElement>(null);
    const contactPersonRef = useRef<HTMLInputElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    const phonePrefixRef = useRef<PhonePrefixHandle>(null);
    const phoneNumberRef = useRef<HTMLInputElement>(null);
    const whatsappPrefixRef = useRef<PhonePrefixHandle>(null);
    const whatsappNumberRef = useRef<HTMLInputElement>(null);
    const neighborhoodRef = useRef<HTMLInputElement>(null);
    const changeRepereNotesRef = useRef<HTMLTextAreaElement>(null);

    const scrollToForm = () => {
        setShowForm(true);
        setTimeout(() => {
            formRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setWasValidated(true);

        if (!e.currentTarget.checkValidity()) {
            e.currentTarget.reportValidity();
            return;
        }

        const entityName = entityNameRef.current?.value.trim() ?? "";
        const contactPerson = contactPersonRef.current?.value.trim() ?? "";
        const email = emailRef.current?.value.trim() ?? "";
        const phonePrefix = phonePrefixRef.current?.value.trim() || "+212";
        const phoneNumber = phoneNumberRef.current?.value.trim() ?? "";
        const whatsappPrefix = whatsappPrefixRef.current?.value.trim() || "+212";
        const whatsappNumber = whatsappNumberRef.current?.value.trim() ?? "";
        const neighborhood = neighborhoodRef.current?.value.trim() ?? "";
        const changeRepereNotes = changeRepereNotesRef.current?.value.trim() ?? "";

        const isSub = formData.frequency === 'subscription';
        const dateEffective = isSub
            ? (formData.schedulingDate || (typeof window !== 'undefined' ? new Date().toISOString().split('T')[0] : ''))
            : formData.schedulingDate;

        if (!entityName || !contactPerson || !phoneNumber || !formData.city || !neighborhood || !email) {
            toast.error("Veuillez remplir tous les champs obligatoires");
            return;
        }

        const frequencyLabel = isSub
            ? (frequencies.find(f => f.value === formData.subFrequency)?.label ? `Abonnement (${frequencies.find(f => f.value === formData.subFrequency)?.label})` : "Abonnement")
            : "Une fois";

        const bookingData = {
            ...formData,
            entityName,
            contactPerson,
            email,
            neighborhood,
            changeRepereNotes,
            phonePrefix,
            whatsappPrefix,
            frequencyLabel,
            phoneNumber: formatPhoneWithPrefix(phonePrefix, phoneNumber),
            whatsappNumber: formData.useWhatsappForPhone
                ? formatPhoneWithPrefix(phonePrefix, phoneNumber)
                : formatPhoneWithPrefix(whatsappPrefix, whatsappNumber),
            promoCodeId: promoCode ? promoCode.id : undefined,
            promoCodeInput: promoCode ? promoCode.code : undefined,
            is_subscription: isSub,
            frequence: isSub ? (formData.subFrequency || '2foisParSemaine') : 'oneshot',
            jours_passage: isSub ? formData.joursPassage : [],
            date_debut: dateEffective,
            date_premiere_intervention: dateEffective,
            prorata_actif: false,
            montant_prorata: null,
            tarif_mensuel_standard: null,
            nb_passages_mois_1: isSub ? (prorataInfo?.passagesRestants || 0) : 0,
            nb_passages_theoriques: isSub ? (prorataInfo?.passagesTheoriques || 0) : 0,
            schedulingDate: dateEffective
        };

        setCustomerName(contactPerson);

        setIsSubmitting(true);
        try {
            const result = await sendBookingEmail("Placement & Gestion de Propreté", bookingData, "Sur devis", true);

            if (result.success) {
                setShowConfirmation(true);
            } else {
                if (result.emailSent) {
                    setShowConfirmation(true);
                } else {
                    setShowConfirmation(true);
                }
            }
        } catch (error) {
            console.error(error);
            toast.error("Une erreur est survenue lors de l'envoi de votre demande.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCloseConfirmation = (open: boolean) => {
        setShowConfirmation(open);
        if (!open) {
            setWasValidated(false);
            setFormData(INITIAL_FORM_DATA);
            router.push(window.location.pathname + "/merci");
        }
    };

    const incrementPeople = () => setFormData({ ...formData, numberOfPeople: formData.numberOfPeople + 1 });
    const decrementPeople = () => setFormData({ ...formData, numberOfPeople: Math.max(1, formData.numberOfPeople - 1) });

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header />

            <main className="flex-1 flex flex-col bg-[hsl(var(--primary)/0.05)]" style={{ "--primary": SERVICE_COLORS.PLACEMENT.hsl } as React.CSSProperties}>
                <ServiceHeroSection
                    title="Placement & Gestion de Propreté pour Entreprises"
                    isCollapsible={false}
                    description="Des solutions sur mesure pour l'entretien de vos locaux. Choisissez entre notre offre flexible pour garder le contrôle ou notre offre premium pour une gestion à 360° sans soucis."
                    image={serviceMenagePonctuel.src}
                    primaryColor={SERVICE_COLORS.PLACEMENT.hex}
                    faqs={[
                        {
                            question: "Quelle est la différence entre le service \"Flexible\" et \"Premium 360\" ?",
                            answer: "Notre offre s'adapte à votre niveau de délégation. Avec le service Flexible, nous sécurisons toute la partie RH (contrats, paie) mais vous gardez le contrôle opérationnel en pilotant les tâches de l'intervenante sur site. Avec l'offre Premium 360, c'est une solution clé en main : nous pilotons la prestation de A à Z (produits, matériel, méthodes, supervision) avec une obligation de résultat pour que vous n'ayez plus rien à gérer."
                        },
                        {
                            question: "Qui gère l'administratif, les contrats et la paie du personnel ?",
                            answer: "C'est la grande force de l'externalisation. Agence Ménage prend en charge l'intégralité du \"back-office\". Vous bénéficiez d'une solution avec zéro gestion RH de votre côté (plus de contrats à rédiger, de fiches de paie ou de suivi administratif), ce qui simplifie considérablement votre gestion interne avec un budget clair."
                        },
                        {
                            question: "Que se passe-t-il en cas d'absence, de maladie ou de congé de l'intervenante ?",
                            answer: "La continuité de service est notre engagement numéro un. En cas de départ, d'insatisfaction ou d'absence imprévue, nous organisons immédiatement un remplacement. Dans le cadre de notre offre Premium 360, nous garantissons même ce remplacement le jour même (SLA) pour qu'il n'y ait absolument aucun impact sur votre activité."
                        },
                        {
                            question: "Comment la qualité du nettoyage est-elle contrôlée au quotidien ?",
                            answer: "Si vous optez pour la gestion Premium 360, vous n'achetez pas \"du ménage\" mais un standard de propreté garanti. La qualité est mesurée en continu grâce à la mise en place d'une supervision sur place, de check-lists strictes, d'inspections régulières et d'un reporting simple qui vous est adressé. De plus, nous garantissons une réactivité de traitement sous 24h au moindre retour de votre part."
                        }
                    ]}
                />

                <section className="py-16 container px-6">
                    <div className="grid md:grid-cols-2 gap-12 mb-16 px-4">
                        {/* Flexible Service */}
                        <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-yellow-100 flex flex-col h-full">
                            <h2 className="text-2xl font-black text-primary mb-6 uppercase border-b pb-4">Service ménage flexible :</h2>
                            <div className="space-y-4 text-slate-700 flex-1">
                                <p className="font-bold">Vous gardez la main sur l’organisation. Nous sécurisons toute la partie RH.</p>
                                <p className="text-sm leading-relaxed">
                                    Nous mettons à votre disposition une intervenante de ménage dédiée, aux horaires et au rythme qui conviennent à votre activité. Vos équipes pilotent les priorités sur site (zones, tâches, horaires), tandis qu’Agence Ménage prend en charge l’ensemble du “back-office” : administratif, paie, suivi et gestion des imprévus.
                                </p>
                                <div className="space-y-2 pt-4">
                                    <p className="font-bold text-sm uppercase text-primary">Ce que vous obtenez :</p>
                                    <ul className="list-disc pl-5 text-sm space-y-1">
                                        <li>Zéro gestion RH (contrats, paie, suivi administratif)</li>
                                        <li>Stabilité & continuité : remplacement organisé en cas de départ ou d’insatisfaction</li>
                                        <li>Flexibilité : planning adapté à vos contraintes (matin, soir, week-end)</li>
                                        <li>Budget clair : une solution simple, sans complexité interne</li>
                                    </ul>
                                </div>
                            </div>
                            <div className="mt-auto pt-8">
                                <div className="bg-primary/20 p-6 rounded-2xl shadow-sm text-center">
                                    <p className="text-base font-bold text-black leading-relaxed">
                                        Idéal pour les entreprises qui veulent garder le contrôle opérationnel, tout en externalisant la gestion du personnel.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Premium Service */}
                        <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-primary/20 flex flex-col h-full ring-2 ring-primary/20">
                            <h2 className="text-2xl font-black text-primary mb-6 uppercase border-b pb-4">Service ménage Premium - gestion 360</h2>
                            <div className="space-y-4 text-slate-700 flex-1">
                                <p className="font-bold">Vous n’achetez pas “du ménage”. Vous achetez un standard de propreté garanti.</p>
                                <p className="text-sm leading-relaxed">
                                    Avec notre offre clé en main, nous pilotons la prestation de A à Z : dimensionnement des équipes, organisation, méthodes, produits, matériel et, selon la taille du dispositif, supervision sur place. Votre entreprise n’a rien à gérer : vous bénéficiez d’un service encadré, mesuré, et stable.
                                </p>
                                <div className="space-y-2 pt-4">
                                    <p className="font-bold text-sm uppercase text-primary">Nos engagements (SLA) :</p>
                                    <ul className="list-disc pl-5 text-sm space-y-1">
                                        <li>Continuité garantie : en cas d’absence, remplacement le jour même</li>
                                        <li>Contrôle qualité : check-lists, inspections et plan d'actions correctives</li>
                                        <li>Réactivité : traitement des réclamations sous 24h avec actions concrètes</li>
                                    </ul>
                                </div>
                                <div className="space-y-2 pt-4">
                                    <p className="font-bold text-sm uppercase text-primary">Ce que vous obtenez :</p>
                                    <ul className="list-disc pl-5 text-sm space-y-1">
                                        <li>Un plan de nettoyage sur mesure (zones critiques, sanitaires, open space...)</li>
                                        <li>Équipes dédiées + supervision (selon volumes)</li>
                                        <li>Reporting simple : suivi régulier, qualité mesurée</li>
                                        <li>Résultat constant, sans impact sur votre activité</li>
                                    </ul>
                                </div>
                            </div>
                            <div className="mt-auto pt-8">
                                <div className="bg-primary/40 p-6 rounded-2xl shadow-sm text-center">
                                    <p className="text-base font-bold text-black leading-relaxed">
                                        Idéal pour les entreprises qui veulent un service premium, sans gestion interne, avec une obligation de résultat.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center mb-16">
                        <Button
                            onClick={scrollToForm}
                            className="bg-primary hover:bg-primary/90 text-slate-900 px-8 py-4 text-base font-bold rounded-full shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 h-auto"
                        >
                            Contactez-nous
                        </Button>
                    </div>

                    {showForm && (
                        <div
                            ref={formRef}
                            className="py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out fill-mode-both"
                        >
                            <div className="max-w-5xl mx-auto">
                                <div className="bg-primary/5 rounded-lg p-6 text-center mb-8 border border-primary/20">
                                    <h2 className="text-2xl font-bold text-primary mb-2 uppercase tracking-wide">
                                        FORMULAIRE DE RESERVATION
                                    </h2>
                                </div>

                                <form id="booking-form" onSubmit={handleSubmit} noValidate className={`flex flex-col lg:grid lg:grid-cols-3 gap-8 ${wasValidated ? 'was-validated' : ''}`}>
                                    {/* Summary Column */}
                                    <div className="lg:col-span-1 lg:order-last sticky-reservation-summary-container">
                                        <div className="lg:sticky lg:top-24 space-y-6">
                                            <div className="bg-white rounded-lg border border-primary/20 shadow-sm p-6 space-y-4 relative">
                                                <h3 className="text-xl font-bold text-primary border-b border-primary/10 pb-2 text-center">
                                                    Ma Réservation
                                                </h3>
                                                <div className="space-y-3">
                                                    <div className="flex justify-between gap-4 border-b border-slate-50 pb-2">
                                                        <span className="text-muted-foreground text-sm">Service:</span>
                                                        <span className="font-bold text-right text-primary text-sm">Placement & Gestion</span>
                                                    </div>

                                                    {/* Detailed info - hidden on mobile when collapsed */}
                                                    <div className={`space-y-3 ${!isSummaryExpanded ? 'max-lg:hidden' : ''}`}>
                                                        <div className="flex justify-between gap-4">
                                                            <span className="text-muted-foreground text-sm">Offre:</span>
                                                            <span className="font-medium text-right text-slate-700 text-sm capitalize">{formData.serviceType}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4">
                                                            <span className="text-muted-foreground text-sm">Structure:</span>
                                                            <span className="font-medium text-right text-slate-700 text-sm capitalize">{formData.structureType}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4">
                                                            <span className="text-muted-foreground text-sm">Fréquence:</span>
                                                            <span className="font-medium text-right text-slate-700 text-xs">
                                                                {formData.frequency === 'subscription' ? 'Abonnement' : 'Une fois'}
                                                            </span>
                                                        </div>
                                                        {formData.frequency === "subscription" && formData.joursPassage.length > 0 && (
                                                            <>
                                                                <div className="flex justify-between gap-4 border-t border-primary/10 pt-2 text-xs">
                                                                    <span className="text-muted-foreground text-sm">Jours:</span>
                                                                    <span className="font-medium text-right text-primary font-bold">
                                                                        {formData.joursPassage.map(j => j.jour.slice(0, 3).toUpperCase()).join(', ')}
                                                                    </span>
                                                                </div>
                                                                {prorataInfo && prorataInfo.passagesTheoriques > 0 && (
                                                                    <div className="flex justify-between gap-4 text-xs">
                                                                        <span className="text-muted-foreground text-sm">Interventions :</span>
                                                                        <span className="font-bold text-right text-slate-700">
                                                                            {prorataInfo.passagesTheoriques} interventions / mois
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                        <div className="flex justify-between gap-4">
                                                            <span className="text-muted-foreground text-sm">Personnel:</span>
                                                            <span className="font-medium text-right text-slate-700 text-sm">{formData.numberOfPeople} Pers.</span>
                                                        </div>
                                                        {formData.frequency === "oneshot" && (
                                                            <>
                                                                <div className="flex justify-between gap-4">
                                                                    <span className="text-muted-foreground text-sm">Date:</span>
                                                                    <span className="font-medium text-right text-slate-700 text-sm">{formData.schedulingDate || "Non définie"}</span>
                                                                </div>
                                                                <div className="flex justify-between gap-4">
                                                                    <span className="text-muted-foreground text-sm">Heure:</span>
                                                                    <span className="font-medium text-right text-slate-700 text-sm">
                                                                        {formData.schedulingType === "fixed" ? formData.fixedTime : (formData.schedulingTime === "morning" ? "Le matin" : "L'après midi")}
                                                                    </span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="pt-4 border-t border-primary/20 space-y-3">
                                                    {formData.frequency === "subscription" && prorataInfo && (prorataInfo.passagesTheoriques > 0 || prorataInfo.passagesRestants > 0) && (
                                                        <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-200 space-y-1.5">
                                                            <div className="flex justify-between items-baseline text-xs text-amber-900 font-bold">
                                                                <span>
                                                                    {prorataInfo.prorataActive ? "Prorata 1er mois" : "1er mois"} ({prorataInfo.passagesRestants || prorataInfo.passagesTheoriques} intervention{(prorataInfo.passagesRestants || prorataInfo.passagesTheoriques) > 1 ? 's' : ''}) :
                                                                </span>
                                                                <span className="font-extrabold text-amber-900">Sur devis</span>
                                                            </div>
                                                            <div className="flex justify-between items-baseline text-[11px] text-amber-800 font-medium pt-1 border-t border-amber-200/60">
                                                                <span>À partir du 2ᵉ mois ({prorataInfo.passagesTheoriques} intervention{prorataInfo.passagesTheoriques > 1 ? 's' : ''}) :</span>
                                                                <span className="font-bold text-amber-900 text-right">Sur devis</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                    {promoCode && (
                                                        <div className="flex justify-between text-emerald-600 font-medium mb-2 text-sm">
                                                            <span>Code promo :</span>
                                                            <span className="font-bold">{promoCode.code}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between items-center bg-primary/5 p-3 rounded-lg border border-primary/10">
                                                        <span className="text-xs font-bold text-primary uppercase tracking-wider">Prix HT</span>
                                                        <span className="text-lg font-black text-primary">SUR DEVIS</span>
                                                    </div>
                                                </div>

                                                {/* Toggle Button for Mobile */}
                                                <button
                                                    type="button"
                                                    onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                                                    className="lg:hidden absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-slate-800 flex items-center justify-center shadow-lg border-2 border-white z-20 hover:bg-primary/90 transition-transform active:scale-90"
                                                >
                                                    {isSummaryExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Form Fields Column */}
                                    <div className="lg:col-span-2 space-y-8">
                                        <div className="bg-white rounded-2xl p-4 md:p-8 border shadow-sm space-y-10">

                                            {/* Service Type Selection */}
                                            <div className="space-y-4">
                                                <h3 className="text-lg font-bold bg-primary/10 text-primary p-3 rounded-lg text-center uppercase border border-primary/20">
                                                    Type de service
                                                </h3>
                                                <RadioGroup
                                                    value={formData.serviceType}
                                                    onValueChange={(value) => setFormData({ ...formData, serviceType: value })}
                                                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                                                >
                                                    <div className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${formData.serviceType === "flexible" ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-primary/20'}`}>
                                                        <RadioGroupItem value="flexible" id="serv-flexible" className="border-primary text-primary" />
                                                        <Label htmlFor="serv-flexible" className="font-bold text-sm text-slate-700 cursor-pointer">Service ménage flexible</Label>
                                                    </div>
                                                    <div className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${formData.serviceType === "premium" ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-primary/20'}`}>
                                                        <RadioGroupItem value="premium" id="serv-premium" className="border-primary text-primary" />
                                                        <Label htmlFor={`serv-premium`} className="font-bold text-sm text-slate-700 cursor-pointer">Service ménage Premium</Label>
                                                    </div>
                                                </RadioGroup>
                                            </div>

                                            {/* Structure Type Selection */}
                                            <div className="space-y-4">
                                                <h3 className="text-lg font-bold bg-primary/10 text-primary p-3 rounded-lg text-center uppercase border border-primary/20">
                                                    Type de structure
                                                </h3>
                                                <div className="p-4 bg-muted/20 rounded-xl border border-muted">
                                                    <RadioGroup
                                                        value={formData.structureType}
                                                        onValueChange={(value) => setFormData({ ...formData, structureType: value })}
                                                        className="grid grid-cols-2 md:grid-cols-4 gap-4"
                                                    >
                                                        {[
                                                            "Bureaux", "Magasin/Boutique", "Restaurant/Café", "Clinique",
                                                            "Hôpital", "Hôtel", "Riad", "Immeuble/Résidence/Luxe", "Entrepôt"
                                                        ].map((type) => (
                                                            <div key={type} className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all cursor-pointer group ${formData.structureType === type.toLowerCase() ? 'border-primary bg-white ring-2 ring-primary/10' : 'border-transparent bg-white/50 hover:bg-white'}`}>
                                                                <RadioGroupItem value={type.toLowerCase()} id={`struct-${type}`} className="mb-2 border-primary text-primary" />
                                                                <Label htmlFor={`struct-${type}`} className="font-bold text-[10px] text-slate-700 text-center leading-tight cursor-pointer">{type}</Label>
                                                            </div>
                                                        ))}
                                                    </RadioGroup>
                                                </div>
                                            </div>

                                            {/* Frequency Section */}
                                            <div className="space-y-4">
                                                <h3 className="text-lg font-bold bg-primary/10 text-primary p-3 rounded-lg text-center uppercase border border-primary/20">
                                                    Formule : Ponctuelle ou Abonnement ?
                                                </h3>
                                                <div className="p-4 bg-muted/20 rounded-xl space-y-4">
                                                    {formData.frequency === "oneshot" && (
                                                        <div className="max-w-xl mx-auto px-2 py-1 text-red-500 font-semibold text-xs sm:text-sm md:text-base space-y-1">
                                                            <p className="font-bold text-red-500 text-sm sm:text-base mb-1.5">
                                                                Pourquoi choisir un abonnement ?
                                                            </p>
                                                            <p className="flex items-start gap-2">
                                                                <span className="select-none font-bold">•</span>
                                                                <span>Vos interventions sont planifiées à l&apos;avance.</span>
                                                            </p>
                                                            <p className="flex items-start gap-2">
                                                                <span className="select-none font-bold">•</span>
                                                                <span>Vous avez le même profil planifié pour toutes les interventions.</span>
                                                            </p>
                                                            <p className="flex items-start gap-2">
                                                                <span className="select-none font-bold">•</span>
                                                                <span>Vous bénéficiez d&apos;un tarif réduit grâce à l&apos;abonnement.</span>
                                                            </p>
                                                        </div>
                                                    )}
                                                    <div className="flex bg-slate-100 p-1.5 rounded-full w-full max-w-md mx-auto">
                                                        <button
                                                            type="button"
                                                            className={`flex-1 py-2 px-4 rounded-full text-sm font-bold transition-all ${formData.frequency === "oneshot"
                                                                ? "bg-primary text-slate-800 shadow-sm"
                                                                : "text-slate-500 hover:text-primary"
                                                                }`}
                                                            onClick={() => setFormData({ ...formData, frequency: "oneshot", subFrequency: "" })}
                                                        >
                                                            Une fois
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`flex-1 py-2 px-4 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${formData.frequency === "subscription"
                                                                ? "bg-primary text-slate-800 shadow-sm"
                                                                : "text-slate-500 hover:text-primary"
                                                            }`}
                                                            onClick={() => setFormData({
                                                                ...formData,
                                                                frequency: "subscription",
                                                                subFrequency: formData.subFrequency || "2foisParSemaine"
                                                            })}
                                                        >
                                                            <span>Abonnement</span>
                                                            <span className="text-[10px] bg-amber-400 text-amber-950 font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap">
                                                                jusqu&apos;à -25%
                                                            </span>
                                                        </button>
                                                    </div>
                                                    {formData.frequency === "subscription" && (
                                                        <div className="pt-2">
                                                            <SubscriptionScheduler
                                                                subFrequency={formData.subFrequency || "2foisParSemaine"}
                                                                onFrequencyChange={(val, label) => setFormData(prev => ({ ...prev, subFrequency: val }))}
                                                                joursPassage={formData.joursPassage}
                                                                onJoursPassageChange={(jours) => setFormData(prev => ({ ...prev, joursPassage: jours }))}
                                                                startDate={formData.schedulingDate}
                                                                onStartDateChange={(date) => setFormData(prev => ({ ...prev, schedulingDate: date }))}
                                                                durationHours={8}
                                                                baseMonthlyPrice={0}
                                                                onProrataCalculated={(info) => setProrataInfo(info)}
                                                                isEntreprise={true}
                                                                serviceName="placement"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Resources Section */}
                                            <div className="space-y-4">
                                                <h3 className="text-lg font-bold bg-primary/10 text-primary p-3 rounded-lg text-center uppercase border border-primary/20">
                                                    Nombre de personne
                                                </h3>
                                                <div className="flex items-center justify-center gap-10 p-4 bg-slate-50 rounded-xl">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-10 w-10 rounded-full bg-slate-200 text-primary hover:bg-slate-300 shadow-sm"
                                                        onClick={decrementPeople}
                                                    >
                                                        <span className="text-2xl">-</span>
                                                    </Button>
                                                    <div className="flex flex-col items-center">
                                                        <span className="text-3xl font-black text-primary leading-none">
                                                            {formData.numberOfPeople}
                                                        </span>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-10 w-10 rounded-full bg-slate-200 text-primary hover:bg-slate-300 shadow-sm"
                                                        onClick={incrementPeople}
                                                    >
                                                        <span className="text-2xl">+</span>
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Business Info Section */}
                                            <div className="space-y-6">
                                                <h3 className="text-lg font-bold bg-primary/10 text-primary p-3 rounded-lg text-center uppercase border border-primary/20">
                                                    Les informations
                                                </h3>
                                                <p className="text-xs font-bold text-center text-slate-500 uppercase tracking-wider">
                                                    Un chargé de clientèle prendra contact avec vous dans les plus brefs délais.
                                                </p>
                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-black text-slate-500 uppercase">Nom de l'entreprise*</Label>
                                                        <Input
                                                            placeholder="Votre société"
                                                            ref={entityNameRef}
                                                            required
                                                            className="bg-white border-slate-200 focus:border-primary h-10"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-black text-slate-500 uppercase">Personne à contacter*</Label>
                                                        <Input
                                                            placeholder="Nom complet"
                                                            ref={contactPersonRef}
                                                            required
                                                            className="bg-white border-slate-200 focus:border-primary h-10"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-black text-slate-500 uppercase">Téléphone*</Label>
                                                        <div className="space-y-3">
                                                            <div className="flex gap-2">
                                                                <PhonePrefixSelect
                                                                    ref={phonePrefixRef}
                                                                    defaultValue="+212"
                                                                    className="h-10 border-slate-300"
                                                                />
                                                                <Input
                                                                    type="tel"
                                                                    inputMode="tel"
                                                                    autoComplete="tel-national"
                                                                    placeholder="6 00 00 00 00"
                                                                    ref={phoneNumberRef}
                                                                    required
                                                                    className="h-10 flex-1"
                                                                />
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <Checkbox
                                                                    id="useWhatsapp"
                                                                    checked={formData.useWhatsappForPhone}
                                                                    onCheckedChange={(checked) => {
                                                                        setFormData(prev => ({ ...prev, useWhatsappForPhone: !!checked }));
                                                                    }}
                                                                    className="data-[state=checked]:bg-primary border-primary"
                                                                />
                                                                <label
                                                                    htmlFor="useWhatsapp"
                                                                    className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-600"
                                                                >
                                                                    Utilisez-vous ce numéro pour WhatsApp ?
                                                                </label>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-black text-slate-500 uppercase">WhatsApp</Label>
                                                        <div className="flex gap-2">
                                                            <PhonePrefixSelect
                                                                ref={whatsappPrefixRef}
                                                                defaultValue="+212"
                                                                className="h-10 border-slate-300 text-xs"
                                                                disabled={formData.useWhatsappForPhone}
                                                                ariaLabel="Indicatif WhatsApp du pays"
                                                            />
                                                            <Input
                                                                type="tel"
                                                                inputMode="tel"
                                                                autoComplete="tel-national"
                                                                placeholder="6 00 00 00 00"
                                                                ref={whatsappNumberRef}
                                                                className="h-10 flex-1"
                                                                disabled={formData.useWhatsappForPhone}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="md:col-span-2 space-y-2">
                                                        <Label className="text-xs font-black text-slate-500 uppercase">Email*</Label>
                                                        <Input
                                                            type="email"
                                                            placeholder="votre@email.com"
                                                            ref={emailRef}
                                                            required
                                                            className="bg-white border-slate-200 focus:border-primary h-10"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Planning */}
                                            {formData.frequency === "oneshot" && (
                                                <div className="space-y-4">
                                                    <h3 className="text-lg font-bold bg-primary/10 text-primary p-3 rounded-lg text-center uppercase border border-primary/20">
                                                        Planning pour votre demande
                                                    </h3>
                                                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                                            {/* Column 1: Fixed Time */}
                                                            <div className="space-y-3">
                                                                <div className="flex items-center space-x-2.5">
                                                                    <input
                                                                        type="radio"
                                                                        id="fixed"
                                                                        name="schedulingType"
                                                                        checked={formData.schedulingType === "fixed"}
                                                                        onChange={() => setFormData({ ...formData, schedulingType: "fixed" })}
                                                                        className="w-4 h-4 text-primary focus:ring-primary border-slate-300"
                                                                    />
                                                                    <label htmlFor="fixed" className="font-bold text-slate-700 text-sm cursor-pointer">
                                                                        Je souhaite une heure fixe
                                                                    </label>
                                                                </div>
                                                                <Input
                                                                    type="time"
                                                                    required
                                                                    value={formData.fixedTime}
                                                                    onChange={(e) => setFormData({ ...formData, fixedTime: e.target.value })}
                                                                    disabled={formData.schedulingType !== "fixed"}
                                                                    className="w-full max-w-[160px] text-center text-lg font-bold h-11 border-slate-300 rounded-xl"
                                                                />
                                                            </div>

                                                            {/* Column 2: Flexible */}
                                                            <div className="space-y-3">
                                                                <div className="flex items-center space-x-2.5">
                                                                    <input
                                                                        type="radio"
                                                                        id="flexible"
                                                                        name="schedulingType"
                                                                        checked={formData.schedulingType === "flexible"}
                                                                        onChange={() => setFormData({ ...formData, schedulingType: "flexible" })}
                                                                        className="w-4 h-4 text-primary focus:ring-primary border-slate-300"
                                                                    />
                                                                    <label htmlFor="flexible" className="font-bold text-slate-700 text-sm cursor-pointer">
                                                                        Je suis flexible
                                                                    </label>
                                                                </div>
                                                                <RadioGroup
                                                                    value={formData.schedulingTime}
                                                                    onValueChange={(value) => setFormData({ ...formData, schedulingTime: value })}
                                                                    disabled={formData.schedulingType !== "flexible"}
                                                                    className="space-y-2 pl-6"
                                                                >
                                                                    <div className="flex items-center space-x-2.5">
                                                                        <RadioGroupItem value="morning" id="morning" className="border-primary text-primary" />
                                                                        <label htmlFor="morning" className="text-sm font-medium text-slate-700 cursor-pointer">
                                                                            Le matin
                                                                        </label>
                                                                    </div>
                                                                    <div className="flex items-center space-x-2.5">
                                                                        <RadioGroupItem value="afternoon" id="afternoon" className="border-primary text-primary" />
                                                                        <label htmlFor="afternoon" className="text-sm font-medium text-slate-700 cursor-pointer">
                                                                            L'après midi
                                                                        </label>
                                                                    </div>
                                                                </RadioGroup>
                                                            </div>

                                                            {/* Column 3: Date */}
                                                            <div className="space-y-3">
                                                                <div className="font-bold text-slate-700 text-sm">Date</div>
                                                                <Input
                                                                    type="date"
                                                                    required
                                                                    value={formData.schedulingDate}
                                                                    onChange={(e) => setFormData({ ...formData, schedulingDate: e.target.value })}
                                                                    className="w-full border-slate-300 rounded-xl h-11 text-slate-700 font-medium"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Location Section */}
                                            <div className="space-y-4">
                                                <h3 className="text-lg font-bold bg-primary/10 text-primary p-3 rounded-lg text-center uppercase border border-primary/20">
                                                    Où aura lieu votre ménage ?
                                                </h3>
                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <Label className="text-xs font-bold text-slate-400">Ville</Label>
                                                <Select
                                                    value={formData.city}
                                                    onValueChange={(value) => {
                                                        setFormData({ ...formData, city: value });
                                                        if (neighborhoodRef.current) neighborhoodRef.current.value = "";
                                                    }}
                                                >
                                                    <SelectTrigger className="border-slate-300">
                                                        <SelectValue placeholder="Sélectionner une ville" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {CITIES.map((c) => (
                                                            <SelectItem key={c} value={c}>
                                                                {c}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-primary uppercase ml-1">Quartier</Label>
                                                        <Input
                                                            placeholder="Votre quartier"
                                                            ref={neighborhoodRef}
                                                            className="bg-white"
                                                        />
                                                    </div>
                                                </div>
                                        <div className="flex items-start gap-3 p-3 mt-4 mb-4 bg-orange-50 border border-orange-100 rounded-xl shadow-sm">
                                            <div className="mt-0.5 text-orange-500 flex-shrink-0">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <circle cx="12" cy="12" r="10" />
                                                    <line x1="12" y1="8" x2="12" y2="12" />
                                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                                </svg>
                                            </div>
                                            <p className="text-xs font-medium text-orange-800 leading-relaxed">
                                                Si vous êtes dans les zones <span className="font-bold">Bouskoura, Dar Bouazza, Mansouria, Almaz, Sidi Rahal, Benslimane, Mohammédia, Ville Verte...</span> un supplément de <span className="font-bold whitespace-nowrap px-1 bg-orange-200/50 rounded-md text-orange-700">50 MAD par intervenant et par passage</span> vous sera facturé pour faciliter le déplacement.
                                            </p>
                                        </div>
                                                <Textarea
                                                    placeholder="Champs de repère (Mosquée, École...)"
                                                    required
                                                    ref={changeRepereNotesRef}
                                                    className="bg-white h-20 resize-none"
                                                />
                                            </div>

                                            <PromoCodeInput
                                                segment="entreprise"
                                                service="placement"
                                                onApplyPromo={setPromoCode}
                                                getPhoneNumber={() => formatPhoneWithPrefix(phonePrefixRef.current?.value || '+212', phoneNumberRef.current?.value || '')}
                                            />

                                            <div className="flex justify-center pt-8">
                                                <Button
                                                    type="submit"
                                                    disabled={isSubmitting}
                                                    className="bg-primary hover:bg-primary/90 text-slate-800 px-8 py-4 text-base font-bold shadow-lg shadow-primary/20 h-auto rounded-full w-full md:w-auto md:min-w-[260px] transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                                                >
                                                    {isSubmitting ? (
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-4 h-4 border-2 border-slate-800/30 border-t-slate-800 rounded-full animate-spin" />
                                                            Envoi en cours...
                                                        </div>
                                                    ) : (
                                                        "Demander un devis"
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </section>
            </main>
            <OtherServices type="entreprise" currentServiceUrl="/services/entreprise/placement" />

            <Footer />

            <Dialog open={showConfirmation} onOpenChange={handleCloseConfirmation}>
                <DialogContent className="sm:max-w-md bg-white border-primary/20">
                    <DialogHeader>
                        <DialogTitle className="text-primary text-2xl font-bold">Confirmation</DialogTitle>
                        <DialogDescription className="text-slate-700 text-lg mt-4 leading-relaxed whitespace-pre-line">
                            {getConfirmationMessage(customerName, true)}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-6">
                        <Button
                            onClick={() => handleCloseConfirmation(false)}
                            className="bg-primary hover:bg-primary/90 text-slate-800 rounded-full px-8"
                        >
                            Fermer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
