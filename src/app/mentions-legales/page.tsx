import { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Building2, Globe, Shield, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Mentions légales | Agence Ménage",
  description:
    "Mentions légales du site www.agencemenage.ma édité par Agence Ménage — services de nettoyage professionnel à Casablanca et Rabat.",
  alternates: {
    canonical: "/mentions-legales",
  },
};

export default function MentionsLegalesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-slate-50">
        <section className="bg-primary py-16 text-white">
          <div className="container mx-auto px-6 max-w-4xl text-center">
            <div className="inline-flex items-center justify-center rounded-full bg-white/10 p-3 mb-4">
              <Building2 className="w-8 h-8 text-secondary" />
            </div>
            <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
              Mentions légales
            </h1>
            <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto">
              Informations réglementaires relatives à l&apos;édition et à l&apos;hébergement du site www.agencemenage.ma.
            </p>
          </div>
        </section>

        <section className="py-14">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-slate-200 space-y-8 text-slate-700 leading-relaxed">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary shrink-0" />
                  1. Éditeur du site
                </h2>
                <p>
                  Le site <strong>www.agencemenage.ma</strong> est édité par <strong>Agence Ménage</strong>, entreprise spécialisée dans les prestations de nettoyage et services associés pour particuliers, entreprises et conciergeries Airbnb au Maroc (Casablanca &amp; Rabat).
                </p>
                <p className="mt-2">
                  <strong>Co-fondateurs :</strong> Mehdi HARIT &amp; Julien COSTAN ZANON.
                </p>
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary shrink-0" />
                  2. Hébergement &amp; infrastructure
                </h2>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>Site web public :</strong> hébergé sur l&apos;infrastructure cloud Vercel (Vercel Inc.).
                  </li>
                  <li>
                    <strong>API applicative &amp; stockage sécurisé :</strong> hébergés sur infrastructure cloud Railway avec chiffrement TLS en transit et stockage cloisonné des documents.
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary shrink-0" />
                  3. Propriété intellectuelle &amp; responsabilité
                </h2>
                <p>
                  L&apos;ensemble des contenus présents sur ce site (textes, visuels, logos, charte graphique, calculateurs et ressources éditoriales) est la propriété exclusive d&apos;Agence Ménage ou fait l&apos;objet d&apos;une autorisation d&apos;utilisation. Toute reproduction, représentation ou diffusion sans accord préalable écrit est interdite.
                </p>
                <p className="mt-2">
                  Les estimations tarifaires en ligne sont fournies à titre indicatif selon les informations saisies et sont confirmées lors de la prise en charge commerciale.
                </p>
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary shrink-0" />
                  4. Données personnelles &amp; contact
                </h2>
                <p>
                  Pour toute information relative au traitement de vos données personnelles et à la gestion des cookies conformément à la Loi n° 09-08, consultez notre{" "}
                  <Link href="/politique-de-confidentialite" className="font-semibold text-primary underline underline-offset-2">
                    Politique de confidentialité
                  </Link>
                  . Pour joindre nos équipes à Casablanca ou Rabat, rendez-vous sur la page{" "}
                  <Link href="/contact" className="font-semibold text-primary underline underline-offset-2">
                    Contact
                  </Link>{" "}
                  ou écrivez à{" "}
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
