"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SERVICE_COLORS } from "@/constants/service-colors";
import { ChevronDown, ChevronUp, ArrowLeft } from "lucide-react";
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
import PromoCodeInput from "@/components/PromoCodeInput";
import { PhonePrefixSelect, type PhonePrefixHandle, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import { getConfirmationMessage } from "@/lib/whatsapp";
import { sendBookingEmail } from "@/lib/email";
import { useJoursFeries } from "@/hooks/useJoursFeries";
import { HolidayNotice } from "@/components/booking/HolidayNotice";
import "@/styles/sticky-summary.css";
import { FREQUENCES } from "@/app/frequences";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { CASABLANCA_NEIGHBORHOODS, DEFAULT_CITY, CITIES, SURCHARGE_CITIES, NEIGHBORHOODS_BY_CITY } from "@/constants/locations";

// New assets
import gardeMaladeHero from "@/assets/service-garde-malade.webp";
import handsCare from "@/assets/hands-care.webp";
import caregiverVisit from "@/assets/caregiver-visit.webp";
import { SubscriptionScheduler, JourPassage, ProrataInfo } from "@/components/booking/SubscriptionScheduler";

const INITIAL_FORM_DATA = {
    frequency: "oneshot",
    subFrequency: "2foisParSemaine",
    joursPassage: [
        { jour: 'lundi', heure_debut: '09:00', heure_fin: '17:00' },
        { jour: 'jeudi', heure_debut: '09:00', heure_fin: '17:00' }
    ] as JourPassage[],
    duration: 24,
    numberOfPeople: 1,
    careLocation: "domicile",
    careAddress: "",
    city: DEFAULT_CITY,
    neighborhood: "",
    patientAge: "",
    patientGender: "",
    mobility: "",
    healthIssues: "",
    schedulingTime: "morning",
    schedulingDate: "",
    schedulingType: "flexible",
    fixedTime: "14:00",
    numberOfDays: 1,
    additionalNotes: "",
    phoneNumber: "",
    phonePrefix: "+212",
    useWhatsappForPhone: true,
    whatsappPrefix: "+212",
    whatsappNumber: "",
    firstName: "",
    lastName: ""
};

export default function GardeMaladeClient() {
    const [showForm, setShowForm] = useState(false);
    const [wasValidated, setWasValidated] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
    const [prorataInfo, setProrataInfo] = useState<ProrataInfo | null>(null);
    const formRef = useRef<HTMLDivElement>(null);

    const [formData, setFormData] = useState(INITIAL_FORM_DATA);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [customerName, setCustomerName] = useState("");
    const [promoCode, setPromoCode] = useState<any>(null);
    const { data: holidays = [] } = useJoursFeries();
    const router = useRouter();

    // Champs texte non-contrôlés (lus au submit) pour éviter de re-rendre tout
    // le formulaire à chaque frappe (optimisation INP).
    const firstNameRef = useRef<HTMLInputElement>(null);
    const lastNameRef = useRef<HTMLInputElement>(null);
    const phonePrefixRef = useRef<PhonePrefixHandle>(null);
    const phoneNumberRef = useRef<HTMLInputElement>(null);
    const whatsappPrefixRef = useRef<PhonePrefixHandle>(null);
    const whatsappNumberRef = useRef<HTMLInputElement>(null);
    const neighborhoodRef = useRef<HTMLInputElement>(null);
    const patientAgeRef = useRef<HTMLInputElement>(null);
    const careAddressRef = useRef<HTMLTextAreaElement>(null);
    const healthIssuesRef = useRef<HTMLTextAreaElement>(null);
    const additionalNotesRef = useRef<HTMLTextAreaElement>(null);

    const totalPrice = 0;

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

        const firstName = firstNameRef.current?.value.trim() ?? "";
        const lastName = lastNameRef.current?.value.trim() ?? "";
        const phonePrefix = phonePrefixRef.current?.value.trim() || "+212";
        const phoneNumber = phoneNumberRef.current?.value.trim() ?? "";
        const whatsappPrefix = whatsappPrefixRef.current?.value.trim() || "+212";
        const whatsappNumber = whatsappNumberRef.current?.value.trim() ?? "";
        const neighborhood = neighborhoodRef.current?.value.trim() ?? "";
        const patientAge = patientAgeRef.current?.value.trim() ?? "";
        const careAddress = careAddressRef.current?.value.trim() ?? "";
        const healthIssues = healthIssuesRef.current?.value.trim() ?? "";
        const additionalNotes = additionalNotesRef.current?.value.trim() ?? "";

        const isSub = formData.frequency === 'subscription';
        const dateEffective = isSub
            ? (formData.schedulingDate || (typeof window !== 'undefined' ? new Date().toISOString().split('T')[0] : ''))
            : formData.schedulingDate;

        if (!firstName || !lastName || !phoneNumber || !formData.city || !neighborhood || !dateEffective) {
            toast.error("Veuillez remplir tous les champs obligatoires");
            return;
        }

        const frequencyLabel = isSub
            ? (frequencies.find(f => f.value === formData.subFrequency)?.label ? `Abonnement (${frequencies.find(f => f.value === formData.subFrequency)?.label})` : "Abonnement")
            : "Une fois";

        const bookingData = {
            ...formData,
            firstName,
            lastName,
            neighborhood,
            patientAge,
            careAddress,
            healthIssues,
            additionalNotes,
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

        setCustomerName(`${firstName} ${lastName}`);

        const priceValue = "Sur devis";

        setIsSubmitting(true);
        try {
            const result = await sendBookingEmail("Garde Malade", bookingData, priceValue, false);
            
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

    const incrementDays = () => setFormData({ ...formData, numberOfDays: formData.numberOfDays + 1 });
    const decrementDays = () => setFormData({ ...formData, numberOfDays: Math.max(1, formData.numberOfDays - 1) });

    const frequencies = FREQUENCES;

    const getFrequencyLabel = (value: string, subValue: string) => {
        if (value === "oneshot") return "Une fois - Tranche de 24h";
        const freq = frequencies.find(f => f.value === subValue);
        return freq ? `Abonnement - ${freq.label}` : "Abonnement";
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Header />

            <main className="flex-1 flex flex-col bg-[hsl(var(--primary)/0.05)]" style={{ "--primary": SERVICE_COLORS.GARDE_MALADE.hsl } as React.CSSProperties}>
                <ServiceHeroSection
                    title="Auxiliaires de vie / Garde malade"
                    description={`Le service d'auxiliaires de vie / garde malade à domicile à Casablanca et Rabat, proposé par Agence Ménage, met à votre disposition des auxiliaires de vie à domicile expérimentées pour accompagner les patients dans leur quotidien, avec sérieux, discrétion et bienveillance.

Nos auxiliaires de vie assurent une présence 24h/24, 7j/7, selon les besoins en journée, la nuit, ou en continu. Elles interviennent auprès des personnes âgées ou en situation de dépendance.`}
                    image={gardeMaladeHero.src}
                    primaryColor={SERVICE_COLORS.GARDE_MALADE.hex}
                    faqs={[
                        {
                            question: "Quelles sont l'expérience et les qualifications de vos auxiliaires de vie ?",
                            answer: "Confier un proche vulnérable exige une confiance absolue. Toutes nos auxiliaires de vie possèdent une solide expérience sur le terrain avec des références rigoureusement contrôlées. Elles sont qualifiées pour gérer des situations variées, allant de la simple compagnie pour les seniors jusqu'à l'assistance complète pour des pathologies lourdes (Alzheimer, Parkinson, paralysie). De plus, toutes nos intervenantes savent parfaitement lire et écrire, une compétence indispensable pour le bon suivi des prescriptions médicales."
                        },
                        {
                            question: "Quelles tâches exactes prenez-vous en charge au quotidien ?",
                            answer: "Nos gardes malades assurent l'ensemble des gestes essentiels pour le confort de votre proche : aide à la toilette (incluant le change), préparation et aide à la prise des repas, rappel de la prise de médicaments et accompagnement moral. Cependant, notre cadre d'intervention est strictement non médical : nous n'effectuons aucun acte infirmier (administration d'oxygène, prises de sang, soins de plaies ou kinésithérapie)."
                        },
                        {
                            question: "Dois-je m'engager sur une semaine complète ou proposez-vous des interventions courtes ?",
                            answer: "Vous bénéficiez d'une flexibilité totale pour vous adapter à l'état de santé de votre proche. Vous pouvez faire appel à nous pour quelques heures par jour (pour les repas ou les médicaments), pour remplacer votre auxiliaire de vie habituelle pendant son jour de repos, ou pour un besoin temporaire de quelques jours (par exemple, suite à une opération chirurgicale). Vous ne réservez que ce dont vous avez réellement besoin."
                        },
                        {
                            question: "Proposez-vous des gardes de nuit et que se passe-t-il si l'intervenante est absente ?",
                            answer: "La sécurité et le bien-être de vos proches ne s'arrêtent jamais. Nous pouvons intervenir 24h/24 et 7j/7, y compris les jours fériés. Par ailleurs, la continuité des soins est notre priorité absolue : en cas d'indisponibilité imprévue de votre auxiliaire de vie habituelle, nous garantissons son remplacement immédiat par un profil tout aussi expérimenté de notre agence."
                        }
                    ]}
                />

                <section className="bg-primary/5 py-8">
                    <div className="container px-6 relative">
                        <button
                            onClick={() => window.history.back()}
                            className="absolute -top-4 md:-top-8 left-0 xl:-left-4 p-2 hover:bg-primary/10 rounded-full transition-colors text-primary"
                            aria-label="Retour"
                        >
                            <ArrowLeft size={24} />
                        </button>

                        <div className="grid md:grid-cols-2 gap-16 items-center text-left py-12">
                            <div className="space-y-6">
                                <p className="text-xl text-slate-700 leading-relaxed font-bold">
                                    Nos auxiliaires de vie assurent une présence 24h/24, 7j/7, selon les besoins en journée, la nuit, ou en continu. Elles interviennent auprès des personnes âgées, des personnes en situation de dépendance, qu'elles en soient venues suite à une hospitalisation ou nécessitant simplement une présence rassurante à domicile.
                                </p>
                            </div>
                            <div className="flex justify-center">
                                <div className="w-80 h-80 rounded-full overflow-hidden border-[12px] border-white shadow-2xl ring-1 ring-primary/20 relative">
                                    <Image src={handsCare} alt="Mains soin" className="w-full h-full object-cover" />
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-16 items-center text-right py-12">
                            <div className="flex justify-center md:order-first order-last text-left">
                                <div className="w-80 h-80 rounded-[3rem] rotate-6 overflow-hidden border-[12px] border-white shadow-2xl ring-1 ring-primary/20 relative">
                                    <Image src={caregiverVisit} alt="Visite soin" className="w-full h-full object-cover -rotate-6 scale-125" />
                                </div>
                            </div>
                            <div className="space-y-6">
                                <p className="text-xl text-slate-700 leading-relaxed font-bold">
                                    L'objectif est de garantir un cadre de vie confortable et sécurisant, tout en soutenant la famille au quotidien. Nos garde-malades / auxiliaires de vie veillent notamment à l'hygiène au confort, à l'aide à la mobilité et aux soins du corps, ainsi qu'à l'accompagnement dans les gestes de la vie courante. Elles contribuent également au bien-être moral de la personne aidée en créant un climat serein et une écoute active avec les proches.
                                </p>
                            </div>
                        </div>

                        <div className="bg-white/90 p-12 rounded-[3.5rem] shadow-2xl border-4 border-primary/10 max-w-3xl mx-auto relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                            <p className="text-2xl font-black text-primary leading-snug italic mb-4">
                                "Avec Agence Ménage, vous bénéficiez d'un service fiable et humain, dans un environnement familial afin de préserver la qualité de vie du patient et d'apporter de la sérénité à toute la famille."
                            </p>
                            <p className="text-primary/80 font-bold text-lg">Un assistant social et garde-malade vous rappelleront pour valider les points essentiels.</p>
                        </div>

                        <div className="pt-12 text-center">
                            <Button
                                onClick={scrollToForm}
                                className="bg-primary hover:bg-primary/90 text-white px-8 py-4 text-xl font-bold rounded-full shadow-lg transition-all hover:scale-105 active:scale-95 h-auto uppercase"
                            >
                                Contactez-nous
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Reservation Form Container - Opens at the end of the page */}
                {showForm && (
                    <div
                        ref={formRef}
                        className="py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out fill-mode-both"
                    >
                        <div className="container max-w-5xl px-6">
                            <div className="bg-primary/5 rounded-lg p-6 text-center mb-8 border border-primary/20">
                                <h2 className="text-2xl font-bold text-primary mb-2 uppercase tracking-wide">
                                    FORMULAIRE DE RESERVATION
                                </h2>
                            </div>

                            <form onSubmit={handleSubmit} noValidate className={`flex flex-col lg:grid lg:grid-cols-3 gap-8 ${wasValidated ? 'was-validated' : ''}`}>
                                <div className="lg:col-span-1 lg:order-last sticky-reservation-summary-container">
                                    <div className="lg:sticky lg:top-24 space-y-6">
                                        <div className="bg-primary/5 rounded-lg border border-primary/20 shadow-sm p-6 space-y-4">
                                            <h3 className="text-xl font-bold text-primary border-b border-primary/10 pb-2 text-center">
                                                Ma Réservation
                                            </h3>
                                            <div className="space-y-3">
                                                <div className="flex justify-between gap-4 border-b border-primary/5 pb-2">
                                                    <span className="text-muted-foreground transition-all duration-300">Service:</span>
                                                    <span className="font-medium text-right text-primary">Garde Malade</span>
                                                </div>

                                                {/* Detailed info - hidden on mobile when collapsed */}
                                                <div className={`space-y-3 ${!isSummaryExpanded ? 'max-lg:hidden' : ''}`}>
                                                    <div className="flex justify-between gap-4">
                                                        <span className="text-muted-foreground">Fréquence:</span>
                                                        <span className="font-medium text-right text-slate-700 text-sm">
                                                            {formData.frequency === 'subscription' ? 'Abonnement' : 'Une fois'}
                                                        </span>
                                                    </div>
                                                    {formData.frequency === "subscription" && formData.joursPassage.length > 0 && (
                                                        <>
                                                            <div className="flex justify-between gap-4 border-t border-primary/5 pt-2 text-xs">
                                                                <span className="text-muted-foreground">Jours:</span>
                                                                <span className="font-medium text-right text-primary font-bold">
                                                                    {formData.joursPassage.map(j => j.jour.slice(0, 3).toUpperCase()).join(', ')}
                                                                </span>
                                                            </div>
                                                            {prorataInfo && prorataInfo.passagesTheoriques > 0 && (
                                                                <div className="flex justify-between gap-4 text-xs">
                                                                    <span className="text-muted-foreground">Interventions :</span>
                                                                    <span className="font-bold text-right text-slate-700">
                                                                        {prorataInfo.passagesTheoriques} interventions / mois
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                    {formData.frequency === "oneshot" && (
                                                        <div className="flex justify-between gap-4">
                                                            <span className="text-muted-foreground">Jours:</span>
                                                            <span className="font-medium text-right text-slate-700">{formData.numberOfDays}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between gap-4">
                                                        <span className="text-muted-foreground">Personnes:</span>
                                                        <span className="font-medium text-right text-slate-700">{formData.numberOfPeople}</span>
                                                    </div>
                                                    {formData.frequency === "oneshot" && (
                                                        <>
                                                            <div className="flex justify-between gap-4 border-t border-primary/5 pt-2">
                                                                <span className="text-muted-foreground text-sm">Date début:</span>
                                                                <span className="font-medium text-right text-slate-700 text-sm">{formData.schedulingDate || "Non définie"}</span>
                                                            </div>
                                                            <div className="flex justify-between gap-4 border-b border-primary/5 pb-2">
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
                                                    <span className="text-xs font-bold text-primary uppercase tracking-wider">
                                                        Estimation
                                                    </span>
                                                    <span className="text-lg font-black text-primary">
                                                        SUR DEVIS
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Toggle Button for Mobile */}
                                        <button
                                            type="button"
                                            onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                                            className="lg:hidden absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg border-2 border-white z-20 hover:bg-primary/90 transition-transform active:scale-90"
                                        >
                                            {isSummaryExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="lg:col-span-2 space-y-8">
                                    <div className="bg-white rounded-lg p-4 md:p-6 border shadow-sm space-y-10">
                                        {/* Frequency Section */}
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4">
                                                Formule : Ponctuelle ou Abonnement ?
                                            </h3>
                                            <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100 space-y-4">
                                                {formData.frequency === "oneshot" && (
                                                    <div className="max-w-xl mx-auto px-2 py-1 text-red-500 font-semibold text-xs sm:text-sm md:text-base space-y-1">
                                                        <p className="font-bold text-red-500 text-sm sm:text-base mb-1.5">
                                                            Pourquoi choisir un abonnement ?
                                                        </p>
                                                        <p className="flex items-start gap-2">
                                                            <span className="select-none font-bold">•</span>
                                                            <span>Votre accompagnement est planifié à l&apos;avance.</span>
                                                        </p>
                                                        <p className="flex items-start gap-2">
                                                            <span className="select-none font-bold">•</span>
                                                            <span>Vous avez la même intervenante planifiée pour toutes les interventions.</span>
                                                        </p>
                                                        <p className="flex items-start gap-2">
                                                            <span className="select-none font-bold">•</span>
                                                            <span>Vous bénéficiez d&apos;un tarif réduit grâce à l&apos;abonnement.</span>
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="flex bg-slate-100 p-1 rounded-full w-full max-w-md mx-auto">
                                                    <button
                                                        type="button"
                                                        className={`flex-1 py-3 px-6 rounded-full font-bold transition-all text-sm ${formData.frequency === "oneshot"
                                                            ? "bg-primary text-white shadow-sm"
                                                            : "text-slate-500 hover:text-primary"
                                                            }`}
                                                        onClick={() => setFormData({ ...formData, frequency: "oneshot", subFrequency: "" })}
                                                    >
                                                        Une fois
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`flex-1 py-3 px-6 rounded-full font-bold transition-all text-sm flex items-center justify-center gap-1.5 ${formData.frequency === "subscription"
                                                            ? "bg-primary text-white shadow-sm"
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
                                                            serviceName="garde-malade"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* People Section */}
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                                Nombre de personne
                                            </h3>
                                            <div className="flex items-center justify-center gap-8 p-6 bg-slate-50/50 rounded-xl border border-slate-100">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-10 w-10 rounded-full bg-slate-200 text-primary hover:bg-slate-300"
                                                    onClick={decrementPeople}
                                                >
                                                    <span className="text-2xl">-</span>
                                                </Button>
                                                <span className="text-2xl font-bold text-primary min-w-[40px] text-center">
                                                    {formData.numberOfPeople}
                                                </span>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-10 w-10 rounded-full bg-slate-200 text-primary hover:bg-slate-300"
                                                    onClick={incrementPeople}
                                                >
                                                    <span className="text-2xl">+</span>
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Planning Section */}
                                        {formData.frequency === "oneshot" && (
                                            <div className="space-y-6">
                                                <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                                    Planning pour votre demande
                                                </h3>
                                                <div className="p-6 bg-slate-50/50 rounded-xl border border-slate-100">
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
                                                                <label htmlFor="fixed" className="font-extrabold text-slate-800 text-sm cursor-pointer">
                                                                    Je souhaite une heure fixe
                                                                </label>
                                                            </div>
                                                            <Input
                                                                type="time"
                                                                required
                                                                value={formData.fixedTime}
                                                                onChange={(e) => setFormData({ ...formData, fixedTime: e.target.value })}
                                                                disabled={formData.schedulingType !== "fixed"}
                                                                className="w-full max-w-[160px] text-center text-lg font-extrabold h-11 border-slate-200 rounded-xl"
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
                                                                <label htmlFor="flexible" className="font-extrabold text-slate-800 text-sm cursor-pointer">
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
                                                                    <label htmlFor="morning" className="text-sm font-bold text-slate-700 cursor-pointer">
                                                                        Le matin
                                                                    </label>
                                                                </div>
                                                                <div className="flex items-center space-x-2.5">
                                                                    <RadioGroupItem value="afternoon" id="afternoon" className="border-primary text-primary" />
                                                                    <label htmlFor="afternoon" className="text-sm font-bold text-slate-700 cursor-pointer">
                                                                        L'après midi
                                                                    </label>
                                                                </div>
                                                            </RadioGroup>
                                                        </div>

                                                        {/* Column 3: Date */}
                                                        <div className="space-y-3">
                                                            <div className="font-extrabold text-slate-800 text-sm">Date</div>
                                                            <Input
                                                                type="date"
                                                                required
                                                                value={formData.schedulingDate}
                                                                onChange={(e) => setFormData({ ...formData, schedulingDate: e.target.value })}
                                                                className="w-full border-slate-200 rounded-xl h-11 text-slate-700 font-medium"
                                                            />
                                                        </div>
                                                    </div>
                                                    <HolidayNotice dateStr={formData.schedulingDate} holidays={holidays} />

                                                    <div className="pt-6 border-t border-dashed border-slate-300 flex flex-col items-center gap-4">
                                                        <Label className="text-sm font-bold text-slate-600">Nombre de jours</Label>
                                                        <div className="flex items-center gap-6 bg-white px-6 py-2 rounded-full border border-slate-200 shadow-sm transition-all duration-300">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 rounded-full bg-slate-100 text-primary hover:bg-slate-200"
                                                                onClick={decrementDays}
                                                            >-</Button>
                                                            <span className="font-bold text-slate-700 uppercase text-sm">
                                                                {formData.numberOfDays} JOUR(S)
                                                            </span>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 rounded-full bg-slate-100 text-primary hover:bg-slate-200"
                                                                onClick={incrementDays}
                                                            >+</Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Patient Profile Section */}
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                                Profil de la personne aidée
                                            </h3>
                                            <div className="p-6 bg-slate-50/50 rounded-xl border border-slate-100 space-y-8">
                                                <div className="grid md:grid-cols-2 gap-8">
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-bold text-slate-600">Âge :</Label>
                                                        <div className="relative">
                                                            <Input
                                                                placeholder="Âge de la personne"
                                                                ref={patientAgeRef}
                                                                className="pr-12"
                                                            />
                                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">ANS</span>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-bold text-slate-600">Sexe :</Label>
                                                        <RadioGroup
                                                            value={formData.patientGender}
                                                            onValueChange={(value) => setFormData({ ...formData, patientGender: value })}
                                                            className="flex gap-6 pt-2"
                                                        >
                                                            <div className="flex items-center space-x-2">
                                                                <RadioGroupItem value="femme" id="patient-femme" className="border-primary text-primary" />
                                                                <Label htmlFor="patient-femme" className="text-sm font-medium">Femme</Label>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <RadioGroupItem value="homme" id="patient-homme" className="border-primary text-primary" />
                                                                <Label htmlFor="patient-homme" className="text-sm font-medium">Homme</Label>
                                                            </div>
                                                        </RadioGroup>
                                                    </div>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-8">
                                                    <div className="space-y-4">
                                                        <Label className="text-sm font-bold text-slate-600">Mobilité et Type :</Label>
                                                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                                                            <RadioGroup
                                                                value={formData.mobility}
                                                                onValueChange={(value) => setFormData({ ...formData, mobility: value })}
                                                                className="grid grid-cols-1 gap-2"
                                                            >
                                                                {["Adulte", "Personne Agée", "Autonome", "Besoin d'aide", "Alité(e)"].map((mob) => (
                                                                    <div key={mob} className="flex items-center space-x-2">
                                                                        <RadioGroupItem
                                                                            value={mob}
                                                                            id={`mob-${mob}`}
                                                                            className="border-primary text-primary"
                                                                        />
                                                                        <Label htmlFor={`mob-${mob}`} className="text-xs font-medium text-slate-700">{mob}</Label>
                                                                    </div>
                                                                ))}
                                                            </RadioGroup>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-4 flex flex-col">
                                                        <Label className="text-sm font-bold text-slate-600">Pathologie :</Label>
                                                        <Textarea
                                                            required
                                                            ref={healthIssuesRef}
                                                            className="flex-1 min-h-[120px] text-sm resize-none"
                                                            placeholder="Détaillez ici la situation médicale..."
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Additional Notes */}
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                                Autre précision
                                            </h3>
                                            <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                                                <Textarea
                                                    required
                                                    ref={additionalNotesRef}
                                                    className="min-h-[80px] text-sm resize-none"
                                                    placeholder="Ex: besoin d'un auxiliaire de vie homme, barrière de langue, régime particulier..."
                                                />
                                            </div>
                                        </div>

                                        {/* Location Section */}
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                                Lieu de la garde
                                            </h3>
                                            <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                                                <RadioGroup
                                                    value={formData.careLocation}
                                                    onValueChange={(value) => setFormData({ ...formData, careLocation: value })}
                                                    className="grid grid-cols-3 gap-4"
                                                >
                                                    {["Domicile", "Clinique", "Hôpital"].map((location) => (
                                                        <div key={location} className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all cursor-pointer group ${formData.careLocation === location.toLowerCase() ? 'border-primary bg-white' : 'border-transparent bg-white/50 hover:bg-white'}`}>
                                                            <RadioGroupItem value={location.toLowerCase()} id={`garde-${location}`} className="mb-2 border-primary text-primary" />
                                                            <Label htmlFor={`garde-${location}`} className="font-bold text-xs text-slate-700 cursor-pointer">{location}</Label>
                                                        </div>
                                                    ))}
                                                </RadioGroup>
                                            </div>
                                        </div>

                                        {/* Address Section */}
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                                Adresse du lieu de la garde
                                            </h3>
                                            <div className="p-6 bg-slate-50/50 rounded-xl border border-slate-100 space-y-6">
                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-bold text-slate-400">Ville</Label>
                                                <Select
                                                    value={formData.city}
                                                    onValueChange={(value) => setFormData({ ...formData, city: value, neighborhood: "" })}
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
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-bold text-slate-600">Adresse (Quartier)</Label>
                                                        <Input
                                                            placeholder="Votre quartier"
                                                            ref={neighborhoodRef}
                                                            className="border-slate-300 h-10"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-sm font-bold text-slate-600">Champs de repère</Label>
                                                    <Textarea
                                                        placeholder="Donnez-nous des repères visuels proches (Mosquée, École, Pharmacie...)"
                                                        required
                                                        ref={careAddressRef}
                                                        className="min-h-[60px] text-sm resize-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Personal Info Section */}
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                                Mes coordonnées
                                            </h3>
                                            <div className="p-6 bg-slate-50/50 rounded-xl border border-slate-100 space-y-6">
                                                <div className="bg-primary/5 p-4 rounded-lg text-center border border-primary/10">
                                                    <p className="text-primary text-xs font-bold italic">"Un chargé de clientèle prendra contact avec vous dans les plus brefs delais."</p>
                                                </div>
                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-bold text-slate-600">Téléphone*</Label>
                                                        <div className="space-y-3">
                                                            <div className="flex gap-2">
                                                                <PhonePrefixSelect
                                                                    ref={phonePrefixRef}
                                                                    defaultValue="+212"
                                                                    className="h-10 text-xs"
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
                                                        <Label className="text-sm font-bold text-slate-600">WhatsApp*</Label>
                                                        <div className="flex gap-2">
                                                            <PhonePrefixSelect
                                                                ref={whatsappPrefixRef}
                                                                defaultValue="+212"
                                                                className="h-10 text-xs"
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
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-bold text-slate-600">Nom*</Label>
                                                        <Input
                                                            placeholder="Votre nom"
                                                            ref={lastNameRef}
                                                            required
                                                            className="h-10"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-bold text-slate-600">Prénom*</Label>
                                                        <Input
                                                            placeholder="Votre prénom"
                                                            ref={firstNameRef}
                                                            required
                                                            className="h-10"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <PromoCodeInput
                                            segment="particulier"
                                            service="auxiliaires de vie / garde malade"
                                            onApplyPromo={setPromoCode}
                                            getPhoneNumber={() => formatPhoneWithPrefix(phonePrefixRef.current?.value || '+212', phoneNumberRef.current?.value || '')}
                                        />
 
                                        <div className="flex justify-center pt-8">
                                            <Button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="bg-primary hover:bg-primary/90 text-white px-8 py-4 text-base font-bold shadow-lg shadow-primary/20 h-auto rounded-full w-full md:w-auto md:min-w-[260px] transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                                            >
                                                {isSubmitting ? (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
            </main>
            <OtherServices type="particulier" currentServiceUrl="/services/particulier/garde-malade" />

            <Footer />

            <Dialog open={showConfirmation} onOpenChange={handleCloseConfirmation}>
                <DialogContent className="sm:max-w-md bg-white border-primary/20">
                    <DialogHeader>
                        <DialogTitle className="text-primary text-2xl font-bold">Confirmation</DialogTitle>
                        <DialogDescription className="text-slate-700 text-lg mt-4 leading-relaxed whitespace-pre-line">
                            {getConfirmationMessage(customerName, totalPrice === 0)}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-6">
                        <Button
                            onClick={() => handleCloseConfirmation(false)}
                            className="bg-primary hover:bg-primary/90 text-white rounded-full px-8"
                        >
                            Fermer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
