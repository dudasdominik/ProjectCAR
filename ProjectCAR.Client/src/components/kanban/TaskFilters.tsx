import {
  Search,
  Star,
  AlertTriangle,
  X,
} from "lucide-react";

import { taskPriorityLabels } from "../../types/projectTask";

import type {
  ProjectTaskFilterRequest,
  TaskPriority,
} from "../../types/projectTask";

import type {
  TaskCategoryResponse,
} from "../../types/taskCategory";

interface TaskFiltersProps {
  filter: ProjectTaskFilterRequest;
  categories: TaskCategoryResponse[];
  onChange: (filter: ProjectTaskFilterRequest) => void;
}

export default function TaskFilters({
  filter,
  categories,
  onChange,
}: TaskFiltersProps) {
  const hasFilters =
    !!filter.search ||
    !!filter.categoryId ||
    filter.priority !== undefined ||
    !!filter.isFavorite ||
    !!filter.isOverdue;

  return (
    <div className="flex flex-wrap items-center gap-3
                    rounded-xl border border-border
                    bg-surface p-4">

      <div className="flex min-w-[200px] flex-1
                      items-center gap-3 rounded-xl
                      border border-border bg-background
                      px-4 py-3">

        <Search
          size={18}
          className="shrink-0 text-text-secondary"
        />

        <input
          value={filter.search ?? ""}
          onChange={(e) =>
            onChange({
              ...filter,
              search: e.target.value || undefined,
            })
          }
          placeholder="Feladat keresése..."
          className="w-full bg-transparent
                     text-sm outline-none"
        />

      </div>

      <select
        className="form-input w-auto"
        value={filter.categoryId ?? ""}
        onChange={(e) =>
          onChange({
            ...filter,
            categoryId: e.target.value || undefined,
          })
        }
      >
        <option value="">Minden kategória</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <select
        className="form-input w-auto"
        value={filter.priority ?? ""}
        onChange={(e) =>
          onChange({
            ...filter,
            priority: e.target.value === ""
              ? undefined
              : Number(e.target.value) as TaskPriority,
          })
        }
      >
        <option value="">Minden prioritás</option>

        {Object.entries(taskPriorityLabels).map(
          ([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          )
        )}
      </select>

      <button
        type="button"
        onClick={() =>
          onChange({
            ...filter,
            isFavorite: filter.isFavorite
              ? undefined
              : true,
          })
        }
        className={`flex items-center gap-2 rounded-xl
                    border px-4 py-3 text-sm ${
          filter.isFavorite
            ? "border-warning/30 bg-warning/10 text-warning"
            : "border-border bg-background text-text-secondary"
        }`}
      >
        <Star
          size={17}
          fill={filter.isFavorite ? "currentColor" : "none"}
        />
        Kedvencek
      </button>

      <button
        type="button"
        onClick={() =>
          onChange({
            ...filter,
            isOverdue: filter.isOverdue
              ? undefined
              : true,
          })
        }
        className={`flex items-center gap-2 rounded-xl
                    border px-4 py-3 text-sm ${
          filter.isOverdue
            ? "border-danger/30 bg-danger/10 text-danger"
            : "border-border bg-background text-text-secondary"
        }`}
      >
        <AlertTriangle size={17} />
        Lejárt
      </button>

      {hasFilters && (
        <button
          type="button"
          onClick={() => onChange({})}
          className="flex items-center gap-2 rounded-lg
                     p-3 text-sm text-text-secondary
                     hover:text-primary"
        >
          <X size={17} />
          Törlés
        </button>
      )}

    </div>
  );
}