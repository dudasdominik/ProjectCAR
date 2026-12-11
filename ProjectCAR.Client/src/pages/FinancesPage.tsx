import { useEffect, useState } from "react";

import {
  Plus,
  Wallet,
  Banknote,
  PiggyBank,
  Receipt,
  Search,
  LoaderCircle,
  AlertTriangle,
  X,
} from "lucide-react";

import { useProject } from "../hooks/useProject";

import { expenseApi } from "../api/expenseApi";
import { partApi } from "../api/partApi";

import { getErrorMessage } from "../utils/getErrorMassage";

import {
  formatCurrency,
  formatPercentage,
} from "../utils/formatters";

import type {
  ExpenseResponse,
  ExpenseSummaryResponse,
} from "../types/expense";

import type { PartResponse } from "../types/part";

import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import ExpenseChart from "../components/ExpenseChart";
import ExpensesTable from "../components/ExpensesTable";
import ExpenseFormModal from "../components/ExpenseFormModal";
import ConfirmDialog from "../components/ConfirmDialog";

export default function FinancesPage() {
  const { project } = useProject();

  const [expenses, setExpenses] =
    useState<ExpenseResponse[]>([]);

  const [parts, setParts] = useState<PartResponse[]>([]);

  const [summary, setSummary] =
    useState<ExpenseSummaryResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [showCreate, setShowCreate] = useState(false);

  const [editingExpense, setEditingExpense] =
    useState<ExpenseResponse | null>(null);

  const [deletingExpense, setDeletingExpense] =
    useState<ExpenseResponse | null>(null);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [expenseData, summaryData, partData] =
        await Promise.all([
          expenseApi.getAll(project.id),
          expenseApi.getSummary(project.id),
          partApi.getAll(project.id),
        ]);

      setExpenses(expenseData);
      setSummary(summaryData);
      setParts(partData);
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
        const [expenseData, summaryData, partData] =
          await Promise.all([
            expenseApi.getAll(project.id),
            expenseApi.getSummary(project.id),
            partApi.getAll(project.id),
          ]);

        if (active) {
          setExpenses(expenseData);
          setSummary(summaryData);
          setParts(partData);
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
    setEditingExpense(null);
    void loadData();
  }

  async function confirmDelete() {
    if (!deletingExpense) return;

    await expenseApi.delete(
      project.id,
      deletingExpense.id
    );

    await loadData();
  }

  function resetFilters() {
    setSearch("");
    setCurrencyFilter("");
    setDateFrom("");
    setDateTo("");
  }

  const budget = summary?.budget ?? project.budget;
  const totalSpent = summary?.totalSpent ?? 0;
  const remainingBudget = summary?.remainingBudget ?? budget;
  const budgetUsage = summary?.budgetUsagePercentage ?? 0;

  const isOverBudget = totalSpent > budget;

  const currencies = [
    ...new Set(expenses.map((expense) => expense.currency)),
  ].sort();

  const filteredExpenses = expenses
    .filter((expense) => {
      const text = [
        expense.name,
        expense.description,
        expense.partName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (
        search.trim() &&
        !text.includes(search.trim().toLowerCase())
      ) {
        return false;
      }

      if (
        currencyFilter &&
        expense.currency !== currencyFilter
      ) {
        return false;
      }

      const date = expense.date.slice(0, 10);

      if (dateFrom && date < dateFrom) return false;
      if (dateTo && date > dateTo) return false;

      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const filteredTotal = filteredExpenses.reduce(
    (total, expense) => total + expense.amountInHuf,
    0
  );

  const hasFilters =
    !!search || !!currencyFilter || !!dateFrom || !!dateTo;

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center
                      justify-between gap-5">

        <div>

          <p className="text-xs font-bold uppercase
                        tracking-[0.3em] text-primary">
            Költségmenedzsment
          </p>

          <h1 className="mt-3 text-4xl font-black
                         italic uppercase lg:text-5xl">
            Pénzügyek
          </h1>

          <p className="mt-3 text-text-secondary">
            Tartsd ellenőrzés alatt az építés költségeit.
          </p>

        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setShowCreate(true)}
          disabled={loading}
        >
          <Plus size={20} />
          Új kiadás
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
              label="Költségkeret"
              value={formatCurrency(budget)}
              icon={Wallet}
            />

            <StatCard
              label="Összes kiadás"
              value={formatCurrency(totalSpent)}
              icon={Banknote}
              color="text-warning"
            />

            <StatCard
              label="Fennmaradó keret"
              value={formatCurrency(remainingBudget)}
              icon={PiggyBank}
              color={
                isOverBudget
                  ? "text-danger"
                  : "text-success"
              }
            />

            <StatCard
              label="Rögzített kiadások"
              value={summary?.totalExpenses ?? 0}
              icon={Receipt}
              color="text-info"
            />

          </div>

          <section className="rounded-xl border
                              border-border bg-surface p-6">

            <div className="mb-5 flex flex-wrap
                            items-center justify-between gap-3">

              <div>

                <h2 className="text-xl font-bold">
                  Költségkeret felhasználása
                </h2>

                <p className="mt-2 text-sm text-text-secondary">
                  {formatCurrency(totalSpent)}
                  {" / "}
                  {formatCurrency(budget)}
                </p>

              </div>

              <span className={`text-3xl font-black ${
                isOverBudget ? "text-danger" : "text-primary"
              }`}>

                {budget > 0
                  ? formatPercentage(budgetUsage)
                  : "Nincs keret"}

              </span>

            </div>

            <ProgressBar
              value={
                budget > 0
                  ? budgetUsage
                  : totalSpent > 0 ? 100 : 0
              }
              color={
                isOverBudget ? "bg-danger" : "bg-primary"
              }
            />

            <div className="mt-4 flex justify-between
                            text-xs text-text-secondary">

              <span>0 Ft</span>
              <span>{formatCurrency(budget)}</span>

            </div>

            {isOverBudget && (
              <div className="mt-5 flex items-center gap-3
                              rounded-lg border border-danger/20
                              bg-danger/10 p-4 text-sm text-danger">

                <AlertTriangle size={20} />

                A költségkeretet túllépted
                {" "}
                {formatCurrency(Math.abs(remainingBudget))}
                {" összeggel."}

              </div>
            )}

          </section>

          <ExpenseChart expenses={expenses} />

          <div className="flex flex-wrap items-end gap-3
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
                placeholder="Kiadás keresése..."
                className="w-full bg-transparent
                           text-sm outline-none"
              />

            </div>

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

            <div>
              <label className="form-label">Dátumtól</label>

              <input
                type="date"
                className="form-input"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Dátumig</label>

              <input
                type="date"
                className="form-input"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-2 p-3
                           text-sm text-text-secondary
                           hover:text-primary"
              >
                <X size={17} />
                Szűrők törlése
              </button>
            )}

          </div>

          <div className="flex flex-wrap items-center
                          justify-between gap-3">

            <h2 className="text-xl font-bold">
              Kiadások
            </h2>

            <span className="text-sm text-text-secondary">
              {filteredExpenses.length} tétel
              {" · "}
              <span className="font-bold text-primary">
                {formatCurrency(filteredTotal)}
              </span>
            </span>

          </div>

          <ExpensesTable
            expenses={filteredExpenses}
            onEdit={setEditingExpense}
            onDelete={setDeletingExpense}
          />

        </>
      )}

      {showCreate && (
        <ExpenseFormModal
          projectId={project.id}
          parts={parts}
          onClose={() => setShowCreate(false)}
          onSaved={handleSaved}
        />
      )}

      {editingExpense && (
        <ExpenseFormModal
          projectId={project.id}
          expense={editingExpense}
          parts={parts}
          onClose={() => setEditingExpense(null)}
          onSaved={handleSaved}
        />
      )}

      {deletingExpense && (
        <ConfirmDialog
          title="Kiadás törlése"
          message={`Biztosan törlöd a(z) "${deletingExpense.name}" kiadást?`}
          onClose={() => setDeletingExpense(null)}
          onConfirm={confirmDelete}
        />
      )}

    </div>
  );
}