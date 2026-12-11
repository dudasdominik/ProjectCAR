import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  BookOpen,
  Image,
  CalendarDays,
  LoaderCircle,
  X,
} from "lucide-react";

import { useProject } from "../hooks/useProject";
import { buildLogApi } from "../api/buildLogApi";
import { getErrorMessage } from "../utils/getErrorMassage";
import { formatDate } from "../utils/formatters";

import type { BuildLogResponse } from "../types/buildLog";

import StatCard from "../components/StatCard";
import BuildLogCard from "../components/BuildLogCard";
import BuildLogFormModal from "../components/BuildLogFormModal";
import ConfirmDialog from "../components/ConfirmDialog";

export default function BuildLogPage() {
  const { project } = useProject();

  const [logs, setLogs] = useState<BuildLogResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showCreate, setShowCreate] = useState(false);

  const [editingLog, setEditingLog] =
    useState<BuildLogResponse | null>(null);

  const [deletingLog, setDeletingLog] =
    useState<BuildLogResponse | null>(null);

  async function loadLogs() {
    setLoading(true);
    setError("");

    try {
      const data = await buildLogApi.getAll(project.id);
      setLogs(data);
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
        const data = await buildLogApi.getAll(project.id);

        if (active) {
          setLogs(data);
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

  function handleSaved() {
    setShowCreate(false);
    setEditingLog(null);
    void loadLogs();
  }

  async function confirmDelete() {
    if (!deletingLog) return;

    await buildLogApi.delete(
      project.id,
      deletingLog.id
    );

    await loadLogs();
  }

  const sortedLogs = [...logs].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const filteredLogs = sortedLogs.filter((log) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return `${log.title} ${log.content}`
      .toLowerCase()
      .includes(query);
  });

  const logsWithImages = logs.filter(
    (log) => !!log.imageUrl
  ).length;

  const latestLog = sortedLogs[0];

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center
                      justify-between gap-5">

        <div>

          <p className="text-xs font-bold uppercase
                        tracking-[0.3em] text-primary">
            A projekt története
          </p>

          <h1 className="mt-3 text-4xl font-black
                         italic uppercase lg:text-5xl">
            Építési napló
          </h1>

          <p className="mt-3 text-text-secondary">
            Dokumentáld az építés minden fontos pillanatát.
          </p>

        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setShowCreate(true)}
          disabled={loading}
        >
          <Plus size={20} />
          Új bejegyzés
        </button>

      </div>

      {error && (
        <div className="rounded-xl border border-danger/30
                        bg-danger/10 p-4 text-sm text-danger">

          <p>{error}</p>

          <button
            type="button"
            onClick={() => void loadLogs()}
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

          <div className="grid gap-4 sm:grid-cols-3">

            <StatCard
              label="Naplóbejegyzések"
              value={logs.length}
              icon={BookOpen}
            />

            <StatCard
              label="Képes bejegyzések"
              value={logsWithImages}
              icon={Image}
              color="text-info"
            />

            <StatCard
              label="Legutóbbi bejegyzés"
              value={
                latestLog
                  ? formatDate(latestLog.createdAt)
                  : "Nincs"
              }
              icon={CalendarDays}
              color="text-success"
            />

          </div>

          <div className="flex items-center gap-3
                          rounded-xl border border-border
                          bg-surface p-4">

            <Search
              size={20}
              className="shrink-0 text-text-secondary"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Keresés a naplóbejegyzések között..."
              className="min-w-0 flex-1 bg-transparent
                         text-sm outline-none"
            />

            {search && (
              <button
                type="button"
                title="Keresés törlése"
                onClick={() => setSearch("")}
                className="text-text-secondary
                           hover:text-primary"
              >
                <X size={18} />
              </button>
            )}

          </div>

          <div className="flex items-center
                          justify-between gap-3">

            <h2 className="text-xl font-bold">
              Az építés története
            </h2>

            <span className="text-sm text-text-secondary">
              {filteredLogs.length} / {logs.length} bejegyzés
            </span>

          </div>

          {filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center
                            rounded-2xl border border-dashed
                            border-border bg-surface
                            px-6 py-20 text-center">

              <BookOpen
                size={48}
                className="mb-5 text-text-secondary"
              />

              <h3 className="text-xl font-bold">
                {search.trim()
                  ? "Nincs találat"
                  : "Minden építésnek van egy története"}
              </h3>

              <p className="mt-3 max-w-md text-sm
                            text-text-secondary">

                {search.trim()
                  ? "Próbálkozz másik keresőkifejezéssel."
                  : "Hozd létre az első naplóbejegyzésedet, és dokumentáld a projekt fejlődését."}

              </p>

              {!search.trim() && (
                <button
                  type="button"
                  className="btn-primary mt-6"
                  onClick={() => setShowCreate(true)}
                >
                  <Plus size={18} />
                  Első bejegyzés létrehozása
                </button>
              )}

            </div>
          ) : (
            <div className="relative space-y-6">

              <div className="absolute bottom-0 left-[9px]
                              top-7 w-[2px] bg-border
                              sm:left-[13px]" />

              {filteredLogs.map((log) => (
                <BuildLogCard
                  key={log.id}
                  log={log}
                  onEdit={setEditingLog}
                  onDelete={setDeletingLog}
                />
              ))}

            </div>
          )}

        </>
      )}

      {showCreate && (
        <BuildLogFormModal
          projectId={project.id}
          onClose={() => setShowCreate(false)}
          onSaved={handleSaved}
        />
      )}

      {editingLog && (
        <BuildLogFormModal
          projectId={project.id}
          log={editingLog}
          onClose={() => setEditingLog(null)}
          onSaved={handleSaved}
        />
      )}

      {deletingLog && (
        <ConfirmDialog
          title="Naplóbejegyzés törlése"
          message={`Biztosan törlöd a(z) "${deletingLog.title}" bejegyzést?`}
          onClose={() => setDeletingLog(null)}
          onConfirm={confirmDelete}
        />
      )}

    </div>
  );
}