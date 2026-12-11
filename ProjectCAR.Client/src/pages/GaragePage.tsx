import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  CarFront,
  LogOut,
  Search,
  FolderKanban,
  Wallet,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { carProjectApi } from "../api/carProjectApi";
import { getErrorMessage } from "../utils/getErrorMassage";
import { formatCurrency } from "../utils/formatters";

import ProjectCard from "../components/ProjectCard";
import ProjectFormModal from "../components/ProjectFormModal";
import ConfirmDialog from "../components/ConfirmDialog";

import type {
  CarProjectResponse,
  CarProjectSummaryResponse,
} from "../types/carProject";

export default function GaragePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] =
    useState<CarProjectSummaryResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [editingProject, setEditingProject] =
    useState<CarProjectResponse | null>(null);

  const [deletingProject, setDeletingProject] =
    useState<CarProjectSummaryResponse | null>(null);

  async function loadProjects() {
    setLoading(true);
    setError("");

    try {
      const data = await carProjectApi.getAll();
      setProjects(data);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit(id: string) {
    try {
      const project = await carProjectApi.getById(id);
      setEditingProject(project);
    } catch (error) {
      alert(getErrorMessage(error));
    }
  }

  function handleDelete(id: string) {
    const project = projects.find((p) => p.id === id);

    if (project) {
      setDeletingProject(project);
    }
  }

  async function confirmDelete() {
    if (!deletingProject) return;

    await carProjectApi.delete(deletingProject.id);
    await loadProjects();
  }

  function handleSaved() {
    setShowCreateModal(false);
    setEditingProject(null);
    void loadProjects();
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  const filteredProjects = projects.filter((project) =>
    `${project.name} ${project.brand} ${project.model}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeProjects = projects.filter(
    (project) => project.status === 0
  ).length;

  const totalSpent = projects.reduce(
    (sum, project) => sum + project.totalSpent,
    0
  );

  const completedTasks = projects.reduce(
    (sum, project) => sum + project.completedTasks,
    0
  );

  const stats = [
    {
      label: "Összes projekt",
      value: projects.length,
      icon: CarFront,
      color: "text-primary",
    },
    {
      label: "Aktív projektek",
      value: activeProjects,
      icon: FolderKanban,
      color: "text-info",
    },
    {
      label: "Elkészült feladatok",
      value: completedTasks,
      icon: CheckCircle2,
      color: "text-success",
    },
    {
      label: "Összes kiadás",
      value: formatCurrency(totalSpent),
      icon: Wallet,
      color: "text-warning",
    },
  ];

  return (
    <main className="min-h-screen bg-background">

      <header className="border-b border-border bg-surface">

        <div className="mx-auto flex max-w-[1600px]
                        items-center justify-between
                        px-6 py-5 lg:px-10">

          <h1 className="text-3xl font-black italic
                         tracking-tight">
            Project<span className="text-primary">CAR</span>
          </h1>

          <div className="flex items-center gap-4">

            <div className="flex h-10 w-10 items-center
                            justify-center rounded-full
                            bg-primary/15 font-bold
                            text-primary">
              {user?.userName.charAt(0).toUpperCase()}
            </div>

            <span className="hidden text-sm font-medium sm:block">
              {user?.userName}
            </span>

            <button
              onClick={logout}
              title="Kijelentkezés"
              className="rounded-lg p-2 text-text-secondary
                         hover:bg-background hover:text-white"
            >
              <LogOut size={20} />
            </button>

          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px]
                      px-6 py-10 lg:px-10">

        <div className="flex flex-wrap items-center
                        justify-between gap-5">

          <div>
            <p className="text-xs font-bold uppercase
                          tracking-[0.3em] text-primary">
              ProjectCAR / Garázs
            </p>

            <h2 className="mt-3 text-4xl font-black italic
                           uppercase lg:text-5xl">
              Garázsom
            </h2>

            <p className="mt-3 text-text-secondary">
              Üdv, {user?.userName}! Kezdődhet az építés.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 rounded-xl
                       bg-primary px-6 py-3.5 font-bold
                       text-white hover:bg-primary-light"
          >
            <Plus size={21} />
            Új projekt
          </button>

        </div>

        <div className="mt-10 grid grid-cols-2
                        gap-4 xl:grid-cols-4">

          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border
                         bg-surface p-5"
            >

              <stat.icon
                size={23}
                className={stat.color}
              />

              <p className="mt-4 text-2xl font-bold">
                {stat.value}
              </p>

              <p className="mt-1 text-sm text-text-secondary">
                {stat.label}
              </p>

            </div>
          ))}

        </div>

        <div className="mb-6 mt-12 flex flex-wrap
                        items-center justify-between gap-4">

          <h3 className="text-2xl font-bold">
            Autóprojektjeim
          </h3>

          <div className="flex items-center gap-3
                          rounded-xl border border-border
                          bg-surface px-4 py-3">

            <Search size={18} className="text-text-secondary" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Projekt keresése..."
              className="min-w-0 bg-transparent text-sm
                         outline-none"
            />

          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <LoaderCircle
              size={35}
              className="animate-spin text-primary"
            />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-danger/30
                          bg-danger/10 p-6 text-danger">

            <p>{error}</p>

            <button
              onClick={() => void loadProjects()}
              className="mt-4 font-bold underline"
            >
              Újrapróbálkozás
            </button>

          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6
                          md:grid-cols-2 xl:grid-cols-3">

            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={(id) => navigate(`/projects/${id}/overview`)}
                onEdit={(id) => void handleEdit(id)}
                onDelete={handleDelete}
              />
            ))}

            {filteredProjects.length === 0 && search && (
              <p className="col-span-full py-10 text-center
                            text-text-secondary">
                Nincs a keresésnek megfelelő projekt.
              </p>
            )}

            {!search && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex min-h-[350px] flex-col
                           items-center justify-center
                           rounded-2xl border-2 border-dashed
                           border-border bg-surface/30
                           transition-colors
                           hover:border-primary
                           hover:bg-primary/5"
              >

                <div className="flex h-16 w-16 items-center
                                justify-center rounded-full
                                bg-primary/10 text-primary">
                  <Plus size={32} />
                </div>

                <h3 className="mt-5 text-lg font-bold">
                  Új autóprojekt
                </h3>

                <p className="mt-2 text-sm text-text-secondary">
                  Add hozzá a következő autódat!
                </p>

              </button>
            )}

          </div>
        )}

      </div>

      {showCreateModal && (
        <ProjectFormModal
          onClose={() => setShowCreateModal(false)}
          onSaved={handleSaved}
        />
      )}

      {editingProject && (
        <ProjectFormModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onSaved={handleSaved}
        />
      )}

      {deletingProject && (
        <ConfirmDialog
          title="Projekt törlése"
          message={`Biztosan törlöd a(z) "${deletingProject.name}"
            projektet? A hozzá tartozó feladatok, alkatrészek,
            kiadások és naplóbejegyzések is véglegesen törlődnek.`}
          onClose={() => setDeletingProject(null)}
          onConfirm={confirmDelete}
        />
      )}

    </main>
  );
}