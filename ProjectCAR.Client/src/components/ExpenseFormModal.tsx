import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Save,
  LoaderCircle,
  RefreshCw,
  Globe,
} from "lucide-react";

import Modal from "./Modal";

import { expenseApi } from "../api/expenseApi";
import { exchangeRateApi } from "../api/exchangeRateApi";
import { getErrorMessage } from "../utils/getErrorMassage";
import { formatCurrency } from "../utils/formatters";
import { supportedCurrencies } from "../types/part";

import type { PartResponse } from "../types/part";

import type {
  ExpenseResponse,
  CreateExpenseRequest,
} from "../types/expense";

interface ExpenseFormModalProps {
  projectId: string;
  expense?: ExpenseResponse;
  parts: PartResponse[];
  onClose: () => void;
  onSaved: () => void;
}

export default function ExpenseFormModal({
  projectId,
  expense,
  parts,
  onClose,
  onSaved,
}: ExpenseFormModalProps) {
  const [name, setName] = useState(expense?.name ?? "");
  const [description, setDescription] = useState(
    expense?.description ?? ""
  );

  const [partId, setPartId] = useState(
    expense?.partId ?? ""
  );

  const [amount, setAmount] = useState(
    expense?.amount ?? 0
  );

  const [currency, setCurrency] = useState(
    expense?.currency ?? "HUF"
  );

  const [exchangeRate, setExchangeRate] = useState(
    expense?.exchangeRate ?? 1
  );

  const [date, setDate] = useState(
    expense?.date.slice(0, 10) ??
      new Date().toLocaleDateString("sv-SE")
  );

  const [rateRequest, setRateRequest] = useState(0);
  const [rateDate, setRateDate] = useState("");
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (currency === "HUF") {
      setExchangeRate(1);
      setRateDate("");
      setRateError("");
      setRateLoading(false);
      return;
    }

    if (
      expense &&
      expense.currency === currency &&
      rateRequest === 0
    ) {
      return;
    }

    const controller = new AbortController();

    async function fetchRate() {
      setRateLoading(true);
      setRateError("");
      setRateDate("");

      try {
        const response = await exchangeRateApi.getRate(
          currency,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setExchangeRate(response.rate);
          setRateDate(response.date);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setRateError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setRateLoading(false);
        }
      }
    }

    void fetchRate();

    return () => controller.abort();
  }, [currency, rateRequest, expense]);

  function handleCurrencyChange(value: string) {
    if (value === currency) return;

    setCurrency(value);
    setExchangeRate(value === "HUF" ? 1 : 0);
    setRateRequest((previous) => previous + 1);
  }

  function handlePartChange(value: string) {
    setPartId(value);

    if (expense) return;

    const part = parts.find((item) => item.id === value);

    if (part) {
      setName(part.name);
      setAmount(part.totalPrice);
      handleCurrencyChange(part.currency);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!name.trim() || amount <= 0 || exchangeRate <= 0) {
      setError("Adj meg érvényes nevet, összeget és árfolyamot.");
      return;
    }

    setLoading(true);
    setError("");

    const request: CreateExpenseRequest = {
      name: name.trim(),
      description: description.trim() || null,
      partId: partId || null,
      amount,
      currency,
      exchangeRate: currency === "HUF" ? 1 : exchangeRate,
      date: date
        ? new Date(`${date}T12:00:00`).toISOString()
        : null,
    };

    try {
      if (expense) {
        await expenseApi.update(
          projectId,
          expense.id,
          request
        );
      } else {
        await expenseApi.create(projectId, request);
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
      title={expense ? "Kiadás szerkesztése" : "Új kiadás"}
      description="Rögzítsd a projekt tényleges költségeit."
      onClose={onClose}
      busy={loading}
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="form-label">
            Kapcsolódó alkatrész
          </label>

          <select
            className="form-input"
            value={partId}
            onChange={(e) => handlePartChange(e.target.value)}
          >
            <option value="">Nincs kapcsolódó alkatrész</option>

            {parts.map((part) => (
              <option key={part.id} value={part.id}>
                {part.name} – {formatCurrency(
                  part.totalPrice,
                  part.currency
                )}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Megnevezés *</label>

          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pl. Turbó vásárlása"
            maxLength={200}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <div>
            <label className="form-label">Összeg *</label>

            <input
              type="number"
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={0.01}
              step={0.01}
              required
            />
          </div>

          <div>
            <label className="form-label">Pénznem</label>

            <select
              className="form-input"
              value={currency}
              onChange={(e) =>
                handleCurrencyChange(e.target.value)
              }
            >
              {[...new Set([
                ...supportedCurrencies,
                currency,
              ])].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

        </div>

        {currency !== "HUF" && (
          <div className="space-y-3 rounded-xl border
                          border-border bg-background p-4">

            <div className="flex items-center
                            justify-between gap-3">

              <label className="text-sm font-semibold">
                Árfolyam (Ft/{currency})
              </label>

              <button
                type="button"
                disabled={rateLoading || loading}
                onClick={() =>
                  setRateRequest((previous) => previous + 1)
                }
                className="flex items-center gap-2
                           text-xs font-semibold text-primary"
              >
                <RefreshCw
                  size={15}
                  className={rateLoading ? "animate-spin" : ""}
                />
                Frissítés
              </button>

            </div>

            <input
              type="number"
              className="form-input"
              value={exchangeRate}
              min={0.000001}
              max={999999999999}
              step={0.000001}
              required
              disabled={rateLoading}
              onChange={(e) => {
                setExchangeRate(Number(e.target.value));
                setRateDate("");
              }}
            />

            <div className="flex items-center gap-2
                            text-xs text-text-secondary">

              <Globe size={15} className="text-primary" />

              {rateLoading
                ? "Árfolyam lekérése..."
                : rateDate
                  ? `Frankfurter API · ${rateDate}`
                  : "Mentett vagy kézzel megadott árfolyam"}

            </div>

            {rateError && (
              <p className="text-xs text-warning">
                {rateError} Az árfolyam kézzel is megadható.
              </p>
            )}

          </div>
        )}

        <div className="rounded-xl border border-primary/20
                        bg-primary/5 p-5">

          <p className="text-xs text-text-secondary">
            Forintban számított kiadás
          </p>

          <p className="mt-2 text-3xl font-black text-primary">
            {formatCurrency(amount * exchangeRate)}
          </p>

        </div>

        <div>
          <label className="form-label">Kiadás dátuma</label>

          <input
            type="date"
            className="form-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="form-label">Megjegyzés</label>

          <textarea
            className="form-input min-h-24 resize-y"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
            disabled={loading || rateLoading || exchangeRate <= 0}
          >
            {loading ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Save size={18} />
            )}

            {expense ? "Mentés" : "Kiadás rögzítése"}
          </button>

        </div>

      </form>
    </Modal>
  );
}