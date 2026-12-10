import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-[var(--shell-line)] bg-[var(--shell-tint)] text-[var(--foreground)]",
        secondary: "border-[var(--shell-line)] bg-[var(--secondary)] text-[var(--secondary-foreground)]",
        outline: "border-[var(--shell-line)] bg-transparent text-[var(--muted-foreground)]",
        success: "border-transparent bg-[rgb(20_184_166_/_0.12)] text-[var(--success)]",
        warning: "border-transparent bg-[rgb(245_165_36_/_0.14)] text-[var(--brand-text)]",
        destructive: "border-transparent bg-[rgb(228_0_20_/_0.1)] dark:bg-[rgb(255_101_104_/_0.14)] text-[var(--destructive)]",
        info: "border-[var(--shell-line)] bg-[var(--shell-tint)] text-[var(--shell-ink)]",
        violet: "border-[var(--shell-line)] bg-[var(--shell-tint)] text-[var(--secondary-foreground)]",
        cyan: "border-[var(--shell-line)] bg-[var(--shell-tint)] text-[var(--secondary-foreground)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
