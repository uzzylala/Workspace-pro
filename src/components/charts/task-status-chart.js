"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = {
  Pending: "#f59e0b",
  "In Progress": "#6366f1",
  Completed: "#10b981",
};

export default function TaskStatusChart({ data }) {
  const chartData = data.filter((item) => Number(item.total) > 0);

  const totalTasks = chartData.reduce(
    (total, item) => total + Number(item.total),
    0,
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Task Status Breakdown
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Distribution of tasks across different statuses.
        </p>
      </div>

      {totalTasks === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500">
          No task data available yet.
        </p>
      ) : (
        <div className="relative h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="total"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={75}
                outerRadius={105}
                paddingAngle={4}
                stroke="none"
                isAnimationActive
                animationDuration={850}
                animationEasing="ease-out"
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.status}
                    fill={COLORS[item.status] || "#94a3b8"}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  `${value} tasks`,
                  name,
                ]}
              />

              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
            <span className="text-3xl font-bold text-slate-900">
              {totalTasks}
            </span>

            <span className="text-sm text-slate-500">
              Total Tasks
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
