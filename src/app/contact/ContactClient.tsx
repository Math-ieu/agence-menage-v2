"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Mail, MapPin, Phone } from "lucide-react";
import "@/styles/base.css";
import "@/styles/contact.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeEmailLink from "@/components/SafeEmailLink";
import { WhatsAppIcon } from "@/components/home/HomeIcons";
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
import { trackPhoneClick, trackWhatsappClick } from "@/lib/analytics";

type ContactProfile = "private" | "business" | "existing" | "job";

const PRIVATE_SERVICES = [
  "Ménage standard",
  "Abonnement ménage",
  "Grand ménage",
  "Fin de chantier particuliers",
  "Ménage Airbnb",
  "Nettoyage post-sinistre",
] as const;

const BUSINESS_SERVICES = [
  { label: "Ménage de bureaux", national: false },
  { label: "Personnel de ménage dédié", national: true },
  { label: "Nettoyage clé en main", national: true },
  { label: "Fin de chantier entreprises", national: true },
  { label: "Post-sinistre entreprises", national: false },
  { label: "Airbnb et conciergeries", national: false },
] as const;

const SAV_SERVICES = [
  "Modifier ou reporter une intervention",
  "Facturation ou abonnement",
  "Qualité / réclamation",
  "Autre suivi dossier",
] as const;

const CLIENT_REFS = [
  { name: "Auto Nejma", sector: "Distribution automobile", logo: "/assets/logos-clients/auto-nejma.png" },
  { name: "Swissport Maroc", sector: "Services aéroportuaires", logo: "/assets/logos-clients/swissport.png" },
  { name: "Glovo Maroc", sector: "Livraison et services numériques", logo: "/assets/logos-clients/glovo.png" },
  { name: "Domaine Rosaroum", sector: "Hôtellerie et tourisme", logo: "/assets/logos-clients/domaine-rosaroum.png" },
  { name: "SUPEQUIP", sector: "Équipement hôtelier et restauration", logo: "/assets/logos-clients/supequip.png" },
  { name: "ASFOEX Logistics", sector: "Transport et logistique", logo: "/assets/logos-clients/asfoex.png" },
] as const;

function newUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `am_ct_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function ContactSearchParamsSync({
  onProfileChange,
}: {
  onProfileChange: (next: ContactProfile) => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const p = searchParams.get("profil") as ContactProfile | null;
    if (p && ["private", "business", "existing", "job"].includes(p)) {
      onProfileChange(p);
    }
  }, [searchParams, onProfileChange]);

  return null;
}

export default function ContactClient() {
  const { config } = useSiteConfig();
  const formCardRef = useRef<HTMLDivElement>(null);

  const [profile, setProfile] = useState<ContactProfile>("private");

  const [city, setCity] = useState("");
  const [otherCity, setOtherCity] = useState("");
  const [service, setService] = useState<string>(PRIVATE_SERVICES[0]);
  const [company, setCompany] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [name, setName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("+212");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => newUuid());
  const [submittedResult, setSubmittedResult] = useState<{
    id: number;
    profile: ContactProfile;
  } | null>(null);

  const selectProfile = (next: ContactProfile, scroll = false) => {
    setProfile(next);
    setError("");
    setSubmittedResult(null);
    if (next === "private") {
      setService(PRIVATE_SERVICES[0]);
      if (city === "Autre") setCity("");
    } else if (next === "business") {
      setService(BUSINESS_SERVICES[0].label);
    } else if (next === "existing") {
      setService(SAV_SERVICES[0]);
      if (city === "Autre") setCity("");
    }
    if (scroll) {
      formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isNationalService =
    profile === "business" &&
    BUSINESS_SERVICES.some((s) => s.label === service && s.national);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (profile === "job") return;

    const errors: FieldErrors = {};
    if (!city) {
      errors["ct-city"] = "Veuillez choisir votre ville d'intervention.";
    } else if (city === "Autre" && (!otherCity.trim() || !isNationalService)) {
      errors["ct-other-city"] =
        "Hors Casablanca, Rabat et Marrakech, précisez votre ville et choisissez Personnel de ménage dédié, Nettoyage clé en main ou Fin de chantier entreprises.";
    }
    if (profile === "business" && !company.trim()) {
      errors["ct-company"] = "Veuillez indiquer le nom de votre entreprise.";
    }
    if (!name.trim()) {
      errors["ct-name"] = "Veuillez renseigner votre nom et prénom.";
    }
    const fullPhone = formatPhoneWithPrefix(phonePrefix, phoneNumber);
    if (!phoneNumber.trim()) {
      errors["ct-phone"] = "Veuillez renseigner votre numéro de téléphone.";
    } else if (!isValidPhone(fullPhone)) {
      errors["ct-phone"] =
        "Veuillez saisir un numéro de téléphone valide (marocain ou international avec indicatif).";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(buildErrorSummary(errors));
      focusFirstInvalidField(errors, [
        "ct-city",
        "ct-other-city",
        "ct-company",
        "ct-name",
        "ct-phone",
      ]);
      return;
    }

    setIsSubmitting(true);
    try {
      const resolvedCity = city === "Autre" ? otherCity.trim() : city;

      const segment =
        profile === "business"
          ? "entreprise"
          : profile === "existing"
          ? "sav"
          : "particulier";
      const channel = profile === "existing" ? "sav_form" : "contact_form";

      const result = await createContactLead({
        segment,
        channel,
        entity_name:
          profile === "business"
            ? company.trim()
            : profile === "existing"
            ? `SAV — ${name.trim()}`
            : name.trim(),
        contact_name: name.trim(),
        phone: fullPhone,
        email: email.trim() || undefined,
        city: resolvedCity,
        service,
        booking_reference: profile === "existing" ? bookingRef.trim() || undefined : undefined,
        notes: message.trim() || undefined,
        source_page: "/contact",
        idempotency_key: idempotencyKey,
      });

      setSubmittedResult({ id: result.id, profile });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer votre demande pour le moment. Vos informations restent conservées."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setSubmittedResult(null);
    setName("");
    setCompany("");
    setPhoneNumber("");
    setEmail("");
    setBookingRef("");
    setMessage("");
    setError("");
    setIdempotencyKey(newUuid());
  };

  const primaryPhone = config.phone_mobile_1 || "06 64 22 67 90";
  const primaryPhoneHref = `tel:${config.phone_mobile_1_intl || "+212664226790"}`;
  const waDisplay = config.phone_mobile_2 || "06 64 33 14 63";
  const waNumber =
    config.whatsapp_number || config.phone_mobile_2_intl || DESTINATION_PHONE_NUMBER;
  const waHref = createWhatsAppLink(
    waNumber,
    "Bonjour Agence Ménage, je vous contacte depuis la page Contact."
  );

  return (
    <div className="rc3-page rc3-ct">
      <Header />

      <main id="main-content" style={{ flex: 1 }}>
        {/* HERO + CONTACT CARD */}
        <section className="hero">
          <div className="container herogrid">
            <div className="heroCopy">
              <span className="tag">Casablanca · Rabat · Marrakech</span>
              <h1>Comment pouvons-nous vous aider ?</h1>
              <p className="lead">
                Une nouvelle prestation, un devis pour votre entreprise ou une question sur une
                intervention ? Notre équipe vous oriente vers le bon interlocuteur.
              </p>
              <div className="selling">
                <span>Particuliers</span>
                <span>Entreprises</span>
                <span>Service client</span>
              </div>
              <div className="contactAside" id="direct">
                <h2>Contact direct</h2>
                <p>Notre accueil général vous oriente vers le bon interlocuteur.</p>
                <div className="directLinks" style={{ marginTop: 14 }}>
                  <a
                    className="btn secondary"
                    href={primaryPhoneHref}
                    onClick={() => {
                      if (profile !== "existing" && profile !== "job") {
                        trackPhoneClick("contact_direct");
                      }
                    }}
                  >
                    <Phone size={15} strokeWidth={2} aria-hidden="true" />
                    <span>Appeler</span>
                  </a>
                  <a
                    className="btn secondary"
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (profile !== "existing" && profile !== "job") {
                        trackWhatsappClick(
                          "contact_direct",
                          profile === "business" ? "entreprise" : "particulier"
                        );
                      }
                    }}
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </div>
                <p className="micro" style={{ marginTop: 12 }}>
                  Accueil général : {primaryPhone} · WhatsApp : {waDisplay}
                </p>
                <FormPrivacyNotice variant="whatsapp" className="mt-2 mb-2" />
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 4, fontSize: 13.5, fontWeight: 700, color: "#007e6d" }}>
                  <Mail size={15} strokeWidth={2} aria-hidden="true" />
                  <SafeEmailLink email={config.email_contact || "contact@agencemenage.ma"} />
                </div>
              </div>
            </div>

            <div className="booking" id="contact" ref={formCardRef}>
              <div className="bookHead">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <span className="eyebrow">Formulaire dédié</span>
                  <button
                    type="button"
                    className="am-help-context"
                    style={{ margin: 0 }}
                    onClick={() => window.dispatchEvent(new Event("am-open-help-dialog"))}
                  >
                    Besoin d’aide ?
                  </button>
                </div>
                <h2>
                  {profile === "business"
                    ? "Votre projet entreprise"
                    : profile === "existing"
                    ? "Suivi de votre prestation"
                    : profile === "job"
                    ? "Espace recrutement"
                    : "Parlons de votre besoin"}
                </h2>
                <p className="micro">Le formulaire s’adapte automatiquement à votre profil.</p>
              </div>

              <div className="bookBody">
                <fieldset className="profileSet">
                  <legend className="fieldlabel">Vous souhaitez nous contacter pour :</legend>
                  <div className="profileGrid">
                    {(
                      [
                        { id: "private", title: "Un besoin personnel", sub: "Je suis particulier" },
                        { id: "business", title: "Un besoin professionnel", sub: "Je représente une entreprise" },
                        { id: "existing", title: "Une prestation existante", sub: "Je suis déjà client" },
                        { id: "job", title: "Une candidature", sub: "Je recherche un emploi" },
                      ] as const
                    ).map((p) => (
                      <label key={p.id} className="profile">
                        <input
                          type="radio"
                          name="profile"
                          value={p.id}
                          checked={profile === p.id}
                          onChange={() => selectProfile(p.id)}
                        />
                        <span>
                          <strong>{p.title}</strong>
                          <small>{p.sub}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {profile === "job" ? (
                  <div id="jobPanel">
                    <h3>Rejoignez nos équipes</h3>
                    <p>
                      Vous cherchez un emploi dans le nettoyage ? Les candidatures sont gérées dans
                      un espace distinct des demandes commerciales.
                    </p>
                    <Link className="btn full" href="/espace-employe">
                      Accéder à l’espace recrutement →
                    </Link>
                  </div>
                ) : submittedResult ? (
                  <div className="success" role="status">
                    <span className="done" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={36} strokeWidth={2} />
                    </span>
                    <h3>Demande transmise</h3>
                    <p>
                      {submittedResult.profile === "existing"
                        ? "Notre service client prend en charge votre demande de suivi et vous recontacte rapidement."
                        : "Notre équipe étudie votre besoin et revient vers vous rapidement."}
                    </p>
                    <button type="button" className="btn secondary" onClick={handleRestart}>
                      Nouvelle demande
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>

                    <div className="fieldset">
                      <label className="fieldlabel" htmlFor="ct-city">
                        Ville d’intervention *
                      </label>
                      <select
                        id="ct-city"
                        className="field"
                        value={city}
                        aria-invalid={fieldErrors["ct-city"] ? "true" : undefined}
                        aria-describedby={fieldErrors["ct-city"] ? "err-ct-city" : undefined}
                        onChange={(e) => {
                          setCity(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "ct-city"));
                        }}
                      >
                        <option value="">Choisir une ville</option>
                        <option value="Casablanca">Casablanca</option>
                        <option value="Rabat">Rabat</option>
                        <option value="Marrakech">Marrakech</option>
                        {profile === "business" && (
                          <option value="Autre">Autre ville au Maroc (Personnel dédié / Clé en main / Chantier)</option>
                        )}
                      </select>
                      <FieldErrorText id="err-ct-city" message={fieldErrors["ct-city"]} />
                    </div>

                    {city === "Autre" && profile === "business" && (
                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ct-other-city">
                          Précisez la ville *
                        </label>
                        <input
                          id="ct-other-city"
                          className="field"
                          value={otherCity}
                          aria-invalid={fieldErrors["ct-other-city"] ? "true" : undefined}
                          aria-describedby={fieldErrors["ct-other-city"] ? "err-ct-other-city" : undefined}
                          onChange={(e) => {
                            setOtherCity(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "ct-other-city"));
                          }}
                          placeholder="Ex. Tanger, Agadir, Kénitra…"
                        />
                        <FieldErrorText id="err-ct-other-city" message={fieldErrors["ct-other-city"]} />
                      </div>
                    )}

                    <div className="fieldset">
                      <label className="fieldlabel" htmlFor="ct-service">
                        {profile === "existing" ? "Motif du suivi *" : "Service recherché *"}
                      </label>
                      <select
                        id="ct-service"
                        className="field"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                      >
                        {profile === "private" &&
                          PRIVATE_SERVICES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        {profile === "business" &&
                          BUSINESS_SERVICES.map((s) => (
                            <option key={s.label} value={s.label}>
                              {s.label}
                              {s.national ? " (Maroc sur étude)" : ""}
                            </option>
                          ))}
                        {profile === "existing" &&
                          SAV_SERVICES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                      </select>
                    </div>

                    {profile === "existing" && (
                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ct-ref">
                          Référence de demande ou date d&apos;intervention (facultatif)
                        </label>
                        <input
                          id="ct-ref"
                          className="field"
                          value={bookingRef}
                          onChange={(e) => setBookingRef(e.target.value)}
                          placeholder="Ex. #1042 ou passage du mardi"
                        />
                      </div>
                    )}

                    {profile === "business" && (
                      <div className="fieldset">
                        <label className="fieldlabel" htmlFor="ct-company">
                          Nom de l’entreprise *
                        </label>
                        <input
                          id="ct-company"
                          className="field"
                          autoComplete="organization"
                          value={company}
                          aria-invalid={fieldErrors["ct-company"] ? "true" : undefined}
                          aria-describedby={fieldErrors["ct-company"] ? "err-ct-company" : undefined}
                          onChange={(e) => {
                            setCompany(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "ct-company"));
                          }}
                        />
                        <FieldErrorText id="err-ct-company" message={fieldErrors["ct-company"]} />
                      </div>
                    )}

                    <div className="fieldset">
                      <label className="fieldlabel" htmlFor="ct-name">
                        Nom et prénom *
                      </label>
                      <input
                        id="ct-name"
                        className="field"
                        autoComplete="name"
                        value={name}
                        aria-invalid={fieldErrors["ct-name"] ? "true" : undefined}
                        aria-describedby={fieldErrors["ct-name"] ? "err-ct-name" : undefined}
                        onChange={(e) => {
                          setName(e.target.value);
                          setFieldErrors((p) => clearFieldErrorKey(p, "ct-name"));
                        }}
                      />
                      <FieldErrorText id="err-ct-name" message={fieldErrors["ct-name"]} />
                    </div>

                    <div className="fieldset">
                      <label className="fieldlabel" htmlFor="ct-phone">
                        Téléphone / WhatsApp *
                      </label>
                      <div style={{ display: "flex", gap: 6 }}>
                        <PhonePrefixSelect value={phonePrefix} onValueChange={setPhonePrefix} />
                        <input
                          id="ct-phone"
                          type="tel"
                          autoComplete="tel"
                          className="field"
                          value={phoneNumber}
                          aria-invalid={fieldErrors["ct-phone"] ? "true" : undefined}
                          aria-describedby={fieldErrors["ct-phone"] ? "err-ct-phone" : undefined}
                          onChange={(e) => {
                            setPhoneNumber(e.target.value);
                            setFieldErrors((p) => clearFieldErrorKey(p, "ct-phone"));
                          }}
                          placeholder="06 XX XX XX XX"
                        />
                      </div>
                      <FieldErrorText id="err-ct-phone" message={fieldErrors["ct-phone"]} />
                    </div>

                    <div className="fieldset">
                      <label className="fieldlabel" htmlFor="ct-email">
                        E-mail (facultatif)
                      </label>
                      <input
                        id="ct-email"
                        type="email"
                        autoComplete="email"
                        className="field"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div className="fieldset">
                      <label className="fieldlabel" htmlFor="ct-message">
                        Votre message (facultatif)
                      </label>
                      <textarea
                        id="ct-message"
                        className="field"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Précisez votre demande…"
                      />
                    </div>

                    {error && (
                      <p className="error" role="alert">
                        {error}
                      </p>
                    )}

                    <FormPrivacyNotice
                      variant={
                        profile === "existing"
                          ? "sav"
                          : profile === "business"
                            ? "devis"
                            : "contact"
                      }
                      className="mb-3"
                    />

                    <button type="submit" disabled={isSubmitting} className="btn full">
                      {isSubmitting ? "Envoi…" : "Envoyer ma demande →"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Nos interlocuteurs */}
        <section className="sections white" id="coordonnees">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos interlocuteurs</span>
              <h2>Des équipes dédiées selon votre profil</h2>
              <p>
                Sélectionnez votre profil pour être orienté directement vers le bon pôle.
              </p>
            </div>
            <div className="contactGrid">
              <article className="info">
                <h3>Particuliers</h3>
                <p>Réservation, abonnement et demandes de devis.</p>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => selectProfile("private", true)}
                >
                  Contacter l’équipe
                </button>
              </article>
              <article className="info">
                <h3>Entreprises</h3>
                <p>Contrats, entretien des locaux, personnel dédié et nettoyage clé en main.</p>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => selectProfile("business", true)}
                >
                  Contacter l’équipe B2B
                </button>
              </article>
              <article className="info">
                <h3>Service client</h3>
                <p>Suivi, modification, facturation ou réclamation.</p>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => selectProfile("existing", true)}
                >
                  Contacter le service client
                </button>
              </article>
            </div>
          </div>
        </section>

        {/* Nos zones d'intervention */}
        <section className="sections soft" id="zones">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Nos zones d’intervention</span>
              <h2>Trois villes opérationnelles</h2>
              <p>Disponibilité selon le service et les quartiers couverts.</p>
            </div>
            <div className="contactGrid">
              <article className="info">
                <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={16} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                  <span>Casablanca</span>
                </h3>
                <p>
                  {config.bureau_casa_address ||
                    "36, boulevard d’Anfa, Résidence Anafee A, n°78, 7e étage, Casablanca"}
                </p>
              </article>
              <article className="info">
                <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={16} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                  <span>Rabat</span>
                </h3>
                <p>
                  {config.bureau_rabat_address ||
                    "Av. Hassan II, centre commercial Reda, porte G, appt. 49."}
                </p>
              </article>
              <article className="info">
                <h3 style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={16} strokeWidth={2} className="text-[#007e6d] shrink-0" aria-hidden="true" />
                  <span>Marrakech</span>
                </h3>
                <p>Zone d’intervention opérationnelle (services selon les quartiers couverts).</p>
              </article>
            </div>
            <div className="info" style={{ marginTop: 16 }}>
              <h3>Entreprises : projets nationaux sur étude</h3>
              <p>
                Personnel de ménage dédié, Nettoyage clé en main et Fin de chantier entreprises, sur étude de votre projet.
                Les autres services suivent leur couverture locale.
              </p>
              <Link href="/services/entreprise/gestion-rh" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                Personnel de ménage dédié
              </Link>{" "}
              ·{" "}
              <Link href="/services/entreprise/gestion-360" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                Nettoyage clé en main
              </Link>{" "}
              ·{" "}
              <Link href="/services/entreprise/menage-fin-chantier" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                Fin de chantier entreprises
              </Link>
            </div>
          </div>
        </section>

        {/* Références B2B */}
        <section className="sections white" id="references-b2b">
          <div className="container">
            <h3>Ils nous font confiance</h3>
            <p>Des entreprises de secteurs différents nous confient leurs besoins de propreté.</p>
            <div aria-label="Références professionnelles Agence Ménage" className="v51-refs">
              {CLIENT_REFS.map((ref) => (
                <article key={ref.name} className="v51-ref">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" height={64} loading="lazy" src={ref.logo} width={160} />
                  <strong>{ref.name}</strong>
                  <small>{ref.sector}</small>
                </article>
              ))}
            </div>
            <p className="v51-ref-note">Références clients Agence Ménage, toutes offres confondues.</p>
          </div>
        </section>

        {/* Carrières */}
        <section className="sections soft" id="recrutement">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Carrières</span>
              <h2>Vous recherchez un emploi ?</h2>
              <p>Postulez directement dans notre espace recrutement.</p>
              <Link className="btn secondary" href="/espace-employe">
                Déposer ma candidature
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ 6 questions */}
        <section className="sections white" id="faq">
          <div className="container">
            <div className="heading">
              <span className="eyebrow">Aide &amp; repères</span>
              <h2>Questions fréquentes</h2>
            </div>
            <div className="faqCols">
              <details><summary>Comment réserver une prestation de ménage ?</summary><p>Choisissez le service recherché dans le formulaire ou rendez-vous sur la page dédiée pour une réservation.</p></details>
              <details><summary>Comment demander un devis entreprise ?</summary><p>Sélectionnez le parcours professionnel et indiquez votre société, votre ville et le service souhaité.</p></details>
              <details><summary>Comment modifier une réservation ?</summary><p>Choisissez « Je suis déjà client » et le motif correspondant.</p></details>
              <details><summary>Intervenez-vous à Marrakech ?</summary><p>Oui, selon les services et les quartiers couverts. Nos solutions Personnel de ménage dédié, Nettoyage clé en main et Fin de chantier entreprises sont étudiées à l’échelle nationale.</p></details>
              <details><summary>Puis-je postuler via le formulaire commercial ?</summary><p>Non. Les candidatures passent par un espace de recrutement distinct.</p></details>
              <details><summary>Une demande de devis vaut-elle réservation ?</summary><p>Non, une demande doit être étudiée et confirmée par notre équipe.</p></details>
            </div>
          </div>
        </section>
      </main>

      <Suspense fallback={null}>
        <ContactSearchParamsSync onProfileChange={setProfile} />
      </Suspense>
      <Footer />
    </div>
  );
}
