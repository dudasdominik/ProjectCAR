import { useEffect, useState } from "react";

import {
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";

import { subTaskApi } from "../../api/subTaskApi";
import { getErrorMessage } from "../../utils/getErrorMassage";

import type {
  SubTaskResponse,
} from "../../types/subTask";

import ProgressBar from "../ProgressBar";

interface SubTaskManagerProps {
  projectId: string;
  taskId: string;
  onChanged: () => void;
}

export default function SubTaskManager({
  projectId,
  taskId,
  onChanged,
}: SubTaskManagerProps) {
  const [subTasks, setSubTasks] =
    useState<SubTaskResponse[]>([]);

  const [title, setTitle] = useState("");
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [editingTitle, setEditingTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      setLoading(true);
      setError("");

      try {
        const data = await subTaskApi.getAll(
          projectId,
          taskId
        );

        if (active) {
          setSubTasks(data);
        }
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, [projectId, taskId]);

  async function execute(
    action: () => Promise<void>
  ) {
    setSaving(true);
    setError("");

    try {
      await action();
      onChanged();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate() {
    if (!title.trim()) return;

    await execute(async () => {
      const created = await subTaskApi.create(
        projectId,
        taskId,
        { title: title.trim() }
      );

      setSubTasks((previous) => [
        ...previous,
        created,
      ]);

      setTitle("");
    });
  }

  async function handleToggle(subTask: SubTaskResponse) {
    await execute(async () => {
      const updated = await subTaskApi.updateCompletion(
        projectId,
        taskId,
        subTask.id,
        { isCompleted: !subTask.isCompleted }
      );

      setSubTasks((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );
    });
  }

  async function handleDelete(id: string) {
    await execute(async () => {
      await subTaskApi.delete(
        projectId,
        taskId,
        id
      );

      setSubTasks((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (editingId === id) {
        setEditingId(null);
      }
    });
  }

  async function handleEdit(subTask: SubTaskResponse) {
    if (!editingTitle.trim()) return;

    await execute(async () => {
      const updated = await subTaskApi.update(
        projectId,
        taskId,
        subTask.id,
        {
          title: editingTitle.trim(),
          isCompleted: subTask.isCompleted,
        }
      );

      setSubTasks((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      setEditingId(null);
    });
  }

  const sortedSubTasks = [...subTasks].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  async function handleMove(index: number, direction: number) {
    const targetIndex = index + direction;

    if (
      targetIndex < 0 ||
      targetIndex >= sortedSubTasks.length
    ) {
      return;
    }

    const reordered = [...sortedSubTasks];

    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    await execute(async () => {
      const updated = await subTaskApi.reorder(
        projectId,
        taskId,
        {
          subTaskIds: reordered.map((item) => item.id),
        }
      );

      setSubTasks(updated);
    });
  }

  const completed = subTasks.filter(
    (item) => item.isCompleted
  ).length;

  const progress = subTasks.length > 0
    ? completed / subTasks.length * 100
    : 0;

  return (
    <section className="space-y-4 border-t
                        border-border pt-5">

      <div className="flex items-center justify-between">

        <h3 className="font-bold">
          Részfeladatok
        </h3>

        <span className="text-sm text-text-secondary">
          {completed} / {subTasks.length}
        </span>

      </div>

      <ProgressBar value={progress} />

      {loading ? (
        <div className="flex justify-center py-5">
          <LoaderCircle
            size={24}
            className="animate-spin text-primary"
          />
        </div>
      ) : (
        <div className="space-y-2">

          {sortedSubTasks.map((subTask, index) => (
            <div
              key={subTask.id}
              className="flex items-center gap-2 rounded-lg
                         border border-border bg-background p-3"
            >

              <input
                type="checkbox"
                checked={subTask.isCompleted}
                disabled={saving}
                onChange={() => void handleToggle(subTask)}
                className="h-4 w-4 shrink-0 accent-primary"
              />

              {editingId === subTask.id ? (
                <>
                  <input
                    value={editingTitle}
                    onChange={(e) =>
                      setEditingTitle(e.target.value)
                    }
                    maxLength={200}
                    className="min-w-0 flex-1 rounded-md
                               border border-border
                               bg-surface px-2 py-1
                               text-sm outline-none"
                  />

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleEdit(subTask)}
                    className="text-success"
                  >
                    <Check size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-text-secondary"
                  >
                    <X size={17} />
                  </button>
                </>
              ) : (
                <>
                  <span
                    className={`min-w-0 flex-1 break-words
                                text-sm ${
                      subTask.isCompleted
                        ? "text-text-secondary line-through"
                        : "text-text-primary"
                    }`}
                  >
                    {subTask.title}
                  </span>

                  <button
                    type="button"
                    disabled={saving || index === 0}
                    onClick={() => void handleMove(index, -1)}
                    className="text-text-secondary
                               hover:text-white
                               disabled:opacity-20"
                  >
                    <ChevronUp size={16} />
                  </button>

                  <button
                    type="button"
                    disabled={
                      saving ||
                      index === sortedSubTasks.length - 1
                    }
                    onClick={() => void handleMove(index, 1)}
                    className="text-text-secondary
                               hover:text-white
                               disabled:opacity-20"
                  >
                    <ChevronDown size={16} />
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setEditingId(subTask.id);
                      setEditingTitle(subTask.title);
                    }}
                    className="text-text-secondary
                               hover:text-primary"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void handleDelete(subTask.id)
                    }
                    className="text-text-secondary
                               hover:text-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                </>
              )}

            </div>
          ))}

          {subTasks.length === 0 && (
            <p className="py-3 text-center text-sm
                          text-text-secondary">
              Még nincsenek részfeladatok.
            </p>
          )}

        </div>
      )}

      <div className="flex gap-2">

        <input
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();

              if (!saving && !loading) {
                void handleCreate();
              }
            }
          }}
          placeholder="Új részfeladat..."
          maxLength={200}
        />

        <button
          type="button"
          className="btn-primary"
          disabled={saving || loading || !title.trim()}
          onClick={() => void handleCreate()}
        >
          <Plus size={18} />
        </button>

      </div>

      {error && (
        <p className="text-sm text-danger">
          {error}
        </p>
      )}

    </section>
  );
}