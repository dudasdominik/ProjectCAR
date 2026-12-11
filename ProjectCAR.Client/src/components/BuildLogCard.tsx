import { useState } from "react";

import {
  Pencil,
  Trash2,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";

import type { BuildLogResponse } from "../types/buildLog";

import { formatDate } from "../utils/formatters";

interface BuildLogCardProps {
  log: BuildLogResponse;
  onEdit: (log: BuildLogResponse) => void;
  onDelete: (log: BuildLogResponse) => void;
}

export default function BuildLogCard({
  log,
  onEdit,
  onDelete,
}: BuildLogCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const isLong = log.content.length > 500;

  const displayedContent =
    isLong && !expanded
      ? `${log.content.slice(0, 500)}...`
      : log.content;

  const isEdited =
    new Date(log.updatedAt).getTime() -
      new Date(log.createdAt).getTime() > 1000;

  return (
    <div className="relative pl-8 sm:pl-12">

      <div className="absolute left-0 top-7 z-10
                      flex h-5 w-5 items-center
                      justify-center rounded-full
                      border-4 border-background
                      bg-primary sm:left-1">

        <div className="h-1.5 w-1.5 rounded-full bg-white" />

      </div>

      <article className="overflow-hidden rounded-2xl
                          border border-border bg-surface
                          transition-colors hover:border-primary/30">

        {log.imageUrl &&
          /^https?:\/\//i.test(log.imageUrl) &&
          failedImageUrl !== log.imageUrl && (
            <div className="relative overflow-hidden">

              <img
                src={log.imageUrl}
                alt={log.title}
                loading="lazy"
                onError={() => setFailedImageUrl(log.imageUrl)}
                className="h-56 w-full object-cover
                           sm:h-72 lg:h-80"
              />

              <div className="absolute inset-0 bg-gradient-to-t
                              from-black/50 to-transparent" />

            </div>
          )}

        <div className="p-5 sm:p-7">

          <div className="flex items-start
                          justify-between gap-4">

            <div className="min-w-0 flex-1">

              <div className="flex items-center gap-2
                              text-xs font-semibold text-primary">

                <CalendarDays size={15} />

                {formatDate(log.createdAt)}

              </div>

              <h2 className="mt-3 break-words text-xl
                             font-black sm:text-2xl">
                {log.title}
              </h2>

            </div>

            <div className="flex shrink-0 gap-1">

              <button
                type="button"
                title="Szerkesztés"
                onClick={() => onEdit(log)}
                className="rounded-lg p-2.5
                           text-text-secondary
                           hover:bg-primary/10
                           hover:text-primary"
              >
                <Pencil size={18} />
              </button>

              <button
                type="button"
                title="Törlés"
                onClick={() => onDelete(log)}
                className="rounded-lg p-2.5
                           text-text-secondary
                           hover:bg-danger/10
                           hover:text-danger"
              >
                <Trash2 size={18} />
              </button>

            </div>

          </div>

          <p className="mt-5 whitespace-pre-wrap
                        break-words text-sm leading-7
                        text-text-secondary">
            {displayedContent}
          </p>

          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="mt-4 flex items-center gap-2
                         text-sm font-semibold text-primary
                         hover:text-primary-light"
            >
              {expanded ? (
                <ChevronUp size={17} />
              ) : (
                <ChevronDown size={17} />
              )}

              {expanded ? "Kevesebb" : "Tovább olvasom"}
            </button>
          )}

          {isEdited && (
            <div className="mt-5 flex items-center gap-2
                            border-t border-border pt-4
                            text-xs text-text-secondary">

              <Clock size={13} />

              Utoljára módosítva:
              {" "}
              {formatDate(log.updatedAt)}

            </div>
          )}

        </div>

      </article>

    </div>
  );
}