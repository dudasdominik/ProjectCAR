import { useEffect, useState } from "react";

import {
  Link,
  NavLink,
  Outlet,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  LayoutDashboard,
  ListTodo,
  Package,
  Wallet,
  BookOpen,
  CarFront,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { carProjectApi } from "../api/carProjectApi";
import { getErrorMessage } from "../utils/getErrorMassage";

import LoadingScreen from "../components/LoadingScreen";

import type {
  CarProjectResponse,
} from "../types/carProject";

export interface ProjectOutletContext {
  project: CarProjectResponse;
  reloadProject: () => Promise<void>;
}

const navigation = [
  {
    label: "Áttekintés",
    path: "overview",
    icon: LayoutDashboard,
  },
  {
    label: "Feladatok",
    path: "tasks",
    icon: ListTodo,
  },
  {
    label: "Alkatrészek",
    path: "parts",
    icon: Package,
  },
  {
    label: "Pénzügyek",
    path: "finances",
    icon: Wallet,
  },
  {
    label: "Építési napló",
    path: "build-log",
    icon: BookOpen,
  },
];

export default function ProjectLayout() {
  const { projectId } = useParams();
  const { user, logout } = useAuth();

  const [project, setProject] =
    useState<CarProjectResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function reloadProject() {
    if (!projectId) return;

    const data = await carProjectApi.getById(projectId);
    setProject(data);
  }

  useEffect(() => {
    let active = true;

    async function loadProject() {
      setLoading(true);
      setError("");
      setProject(null);

      try {
        if (!projectId) {
          throw new Error("Hiányzó projektazonosító.");
        }

        const data = await carProjectApi.getById(projectId);

        if (active) {
          setProject(data);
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

    void loadProject();

    return () => {
      active = false;
    };
  }, [projectId]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !project) {
    return (
      <main className="flex min-h-screen flex-col
                       items-center justify-center gap-5">

        <CarFront size={60} className="text-primary" />

        <h1 className="text-2xl font-bold">
          A projekt nem érhető el.
        </h1>

        <p className="text-text-secondary">
          {error}
        </p>

        <Link to="/garage" className="btn-primary">
          <ArrowLeft size={18} />
          Vissza a garázsba
        </Link>

      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex
                    w-64 flex-col border-r border-border
                    bg-surface transition-transform
                    duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >

        <div className="flex items-center justify-between p-6">

          <Link
            to="/garage"
            className="text-3xl font-black italic tracking-tight"
          >
            Project<span className="text-primary">CAR</span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-text-secondary lg:hidden"
            aria-label="Menü bezárása"
          >
            <X size={22} />
          </button>

        </div>

        <div className="flex-1 overflow-y-auto px-4">

          <Link
            to="/garage"
            className="flex items-center gap-3 rounded-lg
                       px-3 py-3 text-sm text-text-secondary
                       hover:bg-background hover:text-white"
          >
            <ArrowLeft size={18} />
            Vissza a garázsba
          </Link>

          <div className="my-4 border-t border-border" />

          <div className="overflow-hidden rounded-xl
                          border border-border bg-background">

            <div className="aspect-video overflow-hidden">

              {project.imageUrl ? (
                <img
                  src={project.imageUrl}
                  alt={project.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center
                                justify-center">
                  <CarFront
                    size={48}
                    className="text-text-secondary/30"
                  />
                </div>
              )}

            </div>

            <div className="p-3">

              <p className="truncate text-sm font-bold">
                {project.name}
              </p>

              <p className="mt-1 text-xs text-text-secondary">
                {project.engine ??
                  `${project.brand} ${project.model}`}
              </p>

            </div>

          </div>

          <p className="mb-3 mt-8 px-3 text-xs font-bold
                        uppercase tracking-widest
                        text-text-secondary">
            Projektmenü
          </p>

          <nav className="space-y-1">

            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={`/projects/${project.id}/${item.path}`}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg
                   border-l-2 px-4 py-3.5 text-sm
                   font-medium transition-colors ${
                    isActive
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-transparent text-text-secondary hover:bg-background hover:text-white"
                  }`
                }
              >
                <item.icon size={20} />
                {item.label}
              </NavLink>
            ))}

          </nav>

        </div>

        <div className="border-t border-border p-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-full bg-primary/15
                            font-bold text-primary">
              {user?.userName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-semibold">
                {user?.userName}
              </p>

              <p className="truncate text-xs text-text-secondary">
                {user?.email}
              </p>

            </div>

            <button
              onClick={logout}
              title="Kijelentkezés"
              aria-label="Kijelentkezés"
              className="rounded-lg p-2 text-text-secondary
                         hover:bg-background hover:text-danger"
            >
              <LogOut size={18} />
            </button>

          </div>

        </div>

      </aside>

      <div className="lg:ml-64">

        <header className="sticky top-0 z-20 flex
                           min-h-16 items-center gap-4
                           border-b border-border
                           bg-background/90 px-6
                           backdrop-blur-md">

          <button
            onClick={() => setSidebarOpen(true)}
            className="text-text-secondary lg:hidden"
            aria-label="Menü megnyitása"
          >
            <Menu size={24} />
          </button>

          <Link
            to="/garage"
            className="text-sm text-text-secondary
                       hover:text-primary"
          >
            Garázsom
          </Link>

          <span className="text-text-secondary">/</span>

          <span className="truncate text-sm font-semibold">
            {project.name}
          </span>

        </header>

        <main className="mx-auto max-w-[1800px] p-6 lg:p-8">

          <Outlet
            context={{
              project,
              reloadProject,
            } satisfies ProjectOutletContext}
          />

        </main>

      </div>

    </div>
  );
}