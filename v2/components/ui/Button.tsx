"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost";

type ButtonBaseProps = {
  variant?: Variant;
  className?: string;
  disabled?: boolean;
  children?: React.ReactNode;
};

type ButtonAsButton = ButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    as?: "button";
    href?: never;
  };

type ButtonAsAnchor = ButtonBaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps> & {
    as: "a";
    href?: string;
  };

type ButtonProps = ButtonAsButton | ButtonAsAnchor;

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-hero-accent text-hero-bg font-semibold hover:opacity-90 focus-visible:ring-2 focus-visible:ring-hero-accent focus-visible:ring-offset-2 focus-visible:ring-offset-hero-bg",
  secondary:
    "border border-hero-light/40 text-hero-light hover:border-hero-light/80 focus-visible:ring-2 focus-visible:ring-hero-light/50",
  ghost:
    "text-hero-light/70 hover:text-hero-light focus-visible:ring-2 focus-visible:ring-hero-light/30",
};

const baseClass =
  "inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm transition-all duration-200 outline-none";

export function Button({
  variant = "primary",
  className,
  disabled,
  children,
  as,
  ...props
}: ButtonProps) {
  const classes = cn(
    baseClass,
    variantClasses[variant],
    disabled && "cursor-not-allowed opacity-40 pointer-events-none",
    className
  );

  if (as === "a") {
    const { href, ...rest } = props as ButtonAsAnchor;
    return (
      <a
        href={href}
        data-magnetic
        aria-disabled={disabled}
        className={classes}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      {...(props as ButtonAsButton)}
      disabled={disabled}
      data-magnetic
      aria-disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}

export default Button;
