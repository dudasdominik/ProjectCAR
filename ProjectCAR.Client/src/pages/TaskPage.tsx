import { useEffect, useState } from "react";

import {
  Plus,
  Settings2,
  LoaderCircle,
  ListTodo,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { useProject } from "../hooks/useProject";
import { projectTaskApi } from "../api/projectTaskApi";
import { taskCategoryApi } from "../api/taskCategoryApi";
import { getErrorMessage } from "../utils/getErrorMassage";

import { TaskStatus } from "../types/projectTask";

import type {
  ProjectTaskResponse,
  MoveProjectTaskRequest,
  ProjectTaskFilterRequest,
} from "../types/projectTask";

import type {
  TaskCategoryResponse,
} from "../types/taskCategory";

import KanbanBoard from "../components/kanban/KanbanBoard";
import TaskFormModal from "../components/kanban/TaskFormModal";
import TaskFilters from "../components/kanban/TaskFilters";
import CategoryManagerModal from "../components/kanban/CategoryManagerModal";

import StatCard from "../components/StatCard";
import ConfirmDialog from "../components/ConfirmDialog";

export default function TasksPage() {
  const { project } = useProject();

  const [tasks, setTasks] =
    useState<ProjectTaskResponse[]>([]);

  const [categories, setCategories] =
    useState<TaskCategoryResponse[]>([]);

  const [filter, setFilter] =
    useState<ProjectTaskFilterRequest>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showCategories, setShowCategories] =
    useState(false);

  const [createStatus, setCreateStatus] =
    useState<TaskStatus | null>(null);

  const [editingTask, setEditingTask] =
    useState<ProjectTaskResponse | null>(null);

  const [deletingTask, setDeletingTask] =
    useState<ProjectTaskResponse | null>(null);

  async function refreshData() {
    const [taskData, categoryData] = await Promise.all([
      projectTaskApi.getAll(project.id),
      taskCategoryApi.getAll(project.id),
    ]);

    setTasks(taskData);
    setCategories(categoryData);

    setFilter((previous) => {
      if (
        previous.categoryId &&
        !categoryData.some(
          (category) => category.id === previous.categoryId
        )
      ) {
        return {
          ...previous,
          categoryId: undefined,
        };
      }

      return previous;
    });
  }

  async function loadTasks() {
    setLoading(true);
    setError("");

    try {
      await refreshData();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      setLoading(true);
      setError("");

      try {
        const [taskData, categoryData] = await Promise.all([
          projectTaskApi.getAll(project.id),
          taskCategoryApi.getAll(project.id),
        ]);

        if (active) {
          setTasks(taskData);
          setCategories(categoryData);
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
  }, [project.id]);

  async function handleMove(
    taskId: string,
    request: MoveProjectTaskRequest
  ) {
    setSaving(true);
    setError("");

    try {
      const response = await projectTaskApi.move(
        project.id,
        taskId,
        request
      );

      const updatedTasks = new Map(
        response.updatedTasks.map(
          (task) => [task.id, task]
        )
      );

      setTasks((previous) =>
        previous.map(
          (task) => updatedTasks.get(task.id) ?? task
        )
      );
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleFavorite(taskId: string) {
    setSaving(true);
    setError("");

    try {
      const updatedTask =
        await projectTaskApi.toggleFavorite(
          project.id,
          taskId
        );

      setTasks((previous) =>
        previous.map((task) =>
          task.id === updatedTask.id
            ? updatedTask
            : task
        )
      );
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function handleOpen(task: ProjectTaskResponse) {
    setEditingTask(task);
  }

  function handleCreate(status: TaskStatus) {
    setCreateStatus(status);
  }

  function handleSaved() {
    setCreateStatus(null);
    setEditingTask(null);
    void loadTasks();
  }

  function handleDelete(task: ProjectTaskResponse) {
    setEditingTask(null);
    setDeletingTask(task);
  }

  async function confirmDelete() {
    if (!deletingTask) return;

    await projectTaskApi.delete(
      project.id,
      deletingTask.id
    );

    await loadTasks();
  }

  async function handleSubTasksChanged() {
    if (!editingTask) return;

    try {
      const updated = await projectTaskApi.getById(
        project.id,
        editingTask.id
      );

      setTasks((previous) =>
        previous.map((task) =>
          task.id === updated.id ? updated : task
        )
      );
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const search = filter.search?.trim().toLowerCase();

    if (
      search &&
      !`${task.title} ${task.description ?? ""}`
        .toLowerCase()
        .includes(search)
    ) {
      return false;
    }

    if (
      filter.categoryId &&
      task.categoryId !== filter.categoryId
    ) {
      return false;
    }

    if (
      filter.priority !== undefined &&
      task.priority !== filter.priority
    ) {
      return false;
    }

    if (filter.isFavorite && !task.isFavorite) {
      return false;
    }

    if (filter.isOverdue && !task.isOverdue) {
      return false;
    }

    return true;
  });

  const hasFilters =
    !!filter.search ||
    !!filter.categoryId ||
    filter.priority !== undefined ||
    !!filter.isFavorite ||
    !!filter.isOverdue;

  const inProgressTasks = tasks.filter(
    (task) => task.status === TaskStatus.InProgress
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === TaskStatus.Completed
  ).length;

  const overdueTasks = tasks.filter(
    (task) => task.isOverdue
  ).length;

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center
                      justify-between gap-5">

        <div>

          <p className="text-xs font-bold uppercase
                        tracking-[0.3em] text-primary">
            Projektmenedzsment
          </p>

          <h1 className="mt-3 text-4xl font-black
                         italic uppercase lg:text-5xl">
            Feladatok
          </h1>

          <p className="mt-3 text-text-secondary">
            Tervezd meg és kövesd nyomon az építés feladatait.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            onClick={() => setShowCategories(true)}
            className="btn-secondary"
            disabled={saving || loading}
          >
            <Settings2 size={18} />
            Kategóriák
          </button>

          <button
            type="button"
            onClick={() => handleCreate(TaskStatus.Todo)}
            className="btn-primary"
            disabled={saving || loading}
          >
            <Plus size={20} />
            Új feladat
          </button>

        </div>

      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        <StatCard
          label="Összes feladat"
          value={tasks.length}
          icon={ListTodo}
        />

        <StatCard
          label="Folyamatban"
          value={inProgressTasks}
          icon={Clock}
          color="text-info"
        />

        <StatCard
          label="Befejezve"
          value={completedTasks}
          icon={CheckCircle2}
          color="text-success"
        />

        <StatCard
          label="Lejárt határidejű"
          value={overdueTasks}
          icon={AlertTriangle}
          color="text-danger"
        />

      </div>

      <TaskFilters
        filter={filter}
        categories={categories}
        onChange={setFilter}
      />

      {hasFilters && (
        <div className="flex flex-wrap items-center
                        justify-between gap-3
                        rounded-xl border border-primary/20
                        bg-primary/5 p-4 text-sm">

          <span className="text-text-secondary">
            {filteredTasks.length} találat
            {" / "}
            {tasks.length} feladat
          </span>

          <span className="text-primary">
            A mozgatáshoz töröld az aktív szűrőket.
          </span>

        </div>
      )}

      {error && (
        <div className="rounded-xl border border-danger/30
                        bg-danger/10 p-4 text-sm text-danger">

          <p>{error}</p>

          <button
            type="button"
            onClick={() => void loadTasks()}
            className="mt-2 font-semibold underline"
          >
            Újrapróbálkozás
          </button>

        </div>
      )}

      <div className="flex items-center justify-between">

        <h2 className="text-xl font-bold">
          Kanban tábla
        </h2>

        {saving && (
          <div className="flex items-center gap-2
                          text-xs text-text-secondary">

            <LoaderCircle
              size={16}
              className="animate-spin text-primary"
            />

            Mentés...

          </div>
        )}

      </div>

      {loading ? (
        <div className="flex justify-center py-24">

          <LoaderCircle
            size={36}
            className="animate-spin text-primary"
          />

        </div>
      ) : (
        <KanbanBoard
          tasks={filteredTasks}
          onOpen={handleOpen}
          onFavorite={(id) => void handleFavorite(id)}
          onCreate={handleCreate}
          onMove={handleMove}
          disabled={saving || hasFilters}
        />
      )}

      {showCategories && (
        <CategoryManagerModal
          projectId={project.id}
          categories={categories}
          onClose={() => setShowCategories(false)}
          onChanged={refreshData}
        />
      )}

      {createStatus !== null && (
        <TaskFormModal
          projectId={project.id}
          initialStatus={createStatus}
          categories={categories}
          onClose={() => setCreateStatus(null)}
          onSaved={handleSaved}
          onDelete={handleDelete}
          onSubTasksChanged={() =>
            void handleSubTasksChanged()
          }
        />
      )}

      {editingTask && (
        <TaskFormModal
          projectId={project.id}
          task={editingTask}
          categories={categories}
          onClose={() => setEditingTask(null)}
          onSaved={handleSaved}
          onDelete={handleDelete}
          onSubTasksChanged={() =>
            void handleSubTasksChanged()
          }
        />
      )}

      {deletingTask && (
        <ConfirmDialog
          title="Feladat törlése"
          message={`Biztosan törlöd a(z) "${deletingTask.title}"
            feladatot? A hozzá tartozó részfeladatok
            is véglegesen törlődnek.`}
          onClose={() => setDeletingTask(null)}
          onConfirm={confirmDelete}
        />
      )}

    </div>
  );
}