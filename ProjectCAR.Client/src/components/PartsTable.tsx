import {
  Pencil,
  Trash2,
  ExternalLink,
  Package,
  ListTodo,
} from "lucide-react";

import {
  partStatusLabels,
  partStatusColors,
} from "../types/part";

import type {
  PartResponse,
  PartStatus,
} from "../types/part";

import { formatCurrency } from "../utils/formatters";

interface PartsTableProps {
  parts: PartResponse[];
  onEdit: (part: PartResponse) => void;
  onDelete: (part: PartResponse) => void;
  onStatusChange: (
    partId: string,
    status: PartStatus
  ) => void;
  disabled?: boolean;
}

export default function PartsTable({
  parts,
  onEdit,
  onDelete,
  onStatusChange,
  disabled = false,
}: PartsTableProps) {
  if (parts.length === 0) {
    return (
      <div className="flex flex-col items-center
                      rounded-xl border border-dashed
                      border-border bg-surface py-20">

        <Package
          size={44}
          className="mb-4 text-text-secondary"
        />

        <h3 className="font-bold">Nincs megjeleníthető alkatrész</h3>

        <p className="mt-2 text-sm text-text-secondary">
          Adj hozzá új alkatrészt, vagy módosítsd a szűrőket.
        </p>

      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl
                    border border-border bg-surface">

      <div className="overflow-x-auto">

        <table className="w-full min-w-[1050px] text-left">

          <thead className="border-b border-border
                            bg-background text-xs
                            uppercase text-text-secondary">

            <tr>
              <th className="px-5 py-4">Alkatrész</th>
              <th className="px-5 py-4">Beszállító</th>
              <th className="px-5 py-4">Mennyiség</th>
              <th className="px-5 py-4">Egységár</th>
              <th className="px-5 py-4">Összesen</th>
              <th className="px-5 py-4">Állapot</th>
              <th className="px-5 py-4 text-right">Műveletek</th>
            </tr>

          </thead>

          <tbody className="divide-y divide-border">

            {parts.map((part) => (
              <tr
                key={part.id}
                className="transition-colors
                           hover:bg-background/50"
              >

                <td className="px-5 py-4">

                  <button
                    type="button"
                    onClick={() => onEdit(part)}
                    disabled={disabled}
                    className="text-left text-sm font-bold
                               hover:text-primary"
                  >
                    {part.name}
                  </button>

                  {(part.manufacturer || part.partNumber) && (
                    <p className="mt-1 text-xs
                                  text-text-secondary">
                      {[part.manufacturer, part.partNumber]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}

                  {part.projectTaskTitle && (
                    <p className="mt-2 flex items-center
                                  gap-1.5 text-xs text-primary">

                      <ListTodo size={13} />
                      {part.projectTaskTitle}

                    </p>
                  )}

                </td>

                <td className="px-5 py-4 text-sm
                               text-text-secondary">
                  {part.supplier ?? "—"}
                </td>

                <td className="px-5 py-4 text-sm">
                  {part.quantity} db
                </td>

                <td className="whitespace-nowrap px-5 py-4
                               text-sm text-text-secondary">
                  {formatCurrency(
                    part.unitPrice,
                    part.currency
                  )}
                </td>

                <td className="whitespace-nowrap px-5 py-4
                               text-sm font-bold">
                  {formatCurrency(
                    part.totalPrice,
                    part.currency
                  )}
                </td>

                <td className="px-5 py-4">

                  <select
                    value={part.status}
                    disabled={disabled}
                    onChange={(e) =>
                      onStatusChange(
                        part.id,
                        Number(e.target.value) as PartStatus
                      )
                    }
                    className={`cursor-pointer rounded-lg
                                border border-border px-3 py-2
                                text-xs font-semibold outline-none
                                ${partStatusColors[part.status]}`}
                  >
                    {Object.entries(partStatusLabels).map(
                      ([value, label]) => (
                        <option
                          key={value}
                          value={value}
                          className="bg-surface text-text-primary"
                        >
                          {label}
                        </option>
                      )
                    )}
                  </select>

                </td>

                <td className="px-5 py-4">

                  <div className="flex items-center
                                  justify-end gap-2">

                    {part.productUrl &&
                      /^https?:\/\//i.test(part.productUrl) && (
                        <a
                          href={part.productUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Termék megnyitása"
                          className="rounded-lg p-2
                                     text-text-secondary
                                     hover:bg-info/10
                                     hover:text-info"
                        >
                          <ExternalLink size={17} />
                        </a>
                      )}

                    <button
                      type="button"
                      onClick={() => onEdit(part)}
                      disabled={disabled}
                      title="Szerkesztés"
                      className="rounded-lg p-2
                                 text-text-secondary
                                 hover:bg-primary/10
                                 hover:text-primary"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(part)}
                      disabled={disabled}
                      title="Törlés"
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