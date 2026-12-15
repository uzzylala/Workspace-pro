import { connection } from "next/server";
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Users,
  AlertTriangle,
} from "lucide-react";

import {
  getTaskStatusBreakdown,
  getProjectCompletionStats,
  getDashboardStats,
  getProjectPerformance,
  getTeamProductivity,
  getTaskCompletionTrends,
  getCollaborationStats,
  getMemberEngagement,
  getOverdueTasks,
  getOverdueTasksList,
} from "@/lib/data";

import TaskStatusChart from "@/components/charts/task-status-chart";
import TaskCompletionTrendChart from "@/components/charts/task-completion-trend-chart";

export default async function AnalyticsPage() {
  await connection();

  const projectStats = await getProjectCompletionStats();
  const overview = await getDashboardStats();
  const taskStatuses = await getTaskStatusBreakdown();
  const projectPerformance = await getProjectPerformance();
  const teamProductivity = await getTeamProductivity();
  const taskCompletionTrends = await getTaskCompletionTrends();
  const collaborationStats = await getCollaborationStats();
  const memberEngagement = await getMemberEngagement();
  const overdueTasks = await getOverdueTasks();
  const overdueTasksList = await getOverdueTasksList();

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8">
      <header className="motion-fade-up flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-indigo-600">Workspace insights</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Analytics</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Understand your workspace performance and team activity.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-400">Live workspace data</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="motion-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-indigo-200" style={{ animationDelay: "40ms" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">Total Projects</p>
            <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><FolderKanban size={17} aria-hidden="true" /></span>
          </div>
          <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{overview.total_projects}</p>
          <p className="mt-1 text-xs text-slate-400">Across this workspace</p>
        </div>

        <div className="motion-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-indigo-200" style={{ animationDelay: "80ms" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">Total Tasks</p>
            <span className="rounded-lg bg-slate-100 p-2 text-slate-600"><ListTodo size={17} aria-hidden="true" /></span>
          </div>
          <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{overview.total_tasks}</p>
          <p className="mt-1 text-xs text-slate-400">Tracked across projects</p>
        </div>

        <div className="motion-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-emerald-200" style={{ animationDelay: "120ms" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">Completed Tasks</p>
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><CheckCircle2 size={17} aria-hidden="true" /></span>
          </div>
          <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{taskStatuses.find((item) => item.status === "Completed")?.total || 0}</p>
          <p className="mt-1 text-xs text-slate-400">Marked as complete</p>
        </div>

        <div className="motion-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-slate-300" style={{ animationDelay: "160ms" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">Workspace Members</p>
            <span className="rounded-lg bg-slate-100 p-2 text-slate-600"><Users size={17} aria-hidden="true" /></span>
          </div>
          <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{overview.total_members}</p>
          <p className="mt-1 text-xs text-slate-400">People in your workspace</p>
        </div>

        <div className="motion-fade-up rounded-2xl border border-red-200 bg-red-50/40 p-5 shadow-sm transition-colors duration-200 hover:border-red-300" style={{ animationDelay: "200ms" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-red-700">Overdue Tasks</p>
            <span className="rounded-lg bg-red-100 p-2 text-red-600"><AlertTriangle size={17} aria-hidden="true" /></span>
          </div>
          <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight text-red-700">{overdueTasks}</p>
          <p className="mt-1 text-xs text-red-600/70">Past their due date</p>
        </div>
      </section>
      {/* task status breakdown */}
      {/* <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Task Status Breakdown
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Distribution of tasks across your workspace.
          </p>
        </div>

        <div className="mb-6">
          <p className="text-3xl font-bold text-slate-900">{totalTasks}</p>

          <p className="text-sm text-slate-500">Total tasks</p>
        </div>

        <div className="space-y-5">
          {taskStatuses.map((item) => {
            const percentage =
              totalTasks === 0
                ? 0
                : Math.round((item.total / totalTasks) * 100);

            return (
              <div key={item.status}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    {item.status}
                  </span>

                  <span className="text-sm text-slate-500">
                    {item.total} ({percentage}%)
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${statusStyles[item.status] || "bg-slate-500"}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section> */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="motion-fade-up min-w-0">
          <TaskStatusChart data={taskStatuses} />
        </section>
      {/* Project Completion */}
      <section className="motion-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Project Completion
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Distribution of projects by their completion status.
          </p>
        </div>

        <div className="space-y-5">
          {projectStats.map((item) => {
            const totalProjects = projectStats.reduce(
              (total, project) => total + project.total,
              0,
            );

            const percentage =
              totalProjects === 0
                ? 0
                : Math.round((item.total / totalProjects) * 100);

            const projectStyles = {
              "Not Started": "bg-slate-400",
              "In Progress": "bg-blue-500",
              Completed: "bg-emerald-500",
            };

            return (
              <div key={item.status}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    {item.status}
                  </span>

                  <span className="text-sm text-slate-500">
                    {item.total} ({percentage}%)
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`analytics-progress h-full rounded-full ${projectStyles[item.status] || "bg-slate-500"}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </div>
      {/* <section>
       <ProjectCompletionBarChart data={projectStats} />
      </section> */}
      {/* project performance */}
      <section className="motion-fade-up overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Project Performance
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track task progress and completion across your projects.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Project</th>
                <th className="px-6 py-4 font-medium">Total Tasks</th>
                <th className="px-6 py-4 font-medium">Completed</th>
                <th className="px-6 py-4 font-medium">In Progress</th>
                <th className="px-6 py-4 font-medium">Pending</th>
                <th className="px-6 py-4 font-medium">Completion</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {projectPerformance.map((project) => {
                const percentage =
                  project.total_tasks === 0
                    ? 0
                    : Math.round(
                        (project.completed_tasks / project.total_tasks) * 100,
                      );

                return (
                  <tr key={project.id} className="transition-colors duration-150 hover:bg-slate-50">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                      {project.name}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {project.total_tasks}
                    </td>

                    <td className="px-6 py-4 text-emerald-600">
                      {project.completed_tasks}
                    </td>

                    <td className="px-6 py-4 text-blue-600">
                      {project.in_progress_tasks}
                    </td>

                    <td className="px-6 py-4 text-amber-600">
                      {project.pending_tasks}
                    </td>

                    <td className="min-w-48 px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="analytics-progress h-full rounded-full bg-emerald-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <span className="w-10 text-right text-xs font-medium text-slate-600">
                          {percentage}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {projectPerformance.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No projects available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="motion-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Overdue Tasks
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Tasks that have passed their due dates and are not yet completed.
          </p>
        </div>

        {overdueTasksList.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No overdue tasks. Great work!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-4 py-3 font-medium">Task</th>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Assigned To</th>
                  <th className="px-4 py-3 font-medium">Due Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {overdueTasksList.map((task) => (
                  <tr key={task.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {task.title}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {task.project_name}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {task.assigned_members.length > 0
                        ? task.assigned_members
                            .map((member) => member.name)
                            .join(", ")
                        : "Unassigned"}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-red-600">
                      {new Date(task.due_date).toLocaleDateString("en-GB")}
                    </td>

                    <td className="px-4 py-3">
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                        {task.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Team Productivity */}
      <section className="motion-fade-up overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Team Productivity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Compare assigned workloads and task completion across workspace
            members.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Team Member</th>
                <th className="px-6 py-4 font-medium">Assigned</th>
                <th className="px-6 py-4 font-medium">Completed</th>
                <th className="px-6 py-4 font-medium">In Progress</th>
                <th className="px-6 py-4 font-medium">Pending</th>
                <th className="px-6 py-4 font-medium">Completed By</th>
                <th className="px-6 py-4 font-medium">Completion Rate</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {teamProductivity.map((member) => {
                const completionRate =
                  member.assigned_tasks === 0
                    ? 0
                    : Math.round(
                        (member.completed_assigned_tasks /
                          member.assigned_tasks) *
                          100,
                      );

                return (
                  <tr key={member.user_id} className="transition-colors duration-150 hover:bg-slate-50">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                      {member.name || "Unnamed member"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {member.assigned_tasks}
                    </td>

                    <td className="px-6 py-4 text-emerald-600">
                      {member.completed_assigned_tasks}
                    </td>

                    <td className="px-6 py-4 text-blue-600">
                      {member.in_progress_tasks}
                    </td>

                    <td className="px-6 py-4 text-amber-600">
                      {member.pending_tasks}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {member.tasks_completed_by_member}
                    </td>

                    <td className="min-w-48 px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="analytics-progress h-full rounded-full bg-emerald-500"
                            style={{ width: `${completionRate}%` }}
                          />
                        </div>

                        <span className="w-10 text-right text-xs font-medium text-slate-600">
                          {completionRate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {teamProductivity.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No team members available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {/* <div className="mb-6">
       <TeamProductivityChart data={teamProductivity} />
      </div> */}
      {/* Task Completion Trends */}
      {/* <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Task Completion Trends
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Daily number of tasks marked as completed.
          </p>
        </div>

        {taskCompletionTrends.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No task completion activity recorded yet.
          </p>
        ) : (
          <div className="space-y-4">
            {taskCompletionTrends.map((item) => {
              const maxCompleted = Math.max(
                ...taskCompletionTrends.map((trend) => trend.completed_tasks),
              );

              const percentage =
                maxCompleted === 0
                  ? 0
                  : (item.completed_tasks / maxCompleted) * 100;

              return (
                <div key={String(item.completion_date)}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">
                      {new Date(item.completion_date).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "UTC",
                        },
                      )}
                    </span>

                    <span className="text-sm font-medium text-slate-600">
                      {item.completed_tasks} tasks
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="analytics-progress h-full rounded-full bg-emerald-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section> */}
      <section className="motion-fade-up">
        <TaskCompletionTrendChart data={taskCompletionTrends} />
      </section>
      <section className="motion-fade-up">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Collaboration & Engagement
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Understand how members contribute to workspace activities.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-slate-300">
            <p className="text-sm font-medium text-slate-500">
              Comments Created
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {collaborationStats.comments_created}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-slate-300">
            <p className="text-sm font-medium text-slate-500">
              Attachments Uploaded
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {collaborationStats.attachments_uploaded}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-slate-300">
            <p className="text-sm font-medium text-slate-500">
              Attachments Deleted
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {collaborationStats.attachments_deleted}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-slate-300">
            <p className="text-sm font-medium text-slate-500">Tasks Created</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {collaborationStats.tasks_created}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-slate-300">
            <p className="text-sm font-medium text-slate-500">Tasks Updated</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {collaborationStats.tasks_updated}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-slate-300">
            <p className="text-sm font-medium text-slate-500">
              Active Contributors
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {collaborationStats.active_contributors}
            </p>
          </div>
        </div>
      </section>
      <section className="motion-fade-up overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Member Engagement
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Compare how workspace members contribute to discussions and project
            work.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Team Member</th>
                <th className="px-6 py-4 font-medium">Comments</th>
                <th className="px-6 py-4 font-medium">Tasks Created</th>
                <th className="px-6 py-4 font-medium">Tasks Updated</th>
                <th className="px-6 py-4 font-medium">Files Attached</th>
                <th className="px-6 py-4 font-medium">Last Activity</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {memberEngagement.map((member) => (
                <tr key={member.user_id} className="transition-colors duration-150 hover:bg-slate-50">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                    {member.name || "Unnamed member"}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {member.comments_posted}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {member.tasks_created}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {member.tasks_updated}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {member.files_attached}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                    {member.last_activity
                      ? new Date(member.last_activity).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )
                      : "No activity"}
                  </td>
                </tr>
              ))}

              {memberEngagement.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No member engagement data available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
