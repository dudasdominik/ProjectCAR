import { useState } from "react";
import type { FormEvent } from "react";

import { Save, LoaderCircle } from "lucide-react";

import Modal from "./Modal";

import { partApi } from "../api/partApi";
import { getErrorMessage } from "../utils/getErrorMassage";
import { formatCurrency } from "../utils/formatters";

import {
  PartStatus,
  partStatusLabels,
  supportedCurrencies,
} from "../types/part";

import type {
  PartResponse,
  CreatePartRequest,
} from "../types/part";

import type {
  ProjectTaskResponse,
} from "../types/projectTask";

interface PartFormModalProps {
  projectId: string;
  part?: PartResponse;
  tasks: ProjectTaskResponse[];
  onClose: () => void;
  onSaved: () => void;
}

export default function PartFormModal({
  projectId,
  part,
  tasks,
  onClose,
  onSaved,
}: PartFormModalProps) {
  const [form, setForm] = useState<CreatePartRequest>({
    name: part?.name ?? "",
    manufacturer: part?.manufacturer ?? "",
    partNumber: part?.partNumber ?? "",
    description: part?.description ?? "",
    projectTaskId: part?.projectTaskId ?? null,
    quantity: part?.quantity ?? 1,
    unitPrice: part?.unitPrice ?? 0,
    currency: part?.currency ?? "HUF",
    productUrl: part?.productUrl ?? "",
    supplier: part?.supplier ?? "",
    status: part?.status ?? PartStatus.Needed,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField<K extends keyof CreatePartRequest>(
    key: K,
    value: CreatePartRequest[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Az alkatrész neve kötelező.");
      return;
    }

    setLoading(true);
    setError("");

    const request: CreatePartRequest = {
      ...form,
      name: form.name.trim(),
      manufacturer: form.manufacturer?.trim() || null,
      partNumber: form.partNumber?.trim() || null,
      description: form.description?.trim() || null,
      productUrl: form.productUrl?.trim() || null,
      supplier: form.supplier?.trim() || null,
    };

    try {
      if (part) {
        await partApi.update(
          projectId,
          part.id,
          request
        );
      } else {
        await partApi.create(projectId, request);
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
      title={part ? "Alkatrész szerkesztése" : "Új alkatrész"}
      description="Add meg az alkatrész beszerzési adatait."
      onClose={onClose}
      busy={loading}
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="form-label">Alkatrész neve *</label>
          <input
            className="form-input"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Pl. ECUMaster EMU Black"
            maxLength={200}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <div>
            <label className="form-label">Gyártó</label>
            <input
              className="form-input"
              value={form.manufacturer ?? ""}
              onChange={(e) =>
                updateField("manufacturer", e.target.value)
              }
              placeholder="ECUMaster"
              maxLength={100}
            />
          </div>

          <div>
            <label className="form-label">Cikkszám</label>
            <input
              className="form-input"
              value={form.partNumber ?? ""}
              onChange={(e) =>
                updateField("partNumber", e.target.value)
              }
              maxLength={100}
            />
          </div>

          <div>
            <label className="form-label">Beszállító</label>
            <input
              className="form-input"
              value={form.supplier ?? ""}
              onChange={(e) =>
                updateField("supplier", e.target.value)
              }
              placeholder="Race-shop"
              maxLength={150}
            />
          </div>

          <div>
            <label className="form-label">Állapot</label>
            <select
              className="form-input"
              value={form.status}
              onChange={(e) =>
                updateField(
                  "status",
                  Number(e.target.value) as PartStatus
                )
              }
            >
              {Object.entries(partStatusLabels).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

        </div>

        <div className="grid grid-cols-3 gap-3">

          <div>
            <label className="form-label">Mennyiség *</label>
            <input
              type="number"
              className="form-input"
              value={form.quantity}
              min={1}
              max={100000}
              step={1}
              required
              onChange={(e) =>
                updateField("quantity", Number(e.target.value))
              }
            />
          </div>

          <div>
            <label className="form-label">Egységár *</label>
            <input
              type="number"
              className="form-input"
              value={form.unitPrice}
              min={0}
              max={9999999999999999}
              step={0.01}
              required
              onChange={(e) =>
                updateField("unitPrice", Number(e.target.value))
              }
            />
          </div>

          <div>
            <label className="form-label">Pénznem</label>
            <select
              className="form-input"
              value={form.currency}
              onChange={(e) =>
                updateField("currency", e.target.value)
              }
            >
              {[...new Set([
                ...supportedCurrencies,
                form.currency,
              ])].map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>

        </div>

        <div className="flex items-center justify-between
                        rounded-xl border border-primary/20
                        bg-primary/5 p-4">

          <span className="text-sm text-text-secondary">
            Teljes érték
          </span>

          <span className="text-xl font-black text-primary">
            {formatCurrency(
              form.quantity * form.unitPrice,
              form.currency
            )}
          </span>

        </div>

        <div>
          <label className="form-label">
            Kapcsolódó feladat
          </label>

          <select
            className="form-input"
            value={form.projectTaskId ?? ""}
            onChange={(e) =>
              updateField(
                "projectTaskId",
                e.target.value || null
              )
            }
          >
            <option value="">Nincs hozzárendelve</option>

            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Terméklink</label>
          <input
            type="url"
            className="form-input"
            value={form.productUrl ?? ""}
            onChange={(e) =>
              updateField("productUrl", e.target.value)
            }
            placeholder="https://..."
            maxLength={2048}
          />
        </div>

        <div>
          <label className="form-label">Megjegyzés</label>
          <textarea
            className="form-input min-h-24 resize-y"
            value={form.description ?? ""}
            onChange={(e) =>
              updateField("description", e.target.value)
            }
            maxLength={5000}
          />
        </div>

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

            {part ? "Mentés" : "Létrehozás"}
          </button>

        </div>

      </form>
    </Modal>
  );
}