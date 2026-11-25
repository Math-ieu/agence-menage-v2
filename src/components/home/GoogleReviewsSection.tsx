import React from "react";
import { GOOGLE_REVIEWS_URL } from "@/lib/v32-utils";

interface GoogleReviewItem {
  author: string;
  meta?: string;
  quote: string;
  translated?: boolean;
}

const REVIEWS: GoogleReviewItem[] = [
  {
    author: "Fatima Ezzahra L.",
    meta: "Grand ménage",
    quote:
      "« Les deux filles sont arrivées très ponctuellement… J'ai particulièrement apprécié le fait qu'elles demandent toujours avant de déplacer quelque chose. Le résultat est impeccable, tout est super propre, jusque dans les détails ! »",
  },
  {
    author: "Mehdi E.",
    quote:
      "« Excellent service de ménage ! Équipe professionnelle, ponctuelle et minutieuse. Je recommande vivement. Merci pour votre sérieux. »",
  },
  {
    author: "Yas Y.",
    quote:
      "« Je recommande vivement votre service. L'intervenante était ponctuelle, professionnelle et a fait un excellent travail. Tout était impeccable. Je referai appel à vous et je vous recommanderai. »",
    translated: true,
  },
];

export default function GoogleReviewsSection() {
  return (
    <section id="avis" className="py-[56px] md:py-[76px] bg-white">
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px]">
        {/* Header with Google Score Card */}
        <div className="flex flex-wrap justify-between items-end gap-[20px] mb-[24px]">
          <div>
            <span className="block text-[11px] tracking-[1.65px] font-extrabold uppercase text-[#007d6d]">
              AVIS CLIENTS
            </span>
            <h2 className="text-[27px] md:text-[clamp(28px,3.5vw,39px)] font-extrabold text-[#153d38] tracking-[-0.035em] leading-[1.12] mt-[9px] mb-[13px]">
              Ce que disent nos clients.
            </h2>
            <p className="text-[13px] md:text-[16px] text-[#648079] max-w-[720px] m-0 leading-[1.55]">
              Des avis publiés sur Google par de vrais clients, particuliers et entreprises.
            </p>
          </div>

          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-[14px] bg-[#f7faf9] border border-[#e1ece7] rounded-[16px] px-[18px] py-[14px] hover:border-[#b8dcd0] transition-colors"
          >
            <span className="text-[40px] font-extrabold tracking-[-0.04em] text-[#153d38] leading-none">
              4,7
            </span>
            <span>
              <span
                aria-hidden="true"
                className="block text-[#f4b400] text-[18px] leading-tight tracking-[1px]"
              >
                ★★★★★
              </span>
              <small className="block text-[#648079] text-[12px] leading-snug">
                41 avis sur Google
              </small>
              <small className="block text-[#007d6d] text-[12px] font-extrabold leading-snug">
                Lire tous les avis →
              </small>
            </span>
          </a>
        </div>

        {/* 3 Real Google Review Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-[16px] mt-[4px]">
          {REVIEWS.map((review) => (
            <figure
              key={review.author}
              className="m-0 border border-[#dcefe6] rounded-[16px] p-[20px_20px_18px] bg-[#fbfdfc] flex flex-col"
            >
              <span
                aria-label="5 étoiles sur 5"
                className="text-[#f4b400] text-[16px] tracking-[1px]"
              >
                ★★★★★
              </span>

              <blockquote className="mt-[10px] mb-[14px] mx-0 text-[13px] md:text-[14px] leading-[1.6] text-[#2d5048] flex-1">
                {review.quote}
              </blockquote>

              <figcaption className="text-[12px] text-[#7a968e]">
                <b className="text-[#153d38] font-extrabold">{review.author}</b>
                {review.meta && <> · {review.meta}</>}
                {" · Avis Google"}
                {review.translated && (
                  <>
                    {" · "}
                    <i className="italic">traduit de l&apos;anglais</i>
                  </>
                )}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-[18px]">
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-[8px] min-h-[48px] px-[19px] py-[12px] rounded-[10px] font-extrabold text-[13px] bg-white text-[#006658] border border-[#98cdc1] hover:bg-[#f4fbf8] hover:-translate-y-[1px] transition-all"
          >
            Lire les 41 avis sur Google ↗
          </a>
        </div>
      </div>
    </section>
  );
}
