import React from "react";
import { cn } from "@/lib/utils/cn";
import type { LucideIcon } from "lucide-react";

interface SVGFallbackProps {
  icon: LucideIcon;
  size?: number;
  className?: string;
  label?: string;
}

export function SVGFallback({
  icon: Icon,
  size = 40,
  className,
  label = "Project thumbnail placeholder",
}: SVGFallbackProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex w-full items-center justify-center bg-neo-bg/60",
        className
      )}
    >
      <Icon size={size} strokeWidth={1.5} className="text-neo-chalk/40" />
    </div>
  );
}

export default SVGFallback;
