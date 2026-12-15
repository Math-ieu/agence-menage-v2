"use client";

import React from "react";

export function FieldErrorText({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      style={{
        color: "#b42318",
        fontSize: 12,
        fontWeight: 600,
        margin: "5px 0 0",
        lineHeight: 1.4,
      }}
    >
      {message}
    </p>
  );
}
