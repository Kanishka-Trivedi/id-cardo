"use client";

import React from "react";

const GLOW_CIRCLES = [
  { left: "13%", top: "33%", color: "208,18,255" },
  { left: "50%", top: "33%", color: "18,255,46" },
  { left: "86%", top: "33%", color: "252,227,0" },
  { left: "13%", top: "78%", color: "94,255,0" },
  { left: "50%", top: "78%", color: "0,204,255" },
  { left: "86%", top: "78%", color: "254,0,4" },
];

export default function ShellBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[var(--backdrop-opacity)]"
    >
      {GLOW_CIRCLES.map((circle, idx) => (
        <div
          key={idx}
          className="absolute w-[2400px] h-[2400px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: circle.left,
            top: circle.top,
            background: `radial-gradient(closest-side, rgba(${circle.color},0.436) 0%, rgba(${circle.color},0.144) 40%, rgba(${circle.color},0.035) 60%, rgba(${circle.color},0) 100%)`,
          }}
        />
      ))}
    </div>
  );
}
