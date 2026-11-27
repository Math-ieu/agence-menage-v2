import { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ShieldCheck, Lock, FileText, Cookie } from "lucide-react";

export const metadata: Metadata = {
  title: "Politique de confidentialité & Loi 09-08 | Agence Ménage",
  description:
    "Politique de protection des données personnelles d'Agence Ménage (Casablanca & Rabat) conforme à la Loi 09-08 (CNDP) et aux principes RGPD.",
  alternates: {
    canonical: "/politique-de-confidentialite",
  },
};

export default function PolitiqueConfidentialitePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-slate-50">
        <section className="bg-primary py-16 text-white">
          <div className="container mx-auto px-6 max-w-4xl text-center">
            <div className="inline-flex items-center justify-center rounded-full bg-white/10 p-3 mb-4">
              <ShieldCheck className="w-8 h-8 text-secondary" />
            </div>
            <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
              Politique de confidentialité
            </h1>
            <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto">
              Protection des données à caractère personnel conforme à la Loi marocaine n° 09-08 (CNDP) et aux standards internationaux de sécurité.
            </p>
          </div>
        </section>

        <section className="py-14">
          <div className="container mx-auto px-6 max-w-4xl space-y-8">
            <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-slate-200 space-y-8 text-slate-700 leading-relaxed">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary shrink-0" />
                  1. Responsable du traitement &amp; cadre légal
                </h2>
                <p>
                  Les données collectées sur le site <strong>www.agencemenage.ma</strong> sont traitées par <strong>Agence Ménage</strong> (Casablanca et Rabat, Maroc) dans le strict respect de la{" "}
                  <strong>Loi n° 09-08</strong> promulguée par le Dahir n° 1-09-15 du 18 février 2009 relative à la protection des personnes physiques à l&apos;égard du traitement des données à caractère personnel, sous le contrôle de la{" "}
                  <strong>CNDP</strong> (Commission Nationale de contrôle de la protection des Données à caractère Personnel), ainsi que des principes directeurs du RGPD lorsque applicables.
                </p>
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3">
                  2. Données collectées &amp; finalités
                </h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Réservations et demandes de devis :</strong> identité, coordonnées téléphoniques / WhatsApp, email, adresse et paramètres de prestation afin d&apos;établir votre estimation, planifier l&apos;intervention, assurer le suivi client et la facturation.
                  </li>
                  <li>
                    <strong>Recrutement (Espace Employé) :</strong> nom, coordonnées, expérience et disponibilité afin d&apos;étudier votre candidature aux postes d&apos;intervenant(e)s.
                  </li>
                  <li>
                    <strong>Service Auxiliaire de vie / Garde-malade :</strong> les précisions de mobilité ou d&apos;état de santé éventuellement renseignées sont strictement nécessaires à l&apos;adaptation de la prise en charge. Elles font l&apos;objet d&apos;une protection renforcée et sont consultables uniquement au sein de notre back-office sécurisé, sans diffusion en clair dans les courriels ou notifications de suivi.
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-primary shrink-0" />
                  3. Sécurité, accès &amp; conservation
                </h2>
                <p>
                  Toutes les communications entre votre navigateur et nos serveurs sont chiffrées via HTTPS/TLS. L&apos;accès aux dossiers clients, pièces justificatives et coordonnées est restreint aux seuls collaborateurs habilités selon leurs attributions (contrôle d&apos;accès basé sur les rôles) et journalisé. Les données sont conservées uniquement pour la durée nécessaire à la gestion de la relation commerciale, au traitement des candidatures et au respect des obligations légales et comptables en vigueur.
                </p>
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Cookie className="w-5 h-5 text-primary shrink-0" />
                  4. Cookies et mesure d&apos;audience (Consent Mode v2)
                </h2>
                <p>
                  Aucun cookie publicitaire ou outil de mesure d&apos;audience (Google Tag Manager / Google Ads) n&apos;est activé avant votre consentement explicite. Vous pouvez accepter ou refuser ces traceurs lors de votre première visite ou modifier votre choix à tout moment via le lien{" "}
                  <strong>« Gérer mes cookies »</strong> présent dans le pied de page.
                </p>
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3">
                  5. Vos droits (Loi 09-08)
                </h2>
                <p>
                  Conformément aux dispositions de la Loi n° 09-08, vous disposez d&apos;un droit d&apos;information, d&apos;accès, de rectification et d&apos;opposition (pour des motifs légitimes) concernant les données vous concernant. Pour exercer ces droits ou poser toute question relative à la confidentialité, vous pouvez nous contacter directement via notre{" "}
                  <Link href="/contact" className="font-semibold text-primary underline underline-offset-2">
                    formulaire de contact
                  </Link>{" "}
                  ou par email à{" "}
                  <a href="mailto:contact@agencemenage.ma" className="font-semibold text-primary underline underline-offset-2">
                    contact@agencemenage.ma
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
