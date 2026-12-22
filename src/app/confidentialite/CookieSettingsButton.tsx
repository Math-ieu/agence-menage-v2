"use client";

import React from "react";
import { openCookieSettings } from "@/lib/consent";

export default function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      style={{
        padding: "10px 18px",
        borderRadius: 999,
        border: "1.5px solid #04685e",
        background: "#04685e",
        color: "#fff",
        fontWeight: 700,
        fontSize: 13.5,
        cursor: "pointer",
      }}
    >
      Gérer mes cookies
    </button>
  );
}
