import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface StatusChartItem {
  name: string;
  value: number;
  color: string;
}

interface StatusChartProps {
  title: string;
  data: StatusChartItem[];
  totalLabel: string;
}

export default function StatusChart({
  title,
  data,
  totalLabel,
}: StatusChartProps) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const chartData = total > 0
    ? data.filter((item) => item.value > 0)
    : [
        {
          name: "Nincs adat",
          value: 1,
          color: "#292930",
        },
      ];

  return (
    <section className="rounded-2xl border border-border
                        bg-surface p-6">

      <h2 className="text-lg font-bold">
        {title}
      </h2>

      <div className="relative mt-4 h-56">

        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={total > 0 ? 3 : 0}
              stroke="none"
            >
              {chartData.map((item) => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Pie>

            {total > 0 && (
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181E",
                  border: "1px solid #292930",
                  borderRadius: "10px",
                  color: "#F5F5F5",
                }}
                itemStyle={{ color: "#F5F5F5" }}
              />
            )}

          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute
                        inset-0 flex flex-col
                        items-center justify-center">

          <span className="text-4xl font-bold">
            {total}
          </span>

          <span className="mt-1 text-xs text-text-secondary">
            {totalLabel}
          </span>

        </div>

      </div>

      <div className="mt-4 space-y-3">

        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center gap-3"
          >

            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />

            <span className="flex-1 text-sm text-text-secondary">
              {item.name}
            </span>

            <span className="text-sm font-bold">
              {item.value}
            </span>

          </div>
        ))}

      </div>

    </section>
  );
}