import { useState } from "react";
import type { FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";

import Modal from "./Modal";
import { carProjectApi } from "../api/carProjectApi";
import { getErrorMessage } from "../utils/getErrorMassage";

import {
  ProjectStatus,
  projectStatusLabels,
} from "../types/carProject";

import type {
  CarProjectResponse,
  CreateCarProjectRequest,
} from "../types/carProject";

interface ProjectFormModalProps {
  project?: CarProjectResponse;
  onClose: () => void;
  onSaved: () => void;
}

export default function ProjectFormModal({
  project,
  onClose,
  onSaved,
}: ProjectFormModalProps) {
  const isEditing = !!project;

  const [name, setName] = useState(project?.name ?? "");
  const [brand, setBrand] = useState(project?.brand ?? "");
  const [model, setModel] = useState(project?.model ?? "");
  const [year, setYear] = useState(
    String(project?.year ?? new Date().getFullYear())
  );

  const [engine, setEngine] = useState(project?.engine ?? "");
  const [description, setDescription] = useState(
    project?.description ?? ""
  );
  const [imageUrl, setImageUrl] = useState(
    project?.imageUrl ?? ""
  );

  const [currentHorsepower, setCurrentHorsepower] = useState(
    String(project?.currentHorsepower ?? "")
  );
  const [targetHorsepower, setTargetHorsepower] = useState(
    String(project?.targetHorsepower ?? "")
  );

  const [budget, setBudget] = useState(
    String(project?.budget ?? 0)
  );

  const [deadline, setDeadline] = useState(
    project?.deadline?.slice(0, 10) ?? ""
  );

  const [status, setStatus] = useState<ProjectStatus>(
    project?.status ?? ProjectStatus.Active
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const request: CreateCarProjectRequest = {
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      year: Number(year),
      engine: engine.trim() || null,
      description: description.trim() || null,
      imageUrl: imageUrl.trim() || null,
      currentHorsepower: currentHorsepower
        ? Number(currentHorsepower)
        : null,
      targetHorsepower: targetHorsepower
        ? Number(targetHorsepower)
        : null,
      budget: Number(budget),
      deadline: deadline
        ? new Date(`${deadline}T23:59:59`).toISOString()
        : null,
    };

    try {
      if (project) {
        await carProjectApi.update(project.id, {
          ...request,
          status,
        });
      } else {
        await carProjectApi.create(request);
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
      title={isEditing ? "Projekt szerkesztése" : "Új autóprojekt"}
      description="Add meg az autóprojekt adatait."
      onClose={onClose}
      busy={loading}
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="form-label">Projekt neve *</label>
          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="BMW E36 Drift Project"
            maxLength={150}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <div>
            <label className="form-label">Márka *</label>
            <input
              className="form-input"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="BMW"
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="form-label">Modell *</label>
            <input
              className="form-input"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="E36"
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="form-label">Évjárat *</label>
            <input
              className="form-input"
              type="number"
              min={1886}
              max={2100}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label">Motor</label>
            <input
              className="form-input"
              value={engine}
              onChange={(e) => setEngine(e.target.value)}
              placeholder="M54B25 Turbo"
              maxLength={100}
            />
          </div>

          <div>
            <label className="form-label">
              Jelenlegi teljesítmény (LE)
            </label>
            <input
              className="form-input"
              type="number"
              min={0}
              max={10000}
              value={currentHorsepower}
              onChange={(e) => setCurrentHorsepower(e.target.value)}
              placeholder="192"
            />
          </div>

          <div>
            <label className="form-label">
              Cél teljesítmény (LE)
            </label>
            <input
              className="form-input"
              type="number"
              min={0}
              max={10000}
              value={targetHorsepower}
              onChange={(e) => setTargetHorsepower(e.target.value)}
              placeholder="400"
            />
          </div>

          <div>
            <label className="form-label">Költségkeret (Ft)</label>
            <input
              className="form-input"
              type="number"
              min={0}
              step={1}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label">Határidő</label>
            <input
              className="form-input"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

        </div>

        <div>
          <label className="form-label">Kép URL-je</label>
          <input
            className="form-input"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            maxLength={2048}
          />
        </div>

        {imageUrl && (
          <img
            src={imageUrl}
            alt="Projekt előnézete"
            className="max-h-48 w-full rounded-xl object-cover"
          />
        )}

        <div>
          <label className="form-label">Leírás</label>
          <textarea
            className="form-input min-h-24 resize-y"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A projekt rövid bemutatása..."
            maxLength={5000}
          />
        </div>

        {isEditing && (
          <div>
            <label className="form-label">Projekt állapota</label>
            <select
              className="form-input"
              value={status}
              onChange={(e) =>
                setStatus(Number(e.target.value) as ProjectStatus)
              }
            >
              {Object.entries(projectStatusLabels).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-danger/30
                          bg-danger/10 p-4 text-sm text-danger">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3
                        border-t border-border pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
          >
            Mégse
          </button>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {isEditing
              ? "Módosítások mentése"
              : "Projekt létrehozása"}
          </button>
        </div>

      </form>
    </Modal>
  );
}