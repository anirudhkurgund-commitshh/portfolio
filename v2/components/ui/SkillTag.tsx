import React from "react";
import { cn } from "@/lib/utils/cn";

type Level = "experienced" | "familiar" | "learning";

interface SkillTagProps {
  label: string;
  level?: Level;
  className?: string;
}

const levelClasses: Record<Level, string> = {
  experienced:
    "bg-neo-acid/10 text-neo-acid border border-neo-acid/30",
  familiar:
    "bg-neo-orange/10 text-neo-orange border border-neo-orange/30",
  learning:
    "bg-neo-chalk/10 text-neo-chalk/70 border border-neo-chalk/20",
};

export function SkillTag({ label, level = "familiar", className }: SkillTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-0.5 text-xs font-medium",
        levelClasses[level],
        className
      )}
    >
      {label}
    </span>
  );
}

export default SkillTag;
