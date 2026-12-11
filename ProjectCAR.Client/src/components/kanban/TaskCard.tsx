import {
  CalendarDays,
  GripVertical,
  ListChecks,
  Package,
  Star,
} from "lucide-react";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import {
  taskPriorityLabels,
  taskPriorityColors,
} from "../../types/projectTask";

import type {
  ProjectTaskResponse,
} from "../../types/projectTask";

import { formatDate } from "../../utils/formatters";
import ProgressBar from "../ProgressBar";

interface TaskCardProps {
  task: ProjectTaskResponse;
  onOpen: (task: ProjectTaskResponse) => void;
  onFavorite: (taskId: string) => void;
  disabled?: boolean;
}

export default function TaskCard({
  task,
  onOpen,
  onFavorite,
  disabled = false,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled,
    data: {
      type: "task",
      status: task.status,
    },
  });

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      className="rounded-xl border border-border
                 bg-surface p-4 transition-colors
                 hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-2">

        <span
          className={`rounded-md px-2 py-1 text-xs
                      font-semibold ${taskPriorityColors[task.priority]}`}
        >
          {taskPriorityLabels[task.priority]}
        </span>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() => onFavorite(task.id)}
            disabled={disabled}
            title="Kedvenc"
            className={
              task.isFavorite
                ? "text-warning"
                : "text-text-secondary hover:text-warning"
            }
          >
            <Star
              size={17}
              fill={task.isFavorite ? "currentColor" : "none"}
            />
          </button>

          <button
            type="button"
            {...attributes}
            {...listeners}
            disabled={disabled}
            aria-label="Feladat mozgatása"
            className="touch-none cursor-grab
                       text-text-secondary hover:text-white
                       active:cursor-grabbing"
          >
            <GripVertical size={19} />
          </button>

        </div>

      </div>

      <button
        type="button"
        onClick={() => onOpen(task)}
        className="mt-4 block w-full text-left
                   font-bold hover:text-primary"
      >
        {task.title}
      </button>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-xs
                      leading-relaxed text-text-secondary">
          {task.description}
        </p>
      )}

      {task.categoryName && (
        <span
          className="mt-3 inline-flex items-center gap-2
                     rounded-md bg-background px-2 py-1
                     text-xs text-text-secondary"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: task.categoryColor ?? "#FF1493",
            }}
          />

          {task.categoryName}
        </span>
      )}

      {task.totalSubTasks > 0 && (
        <div className="mt-4">

          <div className="mb-2 flex items-center
                          justify-between text-xs
                          text-text-secondary">

            <span>Részfeladatok</span>

            <span>
              {task.completedSubTasks}/{task.totalSubTasks}
            </span>

          </div>

          <ProgressBar value={task.subTaskProgressPercentage} />

        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center
                      gap-3 border-t border-border pt-3
                      text-xs text-text-secondary">

        {task.deadline && (
          <span
            className={`flex items-center gap-1.5 ${
              task.isOverdue ? "text-danger" : ""
            }`}
          >
            <CalendarDays size={14} />
            {formatDate(task.deadline)}
          </span>
        )}

        {task.totalSubTasks > 0 && (
          <span className="flex items-center gap-1.5">
            <ListChecks size={15} />
            {task.completedSubTasks}/{task.totalSubTasks}
          </span>
        )}

        {task.totalParts > 0 && (
          <span className="flex items-center gap-1.5">
            <Package size={14} />
            {task.totalParts}
          </span>
        )}

      </div>

    </article>
  );
}