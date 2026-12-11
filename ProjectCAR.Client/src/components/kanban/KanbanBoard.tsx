import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  closestCorners,
} from "@dnd-kit/core";

import type {
  DragEndEvent,
  CollisionDetection,
} from "@dnd-kit/core";

import {
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

import { TaskStatus } from "../../types/projectTask";

import type {
  ProjectTaskResponse,
  MoveProjectTaskRequest,
} from "../../types/projectTask";

import KanbanColumn from "./KanBanColumn";

interface KanbanBoardProps {
  tasks: ProjectTaskResponse[];
  onOpen: (task: ProjectTaskResponse) => void;
  onFavorite: (taskId: string) => void;
  onCreate: (status: TaskStatus) => void;
  onMove: (
    taskId: string,
    request: MoveProjectTaskRequest
  ) => Promise<void>;
  disabled?: boolean;
}

const statuses = [
  TaskStatus.Todo,
  TaskStatus.InProgress,
  TaskStatus.InReview,
  TaskStatus.Completed,
];

const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);

  if (pointerCollisions.length > 0) {
    const taskCollisions = pointerCollisions.filter(
      (collision) =>
        !String(collision.id).startsWith("column-")
    );

    return taskCollisions.length > 0
      ? taskCollisions
      : pointerCollisions;
  }

  return args.pointerCoordinates
    ? []
    : closestCorners(args);
};

export default function KanbanBoard({
  tasks,
  onOpen,
  onFavorite,
  onCreate,
  onMove,
  disabled = false,
}: KanbanBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function getColumnTasks(status: TaskStatus) {
    return tasks
      .filter((task) => task.status === status)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id || disabled) {
      return;
    }

    const activeTask = tasks.find(
      (task) => task.id === String(active.id)
    );

    if (!activeTask) return;

    const overId = String(over.id);

    let targetStatus: TaskStatus;
    let targetIndex: number;

    if (overId.startsWith("column-")) {
      targetStatus = Number(
        overId.replace("column-", "")
      ) as TaskStatus;

      targetIndex = getColumnTasks(targetStatus)
        .filter((task) => task.id !== activeTask.id)
        .length;
    } else {
      const overTask = tasks.find(
        (task) => task.id === overId
      );

      if (!overTask) return;

      targetStatus = overTask.status;

      const targetTasks = getColumnTasks(targetStatus);

      targetIndex = targetTasks.findIndex(
        (task) => task.id === overTask.id
      );

      if (targetIndex < 0) return;
    }

    const currentIndex = getColumnTasks(
      activeTask.status
    ).findIndex((task) => task.id === activeTask.id);

    if (
      activeTask.status === targetStatus &&
      currentIndex === targetIndex
    ) {
      return;
    }

    await onMove(activeTask.id, {
      status: targetStatus,
      targetIndex,
    });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragEnd={(event) => void handleDragEnd(event)}
    >
      <div className="overflow-x-auto pb-5">

        <div className="grid min-w-[1120px]
                        grid-cols-4 items-start gap-4">

          {statuses.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={getColumnTasks(status)}
              onOpen={onOpen}
              onFavorite={onFavorite}
              onCreate={onCreate}
              disabled={disabled}
            />
          ))}

        </div>

      </div>
    </DndContext>
  );
}