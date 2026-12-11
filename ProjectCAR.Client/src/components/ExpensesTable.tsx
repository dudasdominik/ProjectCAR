import {
  Pencil,
  Trash2,
  Receipt,
  Package,
} from "lucide-react";

import type { ExpenseResponse } from "../types/expense";

import {
  formatCurrency,
  formatDate,
} from "../utils/formatters";

interface ExpensesTableProps {
  expenses: ExpenseResponse[];
  onEdit: (expense: ExpenseResponse) => void;
  onDelete: (expense: ExpenseResponse) => void;
}

export default function ExpensesTable({
  expenses,
  onEdit,
  onDelete,
}: ExpensesTableProps) {
  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center
                      rounded-xl border border-dashed
                      border-border bg-surface py-20">

        <Receipt
          size={44}
          className="mb-4 text-text-secondary"
        />

        <h3 className="font-bold">
          Nincs megjeleníthető kiadás
        </h3>

        <p className="mt-2 text-sm text-text-secondary">
          Rögzíts új kiadást, vagy módosítsd a szűrőket.
        </p>

      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl
                    border border-border bg-surface">

      <div className="overflow-x-auto">

        <table className="w-full min-w-[850px] text-left">

          <thead className="border-b border-border
                            bg-background text-xs
                            uppercase text-text-secondary">

            <tr>
              <th className="px-5 py-4">Megnevezés</th>
              <th className="px-5 py-4">Dátum</th>
              <th className="px-5 py-4">Összeg</th>
              <th className="px-5 py-4">Árfolyam</th>
              <th className="px-5 py-4">Forintérték</th>
              <th className="px-5 py-4 text-right">Műveletek</th>
            </tr>

          </thead>

          <tbody className="divide-y divide-border">

            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="hover:bg-background/50"
              >

                <td className="px-5 py-4">

                  <button
                    type="button"
                    onClick={() => onEdit(expense)}
                    className="text-left text-sm font-bold
                               hover:text-primary"
                  >
                    {expense.name}
                  </button>

                  {expense.partName && (
                    <p className="mt-2 flex items-center
                                  gap-2 text-xs text-primary">
                      <Package size={13} />
                      {expense.partName}
                    </p>
                  )}

                  {expense.description && (
                    <p className="mt-1 max-w-[250px]
                                  truncate text-xs
                                  text-text-secondary">
                      {expense.description}
                    </p>
                  )}

                </td>

                <td className="whitespace-nowrap px-5 py-4
                               text-sm text-text-secondary">
                  {formatDate(expense.date)}
                </td>

                <td className="whitespace-nowrap px-5 py-4
                               text-sm">
                  {formatCurrency(
                    expense.amount,
                    expense.currency
                  )}
                </td>

                <td className="px-5 py-4 text-xs
                               text-text-secondary">

                  {expense.currency === "HUF"
                    ? "—"
                    : expense.exchangeRate.toLocaleString(
                        "hu-HU",
                        { maximumFractionDigits: 6 }
                      )}

                </td>

                <td className="whitespace-nowrap px-5 py-4
                               text-sm font-bold text-primary">
                  {formatCurrency(expense.amountInHuf)}
                </td>

                <td className="px-5 py-4">

                  <div className="flex justify-end gap-2">

                    <button
                      type="button"
                      title="Szerkesztés"
                      onClick={() => onEdit(expense)}
                      className="rounded-lg p-2
                                 text-text-secondary
                                 hover:bg-primary/10
                                 hover:text-primary"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      title="Törlés"
                      onClick={() => onDelete(expense)}
                      className="rounded-lg p-2
                                 text-text-secondary
                                 hover:bg-danger/10
                                 hover:text-danger"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}