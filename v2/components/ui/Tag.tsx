import React from "react";
import { cn } from "@/lib/utils/cn";

interface TagProps {
  label: string;
  className?: string;
}

export function Tag({ label, className }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-neo-chalk/20 bg-neo-bg px-3 py-0.5 text-xs font-medium text-neo-chalk",
        className
      )}
    >
      {label}
    </span>
  );
}

export default Tag;
