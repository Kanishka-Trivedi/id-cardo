"use client";

import React from "react";

export const BRAND_LOGOS = {
  landing: "/brand/iCardo ERP Logo.svg",
  erp: "/brand/iCardo ERP Logo.svg",
  admin: "/brand/iCardo Console Logo.svg",
  school: "/brand/iCardo Campus Logo.svg",
  teacher: "/brand/iCardo Campus Logo.svg",
  reseller: "/brand/iCardo Partner Logo.svg",
};

export default function BrandLogo({
  role = "landing",
  className = "h-7 w-auto object-contain",
  alt,
  isCollapsed = false,
}) {
  // Keep Manufacturer (plant) branding unchanged
  if (role === "plant") {
    return (
      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-base shadow-sm shrink-0 bg-emerald-600">
        IC
      </div>
    );
  }

  const src = BRAND_LOGOS[role] || BRAND_LOGOS.landing;
  const defaultAlt =
    role === "admin"
      ? "iCardo Console"
      : role === "reseller"
      ? "iCardo Partner"
      : role === "school" || role === "teacher"
      ? "iCardo Campus"
      : "iCardo ERP";

  return (
    <div className="bg-white rounded-lg px-2 py-1 flex items-center justify-center shrink-0 shadow-xs">
      <img
        src={src}
        alt={alt || defaultAlt}
        className={
          isCollapsed
            ? "h-7 w-7 object-contain object-left"
            : className
        }
      />
    </div>
  );
}
