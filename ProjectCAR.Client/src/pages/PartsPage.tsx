import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  ShoppingCart,
  Truck,
  PackageCheck,
  Wrench,
  LoaderCircle,
  Wallet,
  X,
} from "lucide-react";

import { useProject } from "../hooks/useProject";

import { partApi } from "../api/partApi";
import { projectTaskApi } from "../api/projectTaskApi";

import { getErrorMessage } from "../utils/getErrorMassage";

import {
  formatCurrency,
  formatPercentage,
} from "../utils/formatters";

import { partStatusLabels } from "../types/part";

import type {
  PartResponse,
  PartStatus,
  PartSummaryResponse,
} from "../types/part";

import type {
  ProjectTaskResponse,
} from "../types/projectTask";

import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import PartFormModal from "../components/PartFormModal";
import PartsTable from "../components/PartsTable";
import ConfirmDialog from "../components/ConfirmDialog";

export default function PartsPage() {
  const { project } = useProject();

  const [parts, setParts] = useState<PartResponse[]>([]);

  const [tasks, setTasks] =
    useState<ProjectTaskResponse[]>([]);

  const [summary, setSummary] =
    useState<PartSummaryResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<PartStatus | "">("");

  const [currencyFilter, setCurrencyFilter] =
    useState("");

  const [taskFilter, setTaskFilter] = useState("");

  const [showCreate, setShowCreate] = useState(false);

  const [editingPart, setEditingPart] =
    useState<PartResponse | null>(null);

  const [deletingPart, setDeletingPart] =
    useState<PartResponse | null>(null);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [partData, summaryData, taskData] =
        await Promise.all([
          partApi.getAll(project.id),
          partApi.getSummary(project.id),
          projectTaskApi.getAll(project.id),
        ]);

      setParts(partData);
      setSummary(summaryData);
      setTasks(taskData);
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
        const [partData, summaryData, taskData] =
          await Promise.all([
            partApi.getAll(project.id),
            partApi.getSummary(project.id),
            projectTaskApi.getAll(project.id),
          ]);

        if (active) {
          setParts(partData);
          setSummary(summaryData);
          setTasks(taskData);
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

  async function handleStatusChange(
    partId: string,
    status: PartStatus
  ) {
    setSaving(true);
    setError("");

    try {
      const updated = await partApi.updateStatus(
        project.id,
        partId,
        { status }
      );

      setParts((previous) =>
        previous.map((part) =>
          part.id === updated.id ? updated : part
        )
      );

      const updatedSummary =
        await partApi.getSummary(project.id);

      setSummary(updatedSummary);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function handleSaved() {
    setShowCreate(false);
    setEditingPart(null);
    void loadData();
  }

  async function confirmDelete() {
    if (!deletingPart) return;

    await partApi.delete(
      project.id,
      deletingPart.id
    );

    await loadData();
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("");
    setCurrencyFilter("");
    setTaskFilter("");
  }

  const currencies = [
    ...new Set(parts.map((part) => part.currency)),
  ].sort();

  const filteredParts = parts
    .filter((part) => {
      const searchableText = [
        part.name,
        part.manufacturer,
        part.partNumber,
        part.supplier,
        part.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (
        search.trim() &&
        !searchableText.includes(
          search.trim().toLowerCase()
        )
      ) {
        return false;
      }

      if (
        statusFilter !== "" &&
        part.status !== statusFilter
      ) {
        return false;
      }

      if (
        currencyFilter &&
        part.currency !== currencyFilter
      ) {
        return false;
      }

      if (
        taskFilter &&
        part.projectTaskId !== taskFilter
      ) {
        return false;
      }

      return true;
    })
    .sort(
      (a, b) =>
        a.status - b.status ||
        a.name.localeCompare(b.name, "hu")
    );

  const hasFilters =
    !!search ||
    statusFilter !== "" ||
    !!currencyFilter ||
    !!taskFilter;

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center
                      justify-between gap-5">

        <div>

          <p className="text-xs font-bold uppercase
                        tracking-[0.3em] text-primary">
            Beszerzésmenedzsment
          </p>

          <h1 className="mt-3 text-4xl font-black
                         italic uppercase lg:text-5xl">
            Alkatrészek
          </h1>

          <p className="mt-3 text-text-secondary">
            Kövesd nyomon az építéshez szükséges alkatrészeket.
          </p>

        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setShowCreate(true)}
          disabled={loading || saving}
        >
          <Plus size={20} />
          Új alkatrész
        </button>

      </div>

      {error && (
        <div className="rounded-xl border border-danger/30
                        bg-danger/10 p-4 text-sm text-danger">

          <p>{error}</p>

          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-2 font-semibold underline"
          >
            Újrapróbálkozás
          </button>

        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-24">

          <LoaderCircle
            size={36}
            className="animate-spin text-primary"
          />

        </div>
      ) : (
        <>

          <div className="grid grid-cols-2 gap-4
                          xl:grid-cols-4">

            <StatCard
              label="Beszerzendő"
              value={summary?.neededParts ?? 0}
              icon={ShoppingCart}
              color="text-text-secondary"
            />

            <StatCard
              label="Megrendelve"
              value={summary?.orderedParts ?? 0}
              icon={Truck}
              color="text-warning"
            />

            <StatCard
              label="Megérkezett"
              value={summary?.receivedParts ?? 0}
              icon={PackageCheck}
              color="text-info"
            />

            <StatCard
              label="Beszerelve"
              value={summary?.installedParts ?? 0}
              icon={Wrench}
              color="text-success"
            />

          </div>

          <section className="rounded-xl border
                              border-border bg-surface p-6">

            <div className="mb-4 flex items-center
                            justify-between gap-3">

              <div>

                <h2 className="font-bold">
                  Beszerelési készültség
                </h2>

                <p className="mt-1 text-xs
                              text-text-secondary">
                  {summary?.installedParts ?? 0}
                  {" / "}
                  {summary?.totalParts ?? 0}
                  {" alkatrésztétel beszerelve"}
                </p>

              </div>

              <span className="text-2xl font-black
                               text-primary">

                {formatPercentage(
                  summary?.installationProgressPercentage ?? 0
                )}

              </span>

            </div>

            <ProgressBar
              value={
                summary?.installationProgressPercentage ?? 0
              }
            />

            <p className="mt-4 text-xs text-text-secondary">
              Összes fizikai mennyiség:
              {" "}
              {summary?.totalQuantity ?? 0} db
            </p>

          </section>

          <section className="space-y-4">

            <div className="flex items-center gap-2">

              <Wallet size={20} className="text-primary" />

              <h2 className="text-xl font-bold">
                Alkatrészek értéke
              </h2>

            </div>

            <div className="grid gap-4 sm:grid-cols-2
                            xl:grid-cols-3">

              {summary?.currencySummaries.map((item) => (
                <div
                  key={item.currency}
                  className="rounded-xl border border-border
                             bg-surface p-5"
                >

                  <p className="text-xs font-bold uppercase
                                tracking-widest text-primary">
                    {item.currency}
                  </p>

                  <p className="mt-3 text-2xl font-black">
                    {formatCurrency(
                      item.totalValue,
                      item.currency
                    )}
                  </p>

                  <div className="mt-5 space-y-3
                                  border-t border-border pt-4">

                    {[
                      {
                        label: "Beszerzendő",
                        value: item.neededValue,
                        color: "text-text-secondary",
                      },
                      {
                        label: "Megrendelve",
                        value: item.orderedValue,
                        color: "text-warning",
                      },
                      {
                        label: "Megérkezett",
                        value: item.receivedValue,
                        color: "text-info",
                      },
                      {
                        label: "Beszerelve",
                        value: item.installedValue,
                        color: "text-success",
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center
                                   justify-between gap-2
                                   text-xs"
                      >

                        <span className={row.color}>
                          {row.label}
                        </span>

                        <span className="font-medium">
                          {formatCurrency(
                            row.value,
                            item.currency
                          )}
                        </span>

                      </div>
                    ))}

                  </div>

                </div>
              ))}

              {!summary?.currencySummaries.length && (
                <p className="text-sm text-text-secondary">
                  Még nincs rögzített alkatrészérték.
                </p>
              )}

            </div>

          </section>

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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Alkatrész keresése..."
                className="w-full bg-transparent
                           text-sm outline-none"
              />

            </div>

            <select
              className="form-input w-auto"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value) as PartStatus
                )
              }
            >
              <option value="">Minden állapot</option>

              {Object.entries(partStatusLabels).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>

            <select
              className="form-input w-auto"
              value={currencyFilter}
              onChange={(e) =>
                setCurrencyFilter(e.target.value)
              }
            >
              <option value="">Minden pénznem</option>

              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>

            <select
              className="form-input w-auto max-w-[220px]"
              value={taskFilter}
              onChange={(e) =>
                setTaskFilter(e.target.value)
              }
            >
              <option value="">Minden feladat</option>

              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-2 p-2
                           text-sm text-text-secondary
                           hover:text-primary"
              >
                <X size={17} />
                Szűrők törlése
              </button>
            )}

          </div>

          <div className="flex items-center
                          justify-between gap-3">

            <h2 className="text-xl font-bold">
              Alkatrészlista
            </h2>

            <div className="flex items-center gap-3">

              {saving && (
                <LoaderCircle
                  size={17}
                  className="animate-spin text-primary"
                />
              )}

              <span className="text-sm text-text-secondary">
                {filteredParts.length} / {parts.length} tétel
              </span>

            </div>

          </div>

          <PartsTable
            parts={filteredParts}
            onEdit={setEditingPart}
            onDelete={setDeletingPart}
            onStatusChange={(id, status) =>
              void handleStatusChange(id, status)
            }
            disabled={saving}
          />

        </>
      )}

      {showCreate && (
        <PartFormModal
          projectId={project.id}
          tasks={tasks}
          onClose={() => setShowCreate(false)}
          onSaved={handleSaved}
        />
      )}

      {editingPart && (
        <PartFormModal
          projectId={project.id}
          part={editingPart}
          tasks={tasks}
          onClose={() => setEditingPart(null)}
          onSaved={handleSaved}
        />
      )}

      {deletingPart && (
        <ConfirmDialog
          title="Alkatrész törlése"
          message={`Biztosan törlöd a(z) "${deletingPart.name}" alkatrészt?`}
          onClose={() => setDeletingPart(null)}
          onConfirm={confirmDelete}
        />
      )}

    </div>
  );
}