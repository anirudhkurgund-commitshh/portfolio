import React from "react";
import { cn } from "@/lib/utils/cn";
import { Tag } from "./Tag";
import { Badge } from "./Badge";
import { SVGFallback } from "./SVGFallback";
import { Layers } from "lucide-react";

type ProjectStatus = "active" | "in-development" | "completed";

interface ProjectCardProps {
  title: string;
  description: string;
  techStack: string[];
  status: ProjectStatus;
  thumbnailSrc?: string;
  className?: string;
}

export function ProjectCard({
  title,
  description,
  techStack,
  status,
  thumbnailSrc,
  className,
}: ProjectCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-neo-chalk/10 bg-neo-bg transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(241,240,232,0.15)]",
        className
      )}
    >
      {/* Thumbnail */}
      <div className="relative h-48 w-full">
        {thumbnailSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnailSrc}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <SVGFallback icon={Layers} size={48} className="h-full" />
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-neo-chalk leading-snug">
            {title}
          </h3>
          <Badge status={status} env="projects" />
        </div>

        <p className="text-sm text-neo-chalk/60 leading-relaxed line-clamp-3">
          {description}
        </p>

        {techStack.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {techStack.map((tech) => (
              <Tag key={tech} label={tech} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default ProjectCard;
