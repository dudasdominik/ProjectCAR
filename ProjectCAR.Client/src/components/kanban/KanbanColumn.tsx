import { Plus } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import {
  taskStatusLabels,
  taskStatusColors,
} from "../../types/projectTask";

import type {
  TaskStatus,
  ProjectTaskResponse,
} from "../../types/projectTask";

import TaskCard from "./TaskCard";

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: ProjectTaskResponse[];
  onOpen: (task: ProjectTaskResponse) => void;
  onFavorite: (taskId: string) => void;
  onCreate: (status: TaskStatus) => void;
  disabled?: boolean;
}

export default function KanbanColumn({
  status,
  tasks,
  onOpen,
  onFavorite,
  onCreate,
  disabled = false,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
    disabled,
    data: {
      type: "column",
      status,
    },
  });

  return (
    <section
      className={`flex min-h-[550px] min-w-[270px]
                  flex-col overflow-hidden rounded-xl
                  border bg-surface/40 ${
        isOver ? "border-primary" : "border-border"
      }`}
    >
      <div
        className="h-1"
        style={{ backgroundColor: taskStatusColors[status] }}
      />

      <header className="flex items-center justify-between
                         gap-2 border-b border-border p-4">

        <div className="flex items-center gap-2">

          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{
              backgroundColor: taskStatusColors[status],
            }}
          />

          <h2 className="text-sm font-bold">
            {taskStatusLabels[status]}
          </h2>

          <span className="rounded-md bg-background
                           px-2 py-1 text-xs
                           text-text-secondary">
            {tasks.length}
          </span>

        </div>

        <button
          type="button"
          onClick={() => onCreate(status)}
          disabled={disabled}
          title="Új feladat"
          className="rounded-md p-1 text-text-secondary
                     hover:bg-primary/10 hover:text-primary"
        >
          <Plus size={19} />
        </button>

      </header>

      <div
        ref={setNodeRef}
        className="flex flex-1 flex-col gap-3 p-3"
      >
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onOpen={onOpen}
              onFavorite={onFavorite}
              disabled={disabled}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="rounded-xl border border-dashed
                          border-border py-12 text-center
                          text-xs text-text-secondary">
            Nincs feladat
          </div>
        )}

        <button
          type="button"
          onClick={() => onCreate(status)}
          disabled={disabled}
          className="flex items-center justify-center
                     gap-2 rounded-lg py-3 text-xs
                     text-text-secondary hover:bg-primary/5
                     hover:text-primary"
        >
          <Plus size={16} />
          Feladat hozzáadása
        </button>

      </div>

    </section>
  );
}