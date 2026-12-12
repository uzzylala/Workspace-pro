"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from "recharts";

const COLORS = {
  Completed: "#10b981",
  "In Progress": "#6366f1",
  "Not Started": "#94a3b8",
};

export default function ProjectCompletionBarChart({ data }) {
  const chartData = data.map((item) => ({
    status: item.status,
    total: Number(item.total),
    fill: COLORS[item.status] || "#94a3b8",
  }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Project Completion
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Compare projects by their current completion status.
        </p>
      </div>

      {chartData.length === 0 ||
      chartData.every((item) => item.total === 0) ? (
        <p className="py-16 text-center text-sm text-slate-500">
          No project data available yet.
        </p>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 25, left: 15, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
              />

              <XAxis
                type="number"
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey="status"
                width={100}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [`${value} projects`, "Total"]}
                cursor={{ fill: "#f8fafc" }}
              />

              <Bar
                dataKey="total"
                radius={[0, 6, 6, 0]}
                barSize={28}
              >
                {chartData.map((item) => (
                  <Cell key={item.status} fill={item.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
