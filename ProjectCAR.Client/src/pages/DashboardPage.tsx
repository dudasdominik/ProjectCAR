import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  CarFront,
  Gauge,
  CheckCircle2,
  Package,
  Wallet,
  CalendarDays,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  LoaderCircle,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

import { useProject } from "../hooks/useProject";
import { carProjectApi } from "../api/carProjectApi";
import { getErrorMessage } from "../utils/getErrorMassage";

import {
  formatCurrency,
  formatDate,
  formatPercentage,
} from "../utils/formatters";

import { projectStatusLabels } from "../types/carProject";

import type {
  CarProjectDashboardResponse,
} from "../types/carProject";

import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import StatusChart from "../components/StatusChart";

export default function DashboardPage() {
  const { project } = useProject();

  const [dashboard, setDashboard] =
    useState<CarProjectDashboardResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const data = await carProjectApi.getDashboard(
          project.id
        );

        if (active) {
          setDashboard(data);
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

    void loadDashboard();

    return () => {
      active = false;
    };
  }, [project.id]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle
          size={36}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="rounded-xl border border-danger/30
                      bg-danger/10 p-6 text-danger">
        {error || "Nem sikerült betölteni a projekt adatait."}
      </div>
    );
  }

  const taskData = [
    {
      name: "Teendő",
      value: dashboard.todoTasks,
      color: "#9CA3AF",
    },
    {
      name: "Folyamatban",
      value: dashboard.inProgressTasks,
      color: "#FF1493",
    },
    {
      name: "Ellenőrzés alatt",
      value: dashboard.inReviewTasks,
      color: "#F59E0B",
    },
    {
      name: "Befejezve",
      value: dashboard.completedTasks,
      color: "#22C55E",
    },
  ];

  const partData = [
    {
      name: "Beszerzendő",
      value: dashboard.neededParts,
      color: "#9CA3AF",
    },
    {
      name: "Megrendelve",
      value: dashboard.orderedParts,
      color: "#F59E0B",
    },
    {
      name: "Megérkezett",
      value: dashboard.receivedParts,
      color: "#3B82F6",
    },
    {
      name: "Beszerelve",
      value: dashboard.installedParts,
      color: "#22C55E",
    },
  ];

  const horsepowerProgress =
    project.targetHorsepower &&
    project.currentHorsepower !== null
      ? project.currentHorsepower /
        project.targetHorsepower * 100
      : 0;

  const overBudget =
    dashboard.totalSpent > project.budget;

  return (
    <div className="space-y-8">

      <div>
        <p className="text-xs font-bold uppercase
                      tracking-[0.3em] text-primary">
          Projekt dashboard
        </p>

        <h1 className="mt-3 text-4xl font-black
                       italic uppercase lg:text-5xl">
          Áttekintés
        </h1>

        <p className="mt-3 text-text-secondary">
          Kövesd nyomon az autód építésének előrehaladását.
        </p>
      </div>

      <section className="relative overflow-hidden
                          rounded-2xl border border-border
                          bg-surface">

        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={project.name}
            className="absolute inset-0 h-full w-full
                       object-cover"
          />
        ) : (
          <CarFront
            size={200}
            className="absolute right-8 top-8
                       text-text-secondary/10"
          />
        )}

        <div className="absolute inset-0
                        bg-linear-to-r from-black/95
                        via-black/70 to-black/20" />

        <div className="relative flex min-h-72 flex-col
                        justify-end p-6 lg:p-10">

          <span className="mb-4 w-fit rounded-full
                           border border-primary/30
                           bg-primary/15 px-3 py-1.5
                           text-xs font-bold text-primary">
            {projectStatusLabels[project.status]}
          </span>

          <h2 className="text-3xl font-black italic
                         text-white lg:text-5xl">
            {project.name}
          </h2>

          <p className="mt-3 text-sm text-gray-300">
            {project.year} · {project.brand} {project.model}
            {project.engine && ` · ${project.engine}`}
          </p>

          {project.description && (
            <p className="mt-4 max-w-xl whitespace-pre-wrap
                          text-sm leading-relaxed text-gray-300">
              {project.description}
            </p>
          )}

          <div className="mt-5 flex items-center gap-2
                          text-sm text-gray-300">

            <CalendarDays size={17} />

            Határidő: {formatDate(project.deadline)}

          </div>

        </div>

      </section>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        <StatCard
          label="Projekt készültsége"
          value={formatPercentage(
            dashboard.progressPercentage
          )}
          icon={ChartNoAxesColumnIncreasing}
        />

        <StatCard
          label="Cél teljesítmény"
          value={
            project.targetHorsepower !== null
              ? `${project.targetHorsepower} LE`
              : "—"
          }
          icon={Gauge}
          color="text-info"
        />

        <StatCard
          label="Elkészült feladatok"
          value={`${dashboard.completedTasks} / ${dashboard.totalTasks}`}
          icon={CheckCircle2}
          color="text-success"
        />

        <StatCard
          label="Beszerelt alkatrészek"
          value={`${dashboard.installedParts} / ${dashboard.totalParts}`}
          icon={Package}
          color="text-warning"
        />

      </div>

      {dashboard.overdueTasks > 0 && (
        <div className="flex flex-wrap items-center
                        gap-4 rounded-xl border
                        border-danger/30 bg-danger/10 p-5">

          <AlertTriangle
            size={25}
            className="shrink-0 text-danger"
          />

          <div className="flex-1">

            <p className="font-bold text-danger">
              {dashboard.overdueTasks} lejárt határidejű feladat
            </p>

            <p className="mt-1 text-sm text-text-secondary">
              Ellenőrizd a még be nem fejezett feladatokat.
            </p>

          </div>

          <Link
            to="../tasks"
            className="flex items-center gap-2
                       text-sm font-bold text-danger"
          >
            Feladatok
            <ArrowRight size={17} />
          </Link>

        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">

        <section className="rounded-2xl border border-border
                            bg-surface p-6">

          <h2 className="text-lg font-bold">
            Projekt előrehaladása
          </h2>

          <div className="mb-3 mt-6 flex items-center
                          justify-between text-sm">

            <span className="text-text-secondary">
              Feladatok készültsége
            </span>

            <span className="font-bold text-primary">
              {formatPercentage(
                dashboard.progressPercentage
              )}
            </span>

          </div>

          <ProgressBar value={dashboard.progressPercentage} />

          <p className="mt-3 text-sm text-text-secondary">
            {dashboard.completedTasks} elkészült feladat
            a(z) {dashboard.totalTasks} feladatból.
          </p>

          <div className="my-6 border-t border-border" />

          <div className="mb-3 flex items-center
                          justify-between text-sm">

            <span className="text-text-secondary">
              Teljesítménycél
            </span>

            <span className="font-bold text-info">
              {project.currentHorsepower ?? "—"} /
              {" "}{project.targetHorsepower ?? "—"} LE
            </span>

          </div>

          <ProgressBar
            value={horsepowerProgress}
            color="bg-info"
          />

          <p className="mt-3 text-sm text-text-secondary">
            Jelenlegi teljesítmény a kitűzött célhoz képest.
          </p>

        </section>

        <section className="rounded-2xl border border-border
                            bg-surface p-6">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-bold">
              Költségkeret
            </h2>

            <Wallet size={23} className="text-primary" />

          </div>

          <p className="mt-5 text-sm text-text-secondary">
            Eddigi kiadások
          </p>

          <p className={`mt-2 text-3xl font-bold ${
            overBudget ? "text-danger" : "text-primary"
          }`}>
            {formatCurrency(dashboard.totalSpent)}
          </p>

          <div className="mt-5">

            <ProgressBar
              value={dashboard.budgetUsagePercentage}
              color={
                overBudget ? "bg-danger" : "bg-primary"
              }
            />

          </div>

          <p className="mt-2 text-xs text-text-secondary">
            Felhasználva:{" "}
            {project.budget > 0
              ? formatPercentage(
                  dashboard.budgetUsagePercentage
                )
              : "Nincs megadott költségkeret"}
          </p>

          <div className="my-5 border-t border-border" />

          <div className="grid grid-cols-2 gap-4">

            <div>

              <p className="text-xs text-text-secondary">
                Teljes keret
              </p>

              <p className="mt-2 font-bold">
                {formatCurrency(project.budget)}
              </p>

            </div>

            <div>

              <p className="text-xs text-text-secondary">
                Fennmaradó keret
              </p>

              <p className={`mt-2 font-bold ${
                overBudget ? "text-danger" : "text-success"
              }`}>
                {formatCurrency(dashboard.remainingBudget)}
              </p>

            </div>

          </div>

        </section>

      </div>

      <div className="grid gap-6 xl:grid-cols-2">

        <StatusChart
          title="Feladatok állapota"
          data={taskData}
          totalLabel="feladat"
        />

        <StatusChart
          title="Alkatrészek állapota"
          data={partData}
          totalLabel="alkatrész"
        />

      </div>

      <section className="rounded-2xl border border-border
                          bg-surface p-6">

        <h2 className="text-lg font-bold">
          Gyors navigáció
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2
                        xl:grid-cols-4">

          {[
            {
              title: "Feladatok",
              path: "../tasks",
              icon: CheckCircle2,
              description: `${dashboard.totalTasks} feladat`,
            },
            {
              title: "Alkatrészek",
              path: "../parts",
              icon: Package,
              description: `${dashboard.totalParts} alkatrész`,
            },
            {
              title: "Pénzügyek",
              path: "../finances",
              icon: Wallet,
              description: formatCurrency(dashboard.totalSpent),
            },
            {
              title: "Építési napló",
              path: "../build-log",
              icon: BookOpen,
              description: `${dashboard.totalBuildLogs} bejegyzés`,
            },
          ].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="group rounded-xl border border-border
                         bg-background p-4 transition-colors
                         hover:border-primary"
            >

              <div className="flex items-center
                              justify-between">

                <item.icon
                  size={23}
                  className="text-primary"
                />

                <ArrowRight
                  size={17}
                  className="text-text-secondary
                             group-hover:text-primary"
                />

              </div>

              <p className="mt-4 font-bold">
                {item.title}
              </p>

              <p className="mt-1 text-xs text-text-secondary">
                {item.description}
              </p>

            </Link>
          ))}

        </div>

      </section>

    </div>
  );
}