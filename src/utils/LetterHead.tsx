"use client";

import React from "react";

interface LetterHeadProps {
  logo?: string; // base64 or URL
  name: string;
  tagline?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  gstNumber?: string;
  footerNote?: string;
  children: React.ReactNode;
}

export default function LetterHead({
  logo,
  name,
  tagline,
  address,
  phone,
  email,
  website,
  gstNumber,
  footerNote,
  children,
}: LetterHeadProps) {
  return (
    <div
      className="mx-auto bg-white text-neutral-900"
      style={{
        maxWidth: "820px",
        minHeight: "1120px", // A4 height
      }}
    >
      {/* ================= HEADER ================= */}
      <header className="relative border-b border-neutral-200 px-10 py-6">
        {/* Accent Bar */}
        <div className="absolute left-0 top-0 h-full w-1 bg-neutral-900" />

        <div className="flex items-center justify-between gap-6">
          {/* LOGO */}
          <div className="flex items-center gap-4">
            {logo ? (
              <img
                src={logo}
                alt="Company Logo"
                className="h-14 object-contain"
              />
            ) : (
              <div className="h-14 w-14 rounded bg-neutral-200" />
            )}

            <div>
              <h1 className="text-xl font-semibold tracking-wide uppercase">
                {name}
              </h1>
              {tagline && (
                <p className="text-xs text-neutral-500">{tagline}</p>
              )}
            </div>
          </div>

          {/* COMPANY META */}
          <div className="text-right text-xs leading-relaxed text-neutral-600">
            {address && <p>{address}</p>}
            {phone && <p>{phone}</p>}
            {email && <p>{email}</p>}
            {website && <p>{website}</p>}
            {gstNumber && (
              <p className="font-medium text-neutral-800">
                GST: {gstNumber}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* ================= BODY ================= */}
      <main className="px-10 py-10 text-[15px] leading-relaxed">
        {children}
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="mt-auto border-t border-neutral-200 px-10 py-4 text-xs text-neutral-500">
        <div className="flex items-center justify-between">
          <p>
            {footerNote ??
              "This is a system-generated document and does not require a signature."}
          </p>
          <p className="tracking-wide">
            © {new Date().getFullYear()} {name}
          </p>
        </div>
      </footer>
    </div>
  );
}
