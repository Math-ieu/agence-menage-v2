"use client";

import React from "react";
import type { Holiday } from "@/lib/api";
import { findMatchingHoliday } from "@/lib/pricing";
import { Calendar } from "lucide-react";

interface HolidayNoticeProps {
  dateStr?: string;
  holidays?: Holiday[];
  surchargeAmount?: number;
  className?: string;
}

export const HolidayNotice: React.FC<HolidayNoticeProps> = ({
  dateStr,
  holidays,
  surchargeAmount,
  className = "",
}) => {
  if (!dateStr || !holidays || holidays.length === 0) return null;

  const holiday = findMatchingHoliday(dateStr, holidays);
  if (!holiday || !holiday.majoration_pourcentage) return null;

  const holidayName = holiday.type_display || holiday.type;

  return (
    <div
      className={`mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2.5 text-left animate-in fade-in transition-all ${className}`}
    >
      <Calendar size={16} className="text-amber-700 shrink-0 mt-0.5" />
      <div className="flex-1">
        <div>
          <strong className="font-bold">
            Jour férié — {holidayName} (+{holiday.majoration_pourcentage}%) :
          </strong>{" "}
          Une majoration tarifaire s&apos;applique pour toute intervention réalisée sur cette date
          {surchargeAmount && surchargeAmount > 0 ? (
            <span className="font-bold text-amber-800">
              {" "}
              (+{Math.round(surchargeAmount)} MAD)
            </span>
          ) : null}
          .
        </div>
      </div>
    </div>
  );
};

export default HolidayNotice;
