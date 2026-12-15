"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function TaskCompletionTrendChart({ data }) {
  const chartData = data.map((item) => ({
    date: new Date(item.completion_date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    }),
    completedTasks: Number(item.completed_tasks),
  }));

  const totalCompleted = chartData.reduce(
    (total, item) => total + item.completedTasks,
    0,
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Task Completion Trends
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Track how many tasks were completed over time.
        </p>
      </div>

      {chartData.length === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500">
          No task completion activity available yet.
        </p>
      ) : (
        <>
          <div className="mb-4">
            <p className="text-2xl font-bold text-slate-900">
              {totalCompleted}
            </p>
            <p className="text-xs text-slate-500">
              Recorded completions in this dataset
            </p>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={35}
                />

                <Tooltip
                  formatter={(value) => [
                    `${value} tasks`,
                    "Completed",
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="completedTasks"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#6366f1" }}
                  activeDot={{ r: 7 }}
                  isAnimationActive
                  animationDuration={1000}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
