import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  Pencil,
  Trash2,
} from "lucide-react";

import { projectStatusLabels } from "../types/carProject";

import type {
  CarProjectSummaryResponse,
} from "../types/carProject";

import {
  formatCurrency,
  formatPercentage,
} from "../utils/formatters";

interface ProjectCardProps {
  project: CarProjectSummaryResponse;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const statusColors: Record<number, string> = {
  0: "text-success",
  1: "text-warning",
  2: "text-info",
  3: "text-text-secondary",
};

export default function ProjectCard({
  project,
  onOpen,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  return (
    <article
      className="group overflow-hidden rounded-2xl
                 border border-border bg-surface
                 transition-all hover:border-primary/50"
    >
      <div className="relative aspect-video overflow-hidden
                      bg-background">

        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={project.name}
            className="h-full w-full object-cover
                       transition-transform duration-500
                       group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center
                          justify-center">
            <CarFront
              size={80}
              className="text-text-secondary/30"
            />
          </div>
        )}

        <div className="absolute left-4 top-4 rounded-full
                        bg-black/80 px-3 py-1.5 text-xs
                        font-semibold backdrop-blur-md">
          <span className={statusColors[project.status]}>
            ● {projectStatusLabels[project.status]}
          </span>
        </div>

        <div className="absolute right-4 top-4 flex gap-2">

          <button
            type="button"
            onClick={() => onEdit(project.id)}
            title="Projekt szerkesztése"
            aria-label="Projekt szerkesztése"
            className="rounded-lg bg-black/80 p-2.5
                       text-white backdrop-blur-md
                       hover:text-primary"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(project.id)}
            title="Projekt törlése"
            aria-label="Projekt törlése"
            className="rounded-lg bg-black/80 p-2.5
                       text-white backdrop-blur-md
                       hover:text-danger"
          >
            <Trash2 size={17} />
          </button>

        </div>

      </div>

      <div className="p-6">

        <h2 className="truncate text-xl font-bold">
          {project.name}
        </h2>

        <p className="mt-1 text-sm text-text-secondary">
          {project.year} · {project.brand} {project.model}
          {project.engine && ` · ${project.engine}`}
        </p>

        <div className="my-5 border-t border-border" />

        <div className="flex items-center justify-between
                        text-sm">

          <span className="text-text-secondary">
            Készültség
          </span>

          <span className="font-bold text-primary">
            {formatPercentage(project.progressPercentage)}
          </span>

        </div>

        <div className="mt-3 h-2 overflow-hidden
                        rounded-full bg-background">

          <div
            className="h-full rounded-full bg-primary
                       transition-all"
            style={{
              width: `${Math.min(
                100,
                Math.max(0, project.progressPercentage)
              )}%`,
            }}
          />

        </div>

        <div className="mt-3 flex items-center gap-2
                        text-xs text-text-secondary">

          <CheckCircle2
            size={15}
            className="text-success"
          />

          {project.completedTasks} / {project.totalTasks}
          {" feladat kész"}

        </div>

        <div className="my-5 border-t border-border" />

        <p className="text-xs uppercase tracking-wider
                      text-text-secondary">
          Költségkeret
        </p>

        <p className="mt-2 text-sm font-semibold">

          <span
            className={
              project.totalSpent > project.budget
                ? "text-danger"
                : "text-white"
            }
          >
            {formatCurrency(project.totalSpent)}
          </span>

          <span className="text-text-secondary">
            {" / "}
            {formatCurrency(project.budget)}
          </span>

        </p>

        <button
          type="button"
          onClick={() => onOpen(project.id)}
          className="mt-6 flex w-full items-center
                     justify-center gap-2 rounded-xl
                     bg-primary py-3 text-sm font-bold
                     text-white transition-colors
                     hover:bg-primary-light"
        >
          Projekt megnyitása
          <ArrowRight size={17} />
        </button>

      </div>
    </article>
  );
}