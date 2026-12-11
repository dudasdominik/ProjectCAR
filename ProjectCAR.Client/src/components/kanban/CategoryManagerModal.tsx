import { useState } from "react";
import type { FormEvent } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  LoaderCircle,
} from "lucide-react";

import Modal from "../Modal";
import { taskCategoryApi } from "../../api/taskCategoryApi";
import { getErrorMessage } from "../../utils/getErrorMassage";

import type {
  TaskCategoryResponse,
} from "../../types/taskCategory";

interface CategoryManagerModalProps {
  projectId: string;
  categories: TaskCategoryResponse[];
  onClose: () => void;
  onChanged: () => Promise<void>;
}

export default function CategoryManagerModal({
  projectId,
  categories,
  onClose,
  onChanged,
}: CategoryManagerModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#FF1493");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function resetForm() {
    setName("");
    setColor("#FF1493");
    setEditingId(null);
  }

  function handleEdit(category: TaskCategoryResponse) {
    setEditingId(category.id);
    setName(category.name);
    setColor(category.color);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) return;

    setLoading(true);
    setError("");

    try {
      const request = {
        name: name.trim(),
        color,
      };

      if (editingId) {
        await taskCategoryApi.update(
          projectId,
          editingId,
          request
        );
      } else {
        await taskCategoryApi.create(
          projectId,
          request
        );
      }

      resetForm();
      await onChanged();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(category: TaskCategoryResponse) {
    if (
      !window.confirm(
        `Biztosan törlöd a(z) "${category.name}" kategóriát? A feladatok megmaradnak.`
      )
    ) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      await taskCategoryApi.delete(
        projectId,
        category.id
      );

      if (editingId === category.id) {
        resetForm();
      }

      await onChanged();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      title="Kategóriák kezelése"
      description="Rendszerezd a feladatokat saját kategóriákkal."
      onClose={onClose}
      busy={loading}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border
                   border-border bg-background p-4"
      >
        <h3 className="font-bold">
          {editingId
            ? "Kategória szerkesztése"
            : "Új kategória"}
        </h3>

        <div className="flex items-center gap-3">

          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-12 w-12 shrink-0 cursor-pointer
                       rounded-lg border border-border
                       bg-surface p-1"
          />

          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pl. Elektronika"
            maxLength={100}
            required
          />

        </div>

        <div className="flex justify-end gap-2">

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="btn-secondary"
              disabled={loading}
            >
              <X size={17} />
              Mégse
            </button>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : editingId ? (
              <Save size={17} />
            ) : (
              <Plus size={17} />
            )}

            {editingId ? "Mentés" : "Hozzáadás"}
          </button>

        </div>
      </form>

      <div className="mt-6 space-y-3">

        {categories.length === 0 && (
          <p className="py-6 text-center text-sm
                        text-text-secondary">
            Még nincsenek kategóriák.
          </p>
        )}

        {categories.map((category) => (
          <div
            key={category.id}
            className="flex items-center gap-3 rounded-xl
                       border border-border bg-background p-4"
          >

            <span
              className="h-4 w-4 shrink-0 rounded-full"
              style={{ backgroundColor: category.color }}
            />

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-bold">
                {category.name}
              </p>

              <p className="mt-1 text-xs text-text-secondary">
                {category.taskCount} feladat
              </p>

            </div>

            <button
              type="button"
              onClick={() => handleEdit(category)}
              disabled={loading}
              title="Szerkesztés"
              className="rounded-lg p-2 text-text-secondary
                         hover:bg-surface hover:text-primary"
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              onClick={() => void handleDelete(category)}
              disabled={loading}
              title="Törlés"
              className="rounded-lg p-2 text-text-secondary
                         hover:bg-danger/10 hover:text-danger"
            >
              <Trash2 size={17} />
            </button>

          </div>
        ))}

      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-danger/10
                      p-4 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end
                      border-t border-border pt-5">

        <button
          type="button"
          className="btn-secondary"
          onClick={onClose}
          disabled={loading}
        >
          Bezárás
        </button>

      </div>
    </Modal>
  );
}