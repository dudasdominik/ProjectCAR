import { useState } from "react";
import type { FormEvent } from "react";

import {
  Save,
  LoaderCircle,
  ImagePlus,
} from "lucide-react";

import Modal from "./Modal";

import { buildLogApi } from "../api/buildLogApi";
import { getErrorMessage } from "../utils/getErrorMassage";

import type {
  BuildLogResponse,
  CreateBuildLogRequest,
} from "../types/buildLog";

interface BuildLogFormModalProps {
  projectId: string;
  log?: BuildLogResponse;
  onClose: () => void;
  onSaved: () => void;
}

export default function BuildLogFormModal({
  projectId,
  log,
  onClose,
  onSaved,
}: BuildLogFormModalProps) {
  const [title, setTitle] = useState(log?.title ?? "");
  const [content, setContent] = useState(log?.content ?? "");
  const [imageUrl, setImageUrl] = useState(log?.imageUrl ?? "");

  const [imageError, setImageError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError("A cím és a bejegyzés tartalma kötelező.");
      return;
    }

    if (
      imageUrl.trim() &&
      !/^https?:\/\//i.test(imageUrl.trim())
    ) {
      setError("A kép URL-jének HTTP vagy HTTPS címnek kell lennie.");
      return;
    }

    setLoading(true);
    setError("");

    const request: CreateBuildLogRequest = {
      title: title.trim(),
      content: content.trim(),
      imageUrl: imageUrl.trim() || null,
    };

    try {
      if (log) {
        await buildLogApi.update(
          projectId,
          log.id,
          request
        );
      } else {
        await buildLogApi.create(projectId, request);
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
      title={log ? "Bejegyzés szerkesztése" : "Új naplóbejegyzés"}
      description="Örökítsd meg az építés fontos pillanatait."
      onClose={onClose}
      busy={loading}
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="form-label">Bejegyzés címe *</label>

          <input
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Pl. Elkészült a turbórendszer"
            maxLength={200}
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between">

            <label className="form-label">
              Bejegyzés tartalma *
            </label>

            <span className="text-xs text-text-secondary">
              {content.length} / 20000
            </span>

          </div>

          <textarea
            className="form-input min-h-[220px] resize-y"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Mi történt ma az építés során?"
            maxLength={20000}
            required
          />
        </div>

        <div>
          <label className="form-label">Kép URL-je</label>

          <input
            type="url"
            className="form-input"
            value={imageUrl}
            onChange={(e) => {
              setImageUrl(e.target.value);
              setImageError(false);
            }}
            placeholder="https://..."
            maxLength={2048}
          />

          <p className="mt-2 text-xs text-text-secondary">
            Opcionális kép a naplóbejegyzéshez.
          </p>
        </div>

        {imageUrl.trim() &&
          /^https?:\/\//i.test(imageUrl.trim()) &&
          !imageError ? (
            <div className="overflow-hidden rounded-xl
                            border border-border">

              <img
                src={imageUrl.trim()}
                alt="Kép előnézete"
                className="h-56 w-full object-cover"
                onError={() => setImageError(true)}
              />

            </div>
          ) : (
            <div className="flex flex-col items-center
                            justify-center gap-3 rounded-xl
                            border border-dashed border-border
                            bg-background py-10">

              <ImagePlus
                size={32}
                className="text-text-secondary"
              />

              <span className="text-xs text-text-secondary">
                {imageError
                  ? "A kép nem tölthető be."
                  : "Kép előnézete"}
              </span>

            </div>
          )}

        {error && (
          <p className="rounded-lg bg-danger/10
                        p-4 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3
                        border-t border-border pt-5">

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

            {log ? "Mentés" : "Bejegyzés létrehozása"}
          </button>

        </div>

      </form>
    </Modal>
  );
}