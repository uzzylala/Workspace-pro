"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function TeamProductivityChart({ data }) {
  const chartData = data.map((member) => ({
    name: member.name || "Unknown member",
    assigned: Number(member.assigned_tasks),
    completed: Number(member.completed_assigned_tasks),
    pending: Number(member.pending_tasks),
    inProgress: Number(member.in_progress_tasks),
  }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Team Productivity
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Compare assigned and completed tasks across team members.
        </p>
      </div>

      {chartData.length === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500">
          No team productivity data available yet.
        </p>
      ) : (
        <div
          className="w-full"
          style={{ height: Math.max(300, chartData.length * 90) }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 25, left: 15, bottom: 5 }}
              barGap={4}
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
                dataKey="name"
                width={110}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
              />

              <Tooltip
                cursor={{ fill: "#f8fafc" }}
              />

              <Legend />

              <Bar
                dataKey="completed"
                name="Completed"
                fill="#10b981"
                radius={[0, 4, 4, 0]}
              />

              <Bar
                dataKey="inProgress"
                name="In Progress"
                fill="#6366f1"
                radius={[0, 4, 4, 0]}
              />

              <Bar
                dataKey="pending"
                name="Pending"
                fill="#f59e0b"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
