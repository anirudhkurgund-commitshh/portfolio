import React from "react";
import { cn } from "@/lib/utils/cn";

type Env = "organic" | "cosmic" | "neo" | "ocean";

interface SectionWrapperProps {
  "data-env"?: Env;
  id?: string;
  className?: string;
  children: React.ReactNode;
  revealSlot?: React.ReactNode;
}

export function SectionWrapper({
  "data-env": env,
  id,
  className,
  children,
  revealSlot,
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      data-env={env}
      style={
        env
          ? {
              backgroundColor: "var(--env-bg)",
              color: "var(--env-light, var(--env-chalk, var(--env-mist, #e9e7df)))",
            }
          : undefined
      }
      className={cn("relative w-full", className)}
    >
      {revealSlot}
      {children}
    </section>
  );
}

export default SectionWrapper;
