import React from "react";

const STATS = [
  {
    value: "4,7",
    star: true,
    label: "41 avis Google",
  },
  {
    value: "+100",
    star: false,
    label: "clients en abonnement, particuliers et pros",
  },
  {
    value: "150",
    star: false,
    label: "prestations par semaine en moyenne",
  },
  {
    value: "+10",
    star: false,
    label: "conciergeries Airbnb nous confient leurs logements",
  },
];

export default function StatsBand() {
  return (
    <div className="bg-white border-y border-[#e6efeb]">
      <div className="max-w-[1200px] mx-auto px-[18px] sm:px-[22px] lg:px-[36px] grid grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, idx) => (
          <div
            key={stat.label}
            className={[
              "py-[16px] px-[8px] md:py-[24px] md:px-[14px] text-center",
              idx % 2 === 0 ? "border-r border-[#eef3f1]" : "lg:border-r lg:border-[#eef3f1]",
              idx === 3 ? "lg:border-r-0" : "",
              idx < 2 ? "border-b border-[#eef3f1] lg:border-b-0" : "",
            ].join(" ")}
          >
            <b className="block text-[23px] md:text-[30px] font-extrabold tracking-[-0.03em] text-[#153d38] leading-[1.1]">
              {stat.value}
              {stat.star && (
                <span
                  aria-hidden="true"
                  className="text-[#f4b400] text-[15px] align-middle ml-1"
                >
                  ★
                </span>
              )}
            </b>
            <span className="block mt-1 text-[11px] md:text-[12.5px] text-[#648079] leading-[1.35]">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
