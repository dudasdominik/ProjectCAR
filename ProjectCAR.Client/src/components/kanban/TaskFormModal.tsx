import { useState } from "react";
import type { FormEvent } from "react";

import { Save, Trash2, LoaderCircle } from "lucide-react";

import Modal from "../Modal";
import SubTaskManager from "./SubTaskManager";

import { projectTaskApi } from "../../api/projectTaskApi";
import { getErrorMessage } from "../../utils/getErrorMassage";

import {
  TaskStatus,
  TaskPriority,
  taskStatusLabels,
  taskPriorityLabels,
} from "../../types/projectTask";

import type {
  ProjectTaskResponse,
  CreateProjectTaskRequest,
} from "../../types/projectTask";

import type {
  TaskCategoryResponse,
} from "../../types/taskCategory";

interface TaskFormModalProps {
  projectId: string;
  task?: ProjectTaskResponse;
  initialStatus?: TaskStatus;
  categories: TaskCategoryResponse[];
  onClose: () => void;
  onSaved: () => void;
  onDelete: (task: ProjectTaskResponse) => void;
  onSubTasksChanged: () => void;
}

export default function TaskFormModal({
  projectId,
  task,
  initialStatus = TaskStatus.Todo,
  categories,
  onClose,
  onSaved,
  onDelete,
  onSubTasksChanged,
}: TaskFormModalProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(
    task?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    task?.categoryId ?? ""
  );
  const [status, setStatus] = useState<TaskStatus>(
    task?.status ?? initialStatus
  );
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? TaskPriority.Medium
  );
  const [deadline, setDeadline] = useState(
    task?.deadline?.slice(0, 10) ?? ""
  );
  const [isFavorite, setIsFavorite] = useState(
    task?.isFavorite ?? false
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!title.trim()) {
      setError("A feladat neve kötelező.");
      return;
    }

    setLoading(true);
    setError("");

    const request: CreateProjectTaskRequest = {
      title: title.trim(),
      description: description.trim() || null,
      categoryId: categoryId || null,
      milestoneId: task?.milestoneId ?? null,
      status,
      priority,
      isFavorite,
      deadline: deadline
        ? new Date(`${deadline}T23:59:59`).toISOString()
        : null,
    };

    try {
      if (task) {
        await projectTaskApi.update(
          projectId,
          task.id,
          request
        );
      } else {
        await projectTaskApi.create(projectId, request);
      }

      onSaved();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      title={task ? "Feladat szerkesztése" : "Új feladat"}
      description="Add meg a feladat részleteit."
      onClose={onClose}
      busy={loading}
    >
      <form
        id="task-form"
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <div>
          <label className="form-label">Feladat neve *</label>

          <input
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Pl. Kipufogórendszer elkészítése"
            maxLength={200}
            required
          />
        </div>

        <div>
          <label className="form-label">Leírás</label>

          <textarea
            className="form-input min-h-28 resize-y"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A feladat részletes leírása..."
            maxLength={5000}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <div>
            <label className="form-label">Állapot</label>

            <select
              className="form-input"
              value={status}
              onChange={(e) =>
                setStatus(Number(e.target.value) as TaskStatus)
              }
            >
              {Object.entries(taskStatusLabels).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="form-label">Prioritás</label>

            <select
              className="form-input"
              value={priority}
              onChange={(e) =>
                setPriority(
                  Number(e.target.value) as TaskPriority
                )
              }
            >
              {Object.entries(taskPriorityLabels).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="form-label">Kategória</label>

            <select
              className="form-input"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Nincs kategória</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Határidő</label>

            <input
              type="date"
              className="form-input"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

        </div>

        <label className="flex cursor-pointer items-center
                          gap-3 rounded-xl border border-border
                          bg-background p-4 text-sm">

          <input
            type="checkbox"
            checked={isFavorite}
            onChange={(e) => setIsFavorite(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />

          Megjelölés kedvencként

        </label>

      </form>

      {task && (
        <div className="mt-6">

          <SubTaskManager
            projectId={projectId}
            taskId={task.id}
            onChanged={onSubTasksChanged}
          />

        </div>
      )}

      {!task && (
        <p className="mt-5 text-xs text-text-secondary">
          Részfeladatokat a feladat létrehozása után adhatsz hozzá.
        </p>
      )}

      {error && (
        <div className="mt-5 rounded-lg border
                        border-danger/30 bg-danger/10
                        p-4 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center
                      justify-between gap-3
                      border-t border-border pt-5">

        <div>
          {task && (
            <button
              type="button"
              disabled={loading}
              onClick={() => onDelete(task)}
              className="flex items-center gap-2
                         rounded-lg px-3 py-2 text-sm
                         font-semibold text-danger
                         hover:bg-danger/10"
            >
              <Trash2 size={18} />
              Törlés
            </button>
          )}
        </div>

        <div className="flex gap-3">

          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Mégse
          </button>

          <button
            type="submit"
            form="task-form"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Save size={18} />
            )}

            {task ? "Mentés" : "Létrehozás"}
          </button>

        </div>

      </div>
    </Modal>
  );
}