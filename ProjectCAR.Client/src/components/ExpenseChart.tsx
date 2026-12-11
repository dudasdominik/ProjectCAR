import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { ExpenseResponse } from "../types/expense";

import {
  formatCurrency,
  formatDate,
} from "../utils/formatters";

interface ExpenseChartProps {
  expenses: ExpenseResponse[];
}

export default function ExpenseChart({
  expenses,
}: ExpenseChartProps) {
  const dailyExpenses = new Map<string, number>();

  expenses.forEach((expense) => {
    const date = expense.date.slice(0, 10);

    dailyExpenses.set(
      date,
      (dailyExpenses.get(date) ?? 0) + expense.amountInHuf
    );
  });

  let runningTotal = 0;

  const data = [...dailyExpenses.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => {
      runningTotal += amount;

      return {
        date,
        amount,
        total: runningTotal,
      };
    });

  return (
    <section className="rounded-xl border
                        border-border bg-surface p-6">

      <h2 className="text-xl font-bold">
        Kiadások alakulása
      </h2>

      <p className="mt-2 text-sm text-text-secondary">
        Az építés során felmerült összesített költségek.
      </p>

      {data.length === 0 ? (
        <div className="flex h-[280px] items-center
                        justify-center text-sm
                        text-text-secondary">
          Még nincs megjeleníthető kiadás.
        </div>
      ) : (
        <div className="mt-6 h-[300px] w-full">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: 10,
                bottom: 10,
              }}
            >

              <defs>
                <linearGradient
                  id="expenseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#FF1493"
                    stopOpacity={0.4}
                  />

                  <stop
                    offset="95%"
                    stopColor="#FF1493"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#292930"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                stroke="#9CA3AF"
                fontSize={11}
                tickFormatter={(value) =>
                  formatDate(String(value))
                }
              />

              <YAxis
                stroke="#9CA3AF"
                fontSize={11}
                width={80}
                tickFormatter={(value) =>
                  new Intl.NumberFormat("hu-HU", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(Number(value))
                }
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181E",
                  border: "1px solid #292930",
                  borderRadius: "12px",
                }}
                labelStyle={{
                  color: "#9CA3AF",
                }}
                labelFormatter={(value) =>
                  formatDate(String(value))
                }
                formatter={(value) => [
                  formatCurrency(Number(value)),
                  "Összes kiadás",
                ]}
              />

              <Area
                type="monotone"
                dataKey="total"
                stroke="#FF1493"
                strokeWidth={3}
                fill="url(#expenseGradient)"
                dot={{
                  r: 4,
                  fill: "#FF1493",
                  strokeWidth: 0,
                }}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>
      )}

    </section>
  );
}