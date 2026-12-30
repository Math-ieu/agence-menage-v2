"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { validatePromoCode } from "@/lib/api";
import { pushDataLayer } from "@/lib/v32-utils";
import { Ticket, CheckCircle2, AlertCircle } from "lucide-react";

export interface AppliedPromo {
  id: number;
  code: string;
  name: string;
  reduction: number;
  reduction_type: 'pourcentage' | 'montant_fixe';
  promo_type: 'simple' | 'bd';
  campaign_id?: string;
}

interface PromoCodeInputProps {
  segment: 'particulier' | 'entreprise';
  service: string;
  onApplyPromo: (promo: AppliedPromo | null) => void;
  getPhoneNumber?: () => string;
  city?: string;
  bookingMode?: string;
  orderAmount?: number;
  placement?: string;
  campaignId?: string;
}

export default function PromoCodeInput({
  segment,
  service,
  onApplyPromo,
  getPhoneNumber,
  city,
  bookingMode,
  orderAmount,
  placement = "booking_form",
  campaignId,
}: PromoCodeInputProps) {
  const [hasPromo, setHasPromo] = useState<string>("no");
  const [code, setCode] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const urlCheckedRef = useRef<boolean>(false);
  const requestIdRef = useRef<number>(0);

  const verifyPromo = useCallback(async (rawCode: string) => {
    const cleaned = rawCode.trim();
    if (!cleaned) {
      setErrorMsg("Veuillez saisir un code promo.");
      return;
    }

    const reqId = ++requestIdRef.current;
    const phone = getPhoneNumber ? getPhoneNumber() : "";

    setLoading(true);
    setErrorMsg("");
    try {
      const res = await validatePromoCode(cleaned, segment, service, phone, {
        city,
        bookingMode,
        orderAmount,
      });

      // Ignore stale responses if another verification or reset happened while in flight
      if (reqId !== requestIdRef.current) return;

      const resolvedCampaignId = res?.campaign_id || campaignId;
      const baseTrack: Record<string, unknown> = {
        promo_code: res?.code || cleaned,
        service,
        audience: segment,
        placement,
      };
      if (city) baseTrack.city = city;
      if (resolvedCampaignId) baseTrack.campaign_id = resolvedCampaignId;

      if (res && res.valid) {
        const promoPayload: AppliedPromo = {
          id: res.id,
          code: res.code,
          name: res.name,
          reduction: res.reduction,
          reduction_type: res.reduction_type,
          promo_type: res.promo_type,
          ...(res.campaign_id ? { campaign_id: res.campaign_id } : {}),
        };
        setAppliedPromo(promoPayload);
        onApplyPromo(promoPayload);
        setErrorMsg("");
        pushDataLayer({
          event: "promo_apply_success",
          promo_id: promoPayload.id,
          ...baseTrack,
        });
      } else {
        setAppliedPromo(null);
        onApplyPromo(null);
        setErrorMsg(
          res?.message ||
            "Ce code promotionnel n'est pas valide ou n'est pas applicable à cette prestation."
        );
        pushDataLayer({
          event: "promo_apply_rejected",
          ...baseTrack,
        });
      }
    } catch {
      if (reqId !== requestIdRef.current) return;
      setErrorMsg("Erreur lors de la validation du code. Veuillez réessayer.");
      setAppliedPromo(null);
      onApplyPromo(null);
      const rejectTrack: Record<string, unknown> = {
        event: "promo_apply_rejected",
        promo_code: cleaned,
        service,
        audience: segment,
        placement,
      };
      if (city) rejectTrack.city = city;
      if (campaignId) rejectTrack.campaign_id = campaignId;
      pushDataLayer(rejectTrack);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [bookingMode, campaignId, city, getPhoneNumber, onApplyPromo, orderAmount, placement, segment, service]);

  useEffect(() => {
    if (urlCheckedRef.current || typeof window === "undefined") return;
    urlCheckedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const urlPromo = (params.get("promo") || params.get("promo_code") || "").trim();
    if (urlPromo) {
      const upper = urlPromo.toUpperCase();
      setHasPromo("yes");
      setCode(upper);
      void verifyPromo(upper);
    }
  }, [verifyPromo]);

  const handleVerify = () => {
    void verifyPromo(code);
  };

  const handleReset = () => {
    requestIdRef.current += 1;
    setLoading(false);
    setHasPromo("no");
    setCode("");
    setAppliedPromo(null);
    setErrorMsg("");
    onApplyPromo(null);
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm mt-6">
      <div className="flex items-center gap-2 mb-3">
        <Ticket className="w-5 h-5 text-teal-600" />
        <h3 className="font-semibold text-slate-800 text-base">Code Promotionnel</h3>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-sm text-slate-600 mb-2 block font-medium">
            Disposez-vous d&apos;un code promo ?
          </Label>
          <RadioGroup
            value={hasPromo}
            onValueChange={(val) => {
              setHasPromo(val);
              if (val === "no") {
                handleReset();
              }
            }}
            className="flex gap-4 mt-1"
          >
            <div className="flex items-center space-x-2 cursor-pointer">
              <RadioGroupItem value="no" id="promo-no" />
              <Label htmlFor="promo-no" className="cursor-pointer font-normal text-slate-700">Non</Label>
            </div>
            <div className="flex items-center space-x-2 cursor-pointer">
              <RadioGroupItem value="yes" id="promo-yes" />
              <Label htmlFor="promo-yes" className="cursor-pointer font-normal text-slate-700">Oui</Label>
            </div>
          </RadioGroup>
        </div>

        {hasPromo === "yes" && (
          <div className="space-y-3 pt-2">
            {!appliedPromo ? (
              <div className="flex gap-2">
                <Input
                  placeholder="Saisissez votre code promo"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleVerify();
                    }
                  }}
                  className="flex-1 uppercase font-mono tracking-wider border-slate-200 focus:border-teal-500 focus:ring-teal-500"
                  disabled={loading}
                />
                <Button
                  type="button"
                  onClick={handleVerify}
                  disabled={loading}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-5 transition-colors"
                >
                  {loading ? "Vérification..." : "Vérifier"}
                </Button>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-emerald-900">
                    Code promo &quot;{appliedPromo.code}&quot; appliqué !
                  </p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    {appliedPromo.name} : -{appliedPromo.reduction_type === 'pourcentage' ? `${appliedPromo.reduction}%` : `${appliedPromo.reduction} MAD`}
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs text-emerald-800 underline hover:text-emerald-900 font-medium mt-1.5 block"
                  >
                    Retirer le code promo
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-100 rounded-lg p-3 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm font-medium text-rose-900 flex-1">
                  {errorMsg}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
