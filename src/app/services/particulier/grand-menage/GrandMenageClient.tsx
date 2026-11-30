"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { SERVICE_COLORS } from "@/constants/service-colors";
import { ChevronDown, ChevronUp, Calendar } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceHeroSection from "@/components/ServiceHeroSection";
import OtherServices from "@/components/OtherServices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import PromoCodeInput from "@/components/PromoCodeInput";
import { PhonePrefixSelect, type PhonePrefixHandle, formatPhoneWithPrefix } from "@/components/PhonePrefixSelect";
import serviceGrandMenage from "@/assets/service-grand-menage.webp";
import cleaningProduct from "@/assets/cleaning-product.webp";
import cleaningClothsMop from "@/assets/cleaning-cloths-mop.webp";
import { createWhatsAppLink, formatBookingMessage, DESTINATION_PHONE_NUMBER, getConfirmationMessage } from "@/lib/whatsapp";
import { sendBookingEmail } from "@/lib/email";
import { calculateSurchargeMultiplier, getSurchargeDetails, getSubscriptionDiscountRate } from "@/lib/pricing";
import { useJoursFeries } from "@/hooks/useJoursFeries";
import "@/styles/sticky-summary.css";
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
import { FREQUENCES } from "@/app/frequences";
import { SubscriptionScheduler, JourPassage, ProrataInfo } from "@/components/booking/SubscriptionScheduler";

const PRODUCTS_LIST = [
    "Nettoyant multi-usage",
    "Prdt vitre, dégraissant",
    "Prdt de vaisselle",
    "Prdt bois et parqués",
    "Neutralisant d’odeur"
];

const INITIAL_FORM_DATA = {
    propertyType: "studio",
    frequency: "oneshot",
    subFrequency: "2foisParSemaine",
    joursPassage: [
        { jour: 'lundi', heure_debut: '09:00', heure_fin: '15:00' },
        { jour: 'jeudi', heure_debut: '09:00', heure_fin: '15:00' }
    ] as JourPassage[],
    surfaceArea: 70,
    duration: 6,
    numberOfPeople: 1,
    city: DEFAULT_CITY,
    neighborhood: "",
    schedulingTime: "morning",
    schedulingDate: "",
    schedulingType: "flexible",
    fixedTime: "14:00",
    additionalServices: {
        produitsEtOutils: false,
        torchonsEtSerpierres: false
    },
    phoneNumber: "",
    phonePrefix: "+212",
    useWhatsappForPhone: true,
    whatsappPrefix: "+212",
    whatsappNumber: "",
    firstName: "",
    lastName: "",
    changeRepereNotes: ""
};

export default function GrandMenageClient() {
    const [wasValidated, setWasValidated] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);
    const [prorataInfo, setProrataInfo] = useState<ProrataInfo | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [customerName, setCustomerName] = useState("");
    const [promoCode, setPromoCode] = useState<any>(null);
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
    const changeRepereNotesRef = useRef<HTMLTextAreaElement>(null);

    const { data: holidays = [] } = useJoursFeries();
    const baseRate = 70;
    let visitsPerWeek = 1;
    let discountRate = 0;
    let discountAmount = 0;
    let totalServicePrice = 0;

    const isSubscription = formData.frequency === "subscription";

    const surchargeInfo = getSurchargeDetails(
        formData.schedulingDate,
        formData.schedulingType,
        formData.fixedTime,
        formData.schedulingTime,
        holidays,
        isSubscription
    );
    const multiplier = surchargeInfo.multiplier;

    let baseServicePrice = 0;
    let surchargeAmount = 0;
    let regularMonthlyTotal = 0;
    let unitPricePerPassage = 0;
    const isSurchargeCity = SURCHARGE_CITIES.includes(formData.city);
    const travelFeePerPassage = isSurchargeCity ? (50 * formData.numberOfPeople) : 0;
    let theoreticalPassages = 1;

    if (formData.frequency === "subscription") {
        const visitsMap: Record<string, number> = {
            "1foisParSemaine": 1,
            "2foisParSemaine": 2,
            "3foisParSemaine": 3,
            "4foisParSemaine": 4,
            "5foisParSemaine": 5,
            "6foisParSemaine": 6,
            "7foisParSemaine": 7,
            "3foisParMois": 3 / 4,
            "2foisParMois": 0.5,
            "1foisParMois": 0.25,
            "4foisParMois": 1,
        };
        visitsPerWeek = visitsMap[formData.subFrequency] || 2;
        discountRate = getSubscriptionDiscountRate(formData.subFrequency, "grand-menage", formData.duration);
        const singlePassageGross = formData.duration * baseRate * formData.numberOfPeople;
        const singlePassageDiscount = singlePassageGross * discountRate;
        const singlePassageNet = singlePassageGross - singlePassageDiscount;
        unitPricePerPassage = Math.round(singlePassageNet * multiplier) + travelFeePerPassage;

        theoreticalPassages = (prorataInfo && prorataInfo.passagesTheoriques > 0)
            ? prorataInfo.passagesTheoriques
            : (visitsPerWeek * 4);

        const subtotalMonthly = theoreticalPassages * singlePassageGross;
        discountAmount = theoreticalPassages * singlePassageDiscount;
        baseServicePrice = subtotalMonthly - discountAmount;
        surchargeAmount = baseServicePrice * (multiplier - 1);
        regularMonthlyTotal = (prorataInfo && prorataInfo.regularAmount > 0)
            ? prorataInfo.regularAmount
            : Math.round(baseServicePrice * multiplier) + (travelFeePerPassage * theoreticalPassages);
        if (formData.additionalServices.produitsEtOutils) regularMonthlyTotal += 90 * theoreticalPassages;
        if (formData.additionalServices.torchonsEtSerpierres) regularMonthlyTotal += 40 * theoreticalPassages;

        if (prorataInfo?.prorataActive && prorataInfo.prorataAmount > 0) {
            totalServicePrice = prorataInfo.prorataAmount;
        } else {
            totalServicePrice = regularMonthlyTotal;
        }
    } else {
        baseServicePrice = formData.duration * baseRate * formData.numberOfPeople;
        surchargeAmount = baseServicePrice * (multiplier - 1);
        totalServicePrice = (baseServicePrice * multiplier) + travelFeePerPassage;
        unitPricePerPassage = totalServicePrice;
    }

    const calculatePrePromoTotal = () => {
        let price = totalServicePrice;
        if (formData.frequency === "oneshot") {
            if (formData.additionalServices.produitsEtOutils) price += 90;
            if (formData.additionalServices.torchonsEtSerpierres) price += 40;
        }
        return Math.round(price);
    };

    const prePromoOrderAmount = calculatePrePromoTotal();

    const calculateTotal = () => {
        let price = totalServicePrice;
        if (formData.frequency === "oneshot") {
            if (formData.additionalServices.produitsEtOutils) price += 90;
            if (formData.additionalServices.torchonsEtSerpierres) price += 40;
        }

        if (promoCode) {
            if (promoCode.reduction_type === 'pourcentage') {
                price = price * (1 - promoCode.reduction / 100);
            } else if (promoCode.reduction_type === 'montant_fixe') {
                price = Math.max(0, price - promoCode.reduction);
            }
        }
        return price;
    };

    const totalPrice = calculateTotal();

    const calculateRegularTotal = () => {
        if (formData.frequency !== "subscription") return totalPrice;
        let reg = regularMonthlyTotal;
        if (promoCode) {
            if (promoCode.reduction_type === 'pourcentage') {
                reg = reg * (1 - promoCode.reduction / 100);
            } else if (promoCode.reduction_type === 'montant_fixe') {
                reg = Math.max(0, reg - promoCode.reduction);
            }
        }
        return reg;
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
        const changeRepereNotes = changeRepereNotesRef.current?.value.trim() ?? "";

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

        setIsSubmitting(true);
        try {
            const bookingData = {
                ...formData,
                firstName,
                lastName,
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
                duration: formData.duration,
                duree_heures: formData.duration,
                nb_heures: formData.duration,
                duree: formData.duration,
                unitPricePerPassage: Math.round(unitPricePerPassage),
                frequence: isSub ? (formData.subFrequency || '2foisParSemaine') : 'oneshot',
                jours_passage: isSub ? formData.joursPassage : [],
                date_debut: dateEffective,
                date_premiere_intervention: dateEffective,
                prorata_actif: isSub ? (prorataInfo?.prorataActive || false) : false,
                montant_prorata: isSub && prorataInfo?.prorataActive ? prorataInfo.prorataAmount : null,
                tarif_mensuel_standard: isSub ? calculateRegularTotal() : null,
                nb_passages_mois_1: isSub ? (prorataInfo?.passagesRestants || 0) : 0,
                nb_passages_theoriques: isSub ? (prorataInfo?.passagesTheoriques || 0) : 0,
                schedulingDate: dateEffective,
                surchargeLabel: surchargeInfo.label,
                surchargePercent: surchargeInfo.surchargePercent,
                surchargeAmount: Math.round(surchargeAmount),
                baseServicePrice: Math.round(baseServicePrice),
                discountRate: Math.round(discountRate * 100),
                discountAmount: Math.round(discountAmount),
                travel_fee_per_passage: travelFeePerPassage,
                travel_fee_total: isSub
                    ? (prorataInfo?.prorataActive ? (travelFeePerPassage * (prorataInfo?.passagesRestants || 0)) : (travelFeePerPassage * theoreticalPassages))
                    : travelFeePerPassage,
                is_surcharge_city: isSurchargeCity,
                frais_deplacement_unitaire: travelFeePerPassage,
                frais_deplacement_total: isSub
                    ? (prorataInfo?.prorataActive ? (travelFeePerPassage * (prorataInfo?.passagesRestants || 0)) : (travelFeePerPassage * theoreticalPassages))
                    : travelFeePerPassage,
                ville_avec_supplement: isSurchargeCity
            };

            setCustomerName(`${firstName} ${lastName}`);

            // Send email notification (await to ensure back-office recording)
            const result = await sendBookingEmail("Grand Ménage", bookingData, totalPrice, false);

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
            toast.error("Une erreur est survenue lors de la réservation.");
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

    const calculateMinResources = (surface: number) => {
        if (surface <= 70) return { duration: 6, people: 1 };
        if (surface <= 150) return { duration: 6, people: 2 };
        if (surface < 300) return { duration: 8, people: 2 };
        return { duration: 8, people: 3 };
    };

    const incrementPeople = () => setFormData({ ...formData, numberOfPeople: formData.numberOfPeople + 1 });
    const decrementPeople = () => {
        if (formData.numberOfPeople > 1) {
            const newPeopleCount = formData.numberOfPeople - 1;
            setFormData(prev => ({
                ...prev,
                numberOfPeople: newPeopleCount,
                duration: Math.max(5, prev.duration)
            }));
        }
    };

    const incrementDuration = () => setFormData({ ...formData, duration: formData.duration + 1 });
    const decrementDuration = () => {
        if (formData.duration > 5) {
            setFormData({ ...formData, duration: formData.duration - 1 });
        }
    };

    const calculateEstimation = (surface: number) => {
        const { duration: finalDuration, people: finalPeople } = calculateMinResources(surface);

        setFormData(prev => ({
            ...prev,
            surfaceArea: surface,
            duration: Math.max(6, finalDuration),
            numberOfPeople: finalPeople
        }));
    };

    const frequencies = FREQUENCES;

    const getFrequencyLabel = (value: string, subValue: string) => {
        if (value === "oneshot") return "Une fois";
        const freq = frequencies.find(f => f.value === subValue);
        return freq ? `Abonnement - ${freq.label}` : "Abonnement";
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            <div className="bg-[hsl(var(--primary)/0.05)]" style={{ "--primary": SERVICE_COLORS.GRAND_MENAGE.hsl, "--secondary": `${SERVICE_COLORS.GRAND_MENAGE.hsl.split(' ').slice(0, 2).join(' ')} 90%` } as React.CSSProperties}>
                <ServiceHeroSection
                    title="Grand Ménage"
                    description={`Le grand ménage a pour objectif d’assurer la propreté et l’entretien courant des espaces attribués.
Il comprend le :
- Nettoyage de cuisine
- Lavage de vaisselle
- Balayage du sol et des tapis
- Nettoyage du sol
- Nettoyage des portes de placard
- Nettoyage des chambres
- Nettoyages des salles de bains et toilettes
- Depoussierage des meubles
- Nettoyage de vitres intérieures accessibles
- Changement des draps
- Rangement de la vaisselle
- Vidage et nettoyage de la poubelle
- Lessivage murs
- Nettoyage des dessous de lits et canapés
- Nettoyage des placards de cuisine
- Organisation du dressing
- Nettoyage du frigo`}
                    image={serviceGrandMenage.src}
                    primaryColor={SERVICE_COLORS.GRAND_MENAGE.hex}
                    faqs={[
                        {
                            question: "Quelle est la différence exacte entre un ménage standard et un \"Grand ménage\" ?",
                            answer: "Le grand ménage est une véritable remise à neuf de votre intérieur. En plus des prestations du ménage standard, nos équipes réalisent un nettoyage en profondeur incluant : le lessivage des murs, le dépoussiérage minutieux sous les lits et canapés, le nettoyage complet de l'intérieur de votre électroménager (réfrigérateur, four), le lavage des vitres accessibles (jusqu'à 2 mètres de hauteur), le nettoyage intérieur de vos placards de cuisine, et même l'organisation soignée de votre dressing."
                        },
                        {
                            question: "Combien de temps dure la prestation et combien de personnes interviennent ?",
                            answer: "Un nettoyage en profondeur exige de la minutie, c'est pourquoi cette prestation démarre à partir de 5 heures d'intervention. La grande force d'Agence Ménage réside dans notre système de réservation intelligent : il vous suffit de renseigner la superficie de votre domicile, et notre algorithme vous proposera automatiquement la combinaison idéale (nombre d'heures + taille de l'équipe) pour vous garantir un résultat impeccable."
                        },
                        {
                            question: "Fournissez-vous les produits spécifiques pour ce nettoyage en profondeur ?",
                            answer: "Nos équipes travaillent avec votre matériel de base. Toutefois, pour garantir une efficacité maximale lors d'un grand nettoyage, nous vous proposons d'ajouter notre Pack Entretien en option lors de votre réservation. Ce pack complet inclut tous les produits nécessaires, des torchons adaptés et une serpillière neuve."
                        },
                        {
                            question: "Dois-je vider mes placards ou préparer les pièces avant votre arrivée ?",
                            answer: "Absolument pas ! Notre objectif est de vous soulager intégralement. Nos professionnels s'occupent de tout sur place. Vous n'avez pas besoin de préparer les pièces à l'avance ni de vider vos placards, nos équipes s'en chargent avec le plus grand soin pendant la prestation."
                        },
                        {
                            question: "Combien de temps à l'avance dois-je réserver mon Grand Ménage à Casablanca ou Rabat ?",
                            answer: "Nous savons que certains besoins ne peuvent pas attendre. Grâce à notre grande flexibilité et à la taille de nos équipes, vous avez la possibilité de réserver votre intervention d'urgence jusqu'à 12 heures seulement avant le début de la prestation."
                        }
                    ]}
                />

                <main className="flex-1 bg-transparent py-12">
                    <div className="container max-w-5xl">
                        <div className="bg-primary/5 rounded-lg p-6 text-center mb-8 border border-primary/20">
                            <h2 className="text-2xl font-bold text-primary mb-2 uppercase tracking-wide">
                                FORMULAIRE DE RESERVATION
                            </h2>
                        </div>
                        <form id="booking-form" onSubmit={handleSubmit} noValidate className={`flex flex-col lg:grid lg:grid-cols-3 gap-8 ${wasValidated ? 'was-validated' : ''}`}>
                            <div className="lg:col-span-1 lg:order-last sticky-reservation-summary-container">
                                <div className="lg:sticky lg:top-24 space-y-6">
                                    <div className="bg-primary/5 rounded-lg border border-primary/20 shadow-sm p-6 space-y-4 relative">
                                        <h3 className="text-xl font-bold text-primary border-b border-primary/20 pb-2 text-center">
                                            Ma Réservation
                                        </h3>
                                        <div className="space-y-3">
                                            <div className="flex justify-between gap-4 border-b border-primary/10 pb-2">
                                                <span className="text-muted-foreground">Service:</span>
                                                <span className="font-medium text-right text-primary">Grand Ménage</span>
                                            </div>

                                            <div className={`space-y-3 ${!isSummaryExpanded ? 'max-lg:hidden' : ''}`}>
                                                <div className="flex justify-between gap-4">
                                                    <span className="text-muted-foreground">Fréquence:</span>
                                                    <span className="font-medium text-right text-sm text-slate-700">{formData.frequency === 'subscription' ? 'Abonnement' : 'Une fois'}</span>
                                                </div>
                                                {formData.frequency === "subscription" && formData.joursPassage.length > 0 && (
                                                    <>
                                                        <div className="flex justify-between gap-4 border-t border-primary/10 pt-2 text-xs">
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
                                                <div className="flex justify-between gap-4">
                                                    <span className="text-muted-foreground">Durée:</span>
                                                    <span className="font-medium text-right text-slate-700">{formData.duration} heures</span>
                                                </div>
                                                <div className="flex justify-between gap-4">
                                                    <span className="text-muted-foreground">Personnes:</span>
                                                    <span className="font-medium text-right text-slate-700">{formData.numberOfPeople}</span>
                                                </div>
                                                {formData.additionalServices.produitsEtOutils && (
                                                    <div className="flex justify-between gap-4 text-xs">
                                                        <span className="text-muted-foreground">Produits:</span>
                                                        <span className="font-medium text-right text-slate-700">+90 MAD</span>
                                                    </div>
                                                )}
                                                {formData.additionalServices.torchonsEtSerpierres && (
                                                    <div className="flex justify-between gap-4 text-xs">
                                                        <span className="text-muted-foreground">Torchons:</span>
                                                        <span className="font-medium text-right text-slate-700">+40 MAD</span>
                                                    </div>
                                                )}
                                                {surchargeInfo.multiplier > 1 && surchargeAmount > 0 && (
                                                    <div className="flex justify-between gap-4 text-amber-800 font-bold bg-amber-50 p-2 rounded text-xs border border-amber-200">
                                                        <span>{surchargeInfo.label}:</span>
                                                        <span>+{Math.round(surchargeAmount)} MAD</span>
                                                    </div>
                                                )}
                                                {isSurchargeCity && travelFeePerPassage > 0 && (
                                                    <div className="flex justify-between gap-4 text-orange-800 font-bold bg-orange-50 p-2 rounded text-xs border border-orange-200">
                                                        <div className="flex flex-col text-left">
                                                            <span>Frais de déplacement ({formData.city}) :</span>
                                                            <span className="text-[10px] font-normal text-orange-700">
                                                                {formData.frequency === "subscription"
                                                                    ? `50 MAD × ${formData.numberOfPeople} pers. × ${theoreticalPassages} passages`
                                                                    : `50 MAD × ${formData.numberOfPeople} pers.`}
                                                            </span>
                                                        </div>
                                                        <span className="whitespace-nowrap">
                                                            +{formData.frequency === "subscription" ? (travelFeePerPassage * theoreticalPassages) : travelFeePerPassage} MAD
                                                            {formData.frequency === "subscription" ? "/mois" : ""}
                                                        </span>
                                                    </div>
                                                )}
                                                {formData.frequency === "oneshot" && (
                                                    <>
                                                        <div className="flex justify-between gap-4 border-t border-primary/10 pt-2">
                                                            <span className="text-muted-foreground">Date:</span>
                                                            <span className="font-medium text-right text-slate-700">{formData.schedulingDate || "Non définie"}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4">
                                                            <span className="text-muted-foreground">Heure:</span>
                                                            <span className="font-medium text-right text-slate-700">
                                                                {formData.schedulingType === "fixed" ? formData.fixedTime : (formData.schedulingTime === "morning" ? "Le matin" : "L'après midi")}
                                                            </span>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t">
                                            {formData.frequency === "subscription" && discountAmount > 0 && (
                                                <div className="flex justify-between gap-4 text-emerald-600 font-bold bg-emerald-50 p-2 rounded mb-2 text-xs">
                                                    <span>Remise abonnement ({Math.round(discountRate * 100)}%):</span>
                                                    <span>-{Math.round(discountAmount)} MAD</span>
                                                </div>
                                            )}
                                            {formData.frequency === "subscription" && prorataInfo && (prorataInfo.passagesTheoriques > 0 || prorataInfo.passagesRestants > 0) && (
                                                <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-200 mb-3 space-y-1.5">
                                                    <div className="flex justify-between items-baseline text-xs text-amber-900 font-bold">
                                                        <span>
                                                            {prorataInfo.prorataActive ? "Prorata 1er mois" : "1er mois"} ({prorataInfo.passagesRestants || prorataInfo.passagesTheoriques} intervention{(prorataInfo.passagesRestants || prorataInfo.passagesTheoriques) > 1 ? 's' : ''}) :
                                                        </span>
                                                        <span className="font-extrabold">
                                                            {Math.round(prorataInfo.prorataActive ? prorataInfo.prorataAmount : calculateRegularTotal())} MAD
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-baseline text-[11px] text-amber-800 font-medium pt-1 border-t border-amber-200/60">
                                                        <span>À partir du 2ᵉ mois ({prorataInfo.passagesTheoriques} intervention{prorataInfo.passagesTheoriques > 1 ? 's' : ''}) :</span>
                                                        <span className="font-bold text-amber-900 text-right">{Math.round(calculateRegularTotal())} MAD/mois</span>
                                                    </div>
                                                </div>
                                            )}
                                            {promoCode && (
                                                <div className="flex justify-between text-emerald-600 font-medium mb-2 text-sm">
                                                    <span>Réduction ({promoCode.code}) :</span>
                                                    <span>-{promoCode.reduction_type === 'pourcentage' ? `${promoCode.reduction}%` : `${promoCode.reduction} MAD`}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg font-bold">
                                                    {formData.frequency === "subscription" ? (prorataInfo?.prorataActive ? "Total 1er mois" : "Total Mensuel") : "Total"}
                                                </span>
                                                <span className="text-2xl font-bold text-primary">{Math.round(totalPrice)} MAD</span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                                            className="lg:hidden absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg border-2 border-white z-20 hover:bg-primary/90 transition-transform active:scale-90"
                                        >
                                            {isSummaryExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-2 space-y-8">
                                <div className="bg-card rounded-lg p-6 border shadow-sm space-y-8">
                                    <div>
                                        <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                            Choisissez votre type de logement
                                        </h3>
                                        <RadioGroup
                                            value={formData.propertyType}
                                            onValueChange={(value) => setFormData({ ...formData, propertyType: value })}
                                            className="flex flex-wrap items-center justify-center gap-8 p-4"
                                        >
                                            {["Studio", "Appartement", "Duplex", "Villa", "Maison"].map((type) => (
                                                <div key={type} className="flex items-center space-x-3">
                                                    <RadioGroupItem value={type.toLowerCase()} id={`gm-${type}`} className="border-primary text-primary" />
                                                    <Label htmlFor={`gm-${type}`} className="font-bold text-slate-700">{type}</Label>
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                            Indiquez la superficie de votre espace en m².
                                        </h3>
                                        <div className="px-8 py-10 border rounded-xl bg-white shadow-sm space-y-8">
                                            <div className="relative pt-6">
                                                <div className="absolute -top-4 left-0 transition-all duration-200" style={{ left: `${(formData.surfaceArea / 300) * 100}%`, transform: 'translateX(-50%)' }}>
                                                    <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-sm border border-primary/20 whitespace-nowrap">
                                                        {formData.surfaceArea === 300 ? "300m² et plus" : `${formData.surfaceArea}m²`}
                                                    </span>
                                                </div>
                                                <Slider
                                                    value={[formData.surfaceArea]}
                                                    onValueChange={(value) => calculateEstimation(value[0])}
                                                    max={300}
                                                    min={0}
                                                    step={1}
                                                    className="cursor-pointer"
                                                />
                                                <div className="flex justify-between mt-4 text-xs font-medium text-slate-400">
                                                    <span>0m²</span>
                                                    <span>300m² et plus</span>
                                                </div>
                                            </div>
                                            <p className="text-sm text-red-500 text-center font-bold leading-tight px-10 mt-4">
                                                Pour cette superficie, nous vous recommandons {calculateMinResources(formData.surfaceArea).duration} heures et {calculateMinResources(formData.surfaceArea).people} personne(s).
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg mb-4 text-center">
                                            Formule : Ponctuelle ou Abonnement ?
                                        </h3>
                                        <div className="p-4 bg-muted/30 rounded-xl space-y-4">
                                            {formData.frequency === "oneshot" && (
                                                <div className="max-w-xl mx-auto px-2 py-1 text-red-500 font-semibold text-xs sm:text-sm md:text-base space-y-1">
                                                    <p className="font-bold text-red-500 text-sm sm:text-base mb-1.5">
                                                        Pourquoi choisir un abonnement ?
                                                    </p>
                                                    <p className="flex items-start gap-2">
                                                        <span className="select-none font-bold">•</span>
                                                        <span>Votre ménage est planifié à l&apos;avance.</span>
                                                    </p>
                                                    <p className="flex items-start gap-2">
                                                        <span className="select-none font-bold">•</span>
                                                        <span>Vous avez la même femme de ménage planifiée pour toutes les interventions.</span>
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
                                                    className={`flex-1 py-3 px-6 rounded-full font-bold transition-all text-sm ${
                                                        formData.frequency === "oneshot"
                                                            ? "bg-primary text-white shadow-sm"
                                                            : "text-slate-500 hover:text-primary"
                                                    }`}
                                                    onClick={() => setFormData({ ...formData, frequency: "oneshot", subFrequency: "" })}
                                                >
                                                    Une fois
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`flex-1 py-3 px-6 rounded-full font-bold transition-all text-sm flex items-center justify-center gap-1.5 ${
                                                        formData.frequency === "subscription"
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
                                                        durationHours={formData.duration}
                                                        baseMonthlyPrice={calculateRegularTotal()}
                                                        unitPricePerPassage={unitPricePerPassage}
                                                        onProrataCalculated={(info) => setProrataInfo(info)}
                                                        serviceName="grand-menage"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-2 uppercase">
                                            Durée de prestation
                                        </h3>
                                        <div className="text-red-500 text-xs text-center space-y-1 mb-4">
                                            <p>
                                                La durée minimale est de 5 heures. Veuillez définir la durée adaptée à votre logement.
                                            </p>
                                            <p className="font-bold">
                                                NB : Cette durée pourra être confirmée ou ajustée après constat sur place par la femme de ménage.
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-center gap-8 p-4 bg-white border rounded-xl">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 rounded-full bg-slate-100 text-primary hover:bg-slate-200 border border-slate-200 shadow-sm disabled:opacity-30"
                                                onClick={decrementDuration}
                                                disabled={formData.duration <= 5}
                                            >
                                                <span className="text-2xl">-</span>
                                            </Button>
                                            <span className="text-3xl font-extrabold text-primary min-w-[60px] text-center">
                                                {formData.duration}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 rounded-full bg-slate-100 text-primary hover:bg-slate-200 border border-slate-200 shadow-sm"
                                                onClick={incrementDuration}
                                            >
                                                <span className="text-2xl">+</span>
                                            </Button>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg text-center mb-4 uppercase">
                                            Nombre d'intervenant(e)s
                                        </h3>
                                        <div className="flex items-center justify-center gap-8 p-4 bg-white border rounded-xl">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 rounded-full bg-slate-100 text-primary hover:bg-slate-200 border border-slate-200 shadow-sm"
                                                onClick={decrementPeople}
                                                disabled={formData.numberOfPeople <= 1}
                                            >
                                                <span className="text-2xl">-</span>
                                            </Button>
                                            <span className="text-3xl font-extrabold text-primary min-w-[60px] text-center">
                                                {formData.numberOfPeople}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 rounded-full bg-slate-100 text-primary hover:bg-slate-200 border border-slate-200 shadow-sm"
                                                onClick={incrementPeople}
                                            >
                                                <span className="text-2xl">+</span>
                                            </Button>
                                        </div>
                                    </div>

                                    {formData.frequency === "oneshot" && (
                                        <div>
                                            <h3 className="text-xl font-bold bg-primary text-white p-3 rounded-lg mb-4 text-center uppercase">
                                                Planning pour votre demande
                                            </h3>
                                            <div className="grid md:grid-cols-3 gap-6 p-4 border rounded-xl bg-white shadow-sm">
                                                <div className="text-center space-y-3">
                                                    <div className="flex items-center justify-center space-x-2">
                                                        <input
                                                            type="radio"
                                                            id="fixed"
                                                            name="schedulingType"
                                                            checked={formData.schedulingType === "fixed"}
                                                            onChange={() => setFormData({ ...formData, schedulingType: "fixed" })}
                                                            className="w-4 h-4 text-primary"
                                                        />
                                                        <Label htmlFor="fixed" className="font-bold text-primary text-sm cursor-pointer text-center">Je souhaite une heure fixe</Label>
                                                    </div>
                                                    <div className="flex justify-center">
                                                        <input
                                                            type="time"
                                                            required
                                                            value={formData.fixedTime}
                                                            onChange={(e) => setFormData({ ...formData, fixedTime: e.target.value })}
                                                            disabled={formData.schedulingType !== "fixed"}
                                                            className="w-32 text-center text-xl font-bold h-12 border-primary/30 rounded-md border"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="text-center space-y-3">
                                                    <div className="flex items-center justify-center space-x-2">
                                                        <input
                                                            type="radio"
                                                            id="flexible"
                                                            name="schedulingType"
                                                            checked={formData.schedulingType === "flexible"}
                                                            onChange={() => setFormData({ ...formData, schedulingType: "flexible" })}
                                                            className="w-4 h-4 text-primary"
                                                        />
                                                        <Label htmlFor="flexible" className="font-bold text-primary text-sm cursor-pointer text-center">Je suis flexible</Label>
                                                    </div>
                                                    <RadioGroup
                                                        value={formData.schedulingTime}
                                                        onValueChange={(value) => setFormData({ ...formData, schedulingTime: value })}
                                                        disabled={formData.schedulingType !== "flexible"}
                                                        className="space-y-2 text-left inline-block"
                                                    >
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="morning" id="morning" className="border-primary/20 text-primary" />
                                                            <Label htmlFor="morning" className="text-sm font-medium">Le matin</Label>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="afternoon" id="afternoon" className="border-primary/20 text-primary" />
                                                            <Label htmlFor="afternoon" className="text-sm font-medium">L'après midi</Label>
                                                        </div>
                                                    </RadioGroup>
                                                </div>

                                                <div className="text-center space-y-3">
                                                    <div className="font-bold text-primary text-sm">Date</div>
                                                    <Input
                                                        type="date"
                                                        required
                                                        value={formData.schedulingDate}
                                                        onChange={(e) => setFormData({ ...formData, schedulingDate: e.target.value })}
                                                        className="w-full border-slate-300"
                                                    />
                                                </div>
                                            </div>
                                            {surchargeInfo.isHoliday && (
                                                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2.5 text-left animate-in fade-in">
                                                    <Calendar size={16} className="text-amber-700 shrink-0 mt-0.5" />
                                                    <div>
                                                        <strong className="font-bold">Jour férié — {surchargeInfo.holidayName} (+{surchargeInfo.holidaySurchargePercent}%) :</strong> applicable pour toute réservation sur cette date ({Math.round(baseServicePrice * (surchargeInfo.holidaySurchargePercent / 100))} MAD).
                                                    </div>
                                                </div>
                                            )}
                                            {surchargeInfo.isEvening && (
                                                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2 text-left">
                                                    <span className="text-base leading-none">🌙</span>
                                                    <div>
                                                        <strong className="font-bold">Majoration soirée (+50%) :</strong> applicable pour toute intervention à partir de 18h00 ({Math.round(baseServicePrice * 0.5)} MAD).
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div>
                                        <h3 className="text-xl font-bold bg-primary/10 text-primary p-3 rounded-lg text-center mb-4">
                                            Service Optionnels
                                        </h3>
                                        <div className="p-6 border rounded-xl bg-slate-50/50 space-y-6">
                                            <div className="text-center font-bold text-primary mb-2 uppercase text-xs tracking-wider">
                                                Produit fournis par l'agence ménage :
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-2 gap-x-4 max-w-2xl mx-auto mb-6 text-center">
                                                {[
                                                    ...PRODUCTS_LIST
                                                ].map((item) => (
                                                    <div key={item} className="flex items-center justify-center gap-2">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                        <span className="text-[11px] font-bold text-slate-600">{item}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="space-y-4 max-w-lg mx-auto">
                                                <div className="flex items-center justify-between p-4 bg-white border border-primary/10 rounded-xl shadow-sm">
                                                    <div className="flex items-center gap-4">
                                                        <img
                                                            src={cleaningProduct.src}
                                                            alt="Produits"
                                                            className="w-10 h-10 object-contain"
                                                            width={40}
                                                            height={40}
                                                            loading="lazy"
                                                        />
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-primary text-sm">Produits : + 90 MAD</span>
                                                        </div>
                                                    </div>
                                                    <Switch
                                                        checked={formData.additionalServices.produitsEtOutils}
                                                        onCheckedChange={(checked) =>
                                                            setFormData({
                                                                ...formData,
                                                                additionalServices: { ...formData.additionalServices, produitsEtOutils: checked }
                                                            })
                                                        }
                                                        className="data-[state=checked]:bg-primary"
                                                    />
                                                </div>

                                                <div className="flex items-center justify-between p-4 bg-white border border-primary/10 rounded-xl shadow-sm">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
                                                            <img
                                                                src={cleaningClothsMop.src}
                                                                alt="Torchons"
                                                                className="w-full h-full object-cover"
                                                                width={40}
                                                                height={40}
                                                                loading="lazy"
                                                            />
                                                        </div>
                                                        <span className="font-bold text-primary text-sm">Torchons et serpillères : + 40 MAD</span>
                                                    </div>
                                                    <Switch
                                                        checked={formData.additionalServices.torchonsEtSerpierres}
                                                        onCheckedChange={(checked) =>
                                                            setFormData({
                                                                ...formData,
                                                                additionalServices: { ...formData.additionalServices, torchonsEtSerpierres: checked }
                                                            })
                                                        }
                                                        className="data-[state=checked]:bg-primary"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold bg-primary/10 text-primary p-3 rounded-lg mb-4 text-center">
                                            où aura lieu votre ménage ?
                                        </h3>
                                        <div className="grid md:grid-cols-2 gap-4 p-4 border rounded-xl bg-white mb-4 shadow-sm">
                                            <div className="space-y-2">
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
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-slate-400">Quartier</Label>
                                                <Input
                                                    placeholder="Votre quartier"
                                                    ref={neighborhoodRef}
                                                    className="border-slate-300 h-11"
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
                                                Si vous êtes dans les zones <span className="font-bold">Bouskoura, Dar Bouazza, Mansouria, Almaz, Sidi Rahal, Benslimane, Mohammédia, Ville Verte...</span> un supplément de <span className="font-bold whitespace-nowrap px-1 bg-orange-200/50 rounded-md text-orange-700">50 MAD par intervenante et par passage</span> vous sera facturé pour faciliter le déplacement.
                                            </p>
                                        </div>
                                        <div className="p-4 border rounded-xl bg-white shadow-sm">
                                            <Label className="font-bold text-primary text-xs uppercase mb-2 block">Champs de repère</Label>
                                            <Textarea
                                                placeholder="Donnez-nous des repères pour faciliter le travail de ménage"
                                                required
                                                ref={changeRepereNotesRef}
                                                className="mt-2 border-slate-300 min-h-[100px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="bg-white border border-primary/10 rounded-xl overflow-hidden shadow-sm">
                                        <h3 className="text-xl font-bold bg-primary/10 text-primary p-3 text-center">
                                            Mes Informations
                                        </h3>
                                        <div className="p-6 grid md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label className="font-bold text-primary text-xs uppercase">Numéro de téléphone*</Label>
                                                <div className="space-y-3">
                                                    <div className="flex gap-2">
                                                        <PhonePrefixSelect
                                                            ref={phonePrefixRef}
                                                            defaultValue="+212"
                                                            className="h-11 border-slate-300"
                                                        />
                                                        <Input
                                                            type="tel"
                                                            inputMode="tel"
                                                            autoComplete="tel-national"
                                                            placeholder="6 12 00 00 00"
                                                            ref={phoneNumberRef}
                                                            required
                                                            className="border-slate-300 h-11 flex-1"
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
                                                <Label className="font-bold text-primary text-xs uppercase">Numéro whatsapp</Label>
                                                <div className="flex gap-2">
                                                    <PhonePrefixSelect
                                                        ref={whatsappPrefixRef}
                                                        defaultValue="+212"
                                                        className="h-11 border-slate-300"
                                                        disabled={formData.useWhatsappForPhone}
                                                        ariaLabel="Indicatif WhatsApp du pays"
                                                    />
                                                    <Input
                                                        type="tel"
                                                        inputMode="tel"
                                                        autoComplete="tel-national"
                                                        placeholder="6 12 00 00 00"
                                                        ref={whatsappNumberRef}
                                                        className="border-slate-300 h-11 flex-1"
                                                        disabled={formData.useWhatsappForPhone}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="font-bold text-primary text-xs uppercase">Nom*</Label>
                                                <Input
                                                    ref={lastNameRef}
                                                    required
                                                    className="border-slate-300 h-11"
                                                    placeholder="Votre nom"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="font-bold text-primary text-xs uppercase">Prénom*</Label>
                                                <Input
                                                    ref={firstNameRef}
                                                    required
                                                    className="border-slate-300 h-11"
                                                    placeholder="Votre prénom"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <PromoCodeInput
                                        segment="particulier"
                                        service="grand ménage"
                                        city={formData.city}
                                        bookingMode={formData.frequency === "subscription" ? "abonnement" : "ponctuel"}
                                        orderAmount={prePromoOrderAmount}
                                        onApplyPromo={setPromoCode}
                                        getPhoneNumber={() => formatPhoneWithPrefix(phonePrefixRef.current?.value || '+212', phoneNumberRef.current?.value || '')}
                                    />

                                    <div className="flex justify-center">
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
                                                "Confirmer ma réservation"
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </main>
                <OtherServices type="particulier" currentServiceUrl="/services/particulier/grand-menage" />
            </div>

            <Footer />

            <Dialog open={showConfirmation} onOpenChange={handleCloseConfirmation}>
                <DialogContent className="sm:max-w-md bg-white border-primary/20">
                    <DialogHeader>
                        <DialogTitle className="text-primary text-2xl font-bold">Confirmation</DialogTitle>
                        <DialogDescription className="text-slate-700 text-lg mt-4 leading-relaxed">
                            {getConfirmationMessage(customerName, false)}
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
