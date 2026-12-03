import React from "react";
import { cn } from "@/lib/utils/cn";

type BadgeStatus = "active" | "in-development" | "completed";
type BadgeEnv = "projects" | "journey";

interface BadgeProps {
  status: BadgeStatus;
  env?: BadgeEnv;
  className?: string;
}

const projectsStatusClasses: Record<BadgeStatus, string> = {
  active:
    "bg-neo-acid/10 text-neo-acid border border-neo-acid/30",
  "in-development":
    "bg-neo-orange/10 text-neo-orange border border-neo-orange/30",
  completed:
    "bg-neo-chalk/10 text-neo-chalk border border-neo-chalk/20",
};

const journeyStatusClasses: Record<BadgeStatus, string> = {
  active:
    "bg-cosmic-accent/10 text-cosmic-accent border border-cosmic-accent/30",
  "in-development":
    "bg-cosmic-coral/10 text-cosmic-coral border border-cosmic-coral/30",
  completed:
    "bg-cosmic-mist/10 text-cosmic-mist border border-cosmic-mist/20",
};

const labels: Record<BadgeStatus, string> = {
  active: "Active",
  "in-development": "In Development",
  completed: "Completed",
};

export function Badge({ status, env = "projects", className }: BadgeProps) {
  const classes =
    env === "journey"
      ? journeyStatusClasses[status]
      : projectsStatusClasses[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        classes,
        className
      )}
    >
      {labels[status]}
    </span>
  );
}

export default Badge;
