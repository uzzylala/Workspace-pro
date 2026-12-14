# WorkSpace Pro

WorkSpace Pro is a collaborative multi-workspace project, task, and team management application built with **Next.js App Router**, **React 19**, **Tailwind CSS v4**, **PostgreSQL (`pg`)**, **Neon Auth (`@neon/auth`)**, **AWS S3-compatible object storage**, **Recharts**, **Nodemailer**, and **Motion (`motion/react`)**.

It is designed around direct-to-dashboard workflows, server-verified session/workspace guards, optimistic UI updates with rollback support, and accessible motion primitives.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Authentication, Workspaces & RBAC](#authentication-workspaces--rbac)
- [Motion & Interaction System](#motion--interaction-system)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Operational & Security Notes](#operational--security-notes)

---

## Key Features

- **Multi-Workspace Management**: Create workspaces, switch active workspaces via the topbar/sidebar switcher, select workspaces on entry (`/workspace-entry`, `/select-workspace`, `/welcome`), and scope data by workspace.
- **Projects & Tasks Lifecycle**:
  - Full project CRUD (create, edit, delete, search, and status filtering).
  - Task creation, editing, deletion, assignment, priority/due-date tracking, filtering, and search.
  - **Optimistic Kanban Board** (`Pending`, `In Progress`, `Completed`) supporting HTML5 drag-and-drop, status dropdowns, automatic rollback on failed Server Actions, and periodic visibility-aware refreshes.
  - **Task Collaboration**: Threaded comments (add, edit, delete), task activity timelines, and file attachments backed by presigned S3 upload/download flows.
- **Team & Invitations**: Manage workspace members, view member task statistics and profiles, send/accept invitations (`/invitations`, `/invitations/[token]`), and enforce role-based access (`owner`, `admin`, `member`).
- **Analytics & Reporting**: Interactive charts powered by **Recharts** covering project completion, task status breakdowns, completion trends, and team productivity.
- **Notifications & Activity Feed**:
  - Real-time-style topbar `NotificationBell` with unread counters, optimistic read marking, and rollback.
  - Paginated workspace activity logs (`ActivityList`) with "Load more" Server Actions and compact dashboard widgets.
- **Global Search**: Debounced, abortable search across projects, tasks, and team members via `/api/search`.
- **Account & Workspace Settings**: Update workspace names, change passwords, manage member avatars/workspace logos, and handle account/workspace danger-zone actions.

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Framework** | Next.js `16.4.6` (App Router) | Server Components, Server Actions, route groups, parallel/intercepting modals |
| **UI Library** | React `19.3.0` | `useActionState`, `useTransition`, concurrent rendering |
| **Styling** | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) | Utility styling, responsive tables/inputs, custom CSS keyframes |
| **Motion** | `motion` (`15.0.2`, `motion/react`) | `MotionConfig`, `LayoutGroup`, `layout` card moves, `AnimatePresence` modals |
| **Database** | PostgreSQL (`pg`) | Pooled relational queries and workspace/project/task/audit data |
| **Auth** | `@neon/auth` | Session management, sign-in/sign-up, password recovery |
| **Storage** | `@aws-sdk/client-s3` & `s3-request-presigner` | Attachments, avatars, workspace logos |
| **Charts** | `recharts` | Analytics visualizations |
| **Email** | `nodemailer` | Invitation and transactional email delivery |
| **Icons** | `lucide-react` | Consistent UI iconography |

---

## Architecture Overview

1. **Direct-to-Dashboard Entry**: `src/app/page.js` redirects root traffic to `/dashboard`, where server guards (`getCurrentUser`, `requireWorkspace`) validate session state and workspace membership.
2. **Server Components + Server Actions**: Pages fetch workspace-scoped data on the server (`src/lib/data.js`, `src/lib/auth/*`, `src/lib/activity/*`, `src/lib/notifications/*`), while mutations execute through Next.js Server Actions with `revalidatePath` / `router.refresh()` and toast feedback (`ToastProvider`).
3. **Parallel Modal Slot (`@modal`)**: `src/app/(dashboard)/layout.js` renders `{children}` inside `DashboardShell` alongside the `{modal}` slot so secondary dialogs can layer cleanly over dashboard views.
4. **Optimistic State & Resilience**: Components such as `KanbanBoard` and `NotificationBell` update local state immediately for low-latency feedback and restore previous snapshots if server mutations reject.

---

## Project Structure

```text
src/
├── app/
│   ├── layout.js                      # Root fonts, globals.css, ToastProvider
│   ├── globals.css                    # Tailwind v4 import, CSS variables, motion keyframes
│   ├── page.js                        # Root redirect to /dashboard
│   ├── proxy.js                       # Request/proxy routing logic
│   ├── api/                           # Route handlers (e.g., /api/search)
│   ├── auth/                          # sign-in, sign-up, forgot-password
│   ├── invitations/[token]/           # Invitation acceptance flow
│   ├── select-workspace/              # Workspace picker & actions
│   ├── welcome/                       # Onboarding / initial workspace setup
│   ├── workspace-entry/               # Entry routing for workspace resolution
│   └── (dashboard)/
│       ├── layout.js                  # DashboardMotionProvider, DashboardShell, @modal slot
│       ├── loading.js                 # Dashboard route loading boundary
│       ├── dashboard/                 # Overview stats, RecentProjects, compact ActivityList
│       ├── projects/                  # List, /new, /[projectId], /board, /edit, actions.js
│       ├── members/                   # Team directory & member profiles
│       ├── invitations/               # Workspace invite management
│       ├── analytics/                 # Recharts dashboards
│       ├── notifications/             # Full notification center & actions
│       ├── activity/                  # Paginated activity log & actions
│       └── settings/                  # Workspace & account settings
├── components/
│   ├── activity/                      # ActivityList
│   ├── auth/                          # Auth forms
│   ├── charts/                        # Recharts components
│   ├── dashboard/                     # Greeting, RecentProjects, DueReminders, TopbarUserMenu
│   ├── layout/                        # DashboardShell, Sidebar, Topbar, NavLinks, WorkspaceMenu
│   ├── members/                       # Member profile forms & queries
│   ├── notifications/                 # NotificationBell, NotificationList
│   ├── projects/                      # KanbanBoard, forms, comments, attachments, delete modals
│   ├── providers/                     # ToastProvider, DashboardMotionProvider
│   ├── search/                        # GlobalSearch
│   ├── settings/                      # Password, workspace name, danger zone forms
│   └── team/                          # RemoveMemberButton & team controls
└── lib/
    ├── db.js                          # PostgreSQL pool wrapper
    ├── email.js                       # Nodemailer transport helpers
    ├── invitations.js                 # Invitation utilities
    ├── data.js                        # Dashboard & project query helpers
    ├── activity/                      # Activity creation, queries, relative time formatting
    ├── auth/                          # Session, workspace, and RBAC helpers
    ├── notifications/                 # Notification queries & recipient resolution
    └── storage/                       # S3 client, upload/download presigners, validation
```

---

## Authentication, Workspaces & RBAC

Key server-side helpers in `src/lib/auth/`:

- `get-current-user.js`: Calls `connection()` before reading the session via `auth.getSession()` to avoid stale/cached auth reads.
- `get-default-workspace.js` & `get-user-workspaces.js`: Resolves the active/default workspace for the signed-in user.
- `require-workspace.js`: Enforces workspace access on protected dashboard pages.
- `require-workspace-role.js`: Gates privileged actions (such as invitations and destructive settings) by role (`owner`, `admin`, `member`).

---

## Motion & Interaction System

- **Reduced Motion**: `DashboardMotionProvider` (`src/components/providers/dashboard-motion-provider.js`) wraps `(dashboard)` routes in `<MotionConfig reducedMotion="user">`, and `src/app/globals.css` disables custom keyframe animations under `prefers-reduced-motion: reduce`.
- **Kanban Layout Transitions**: `KanbanBoard` uses `<LayoutGroup>` and `<motion.article layout="position" layoutId={...}>` so cards glide smoothly across columns during optimistic moves and rollbacks.
- **Modal Exit Transitions**: Confirmation dialogs (`DeleteProjectButton`, `DeleteTaskButton`, `RemoveMemberButton`) use `<AnimatePresence>` for backdrop and dialog enter/exit animations with `isPending`-aware backdrop dismissal.
- **Tactile Controls**: Forms and action buttons use subtle press feedback (`active:scale-[0.98]`, reset when disabled).

---

## Environment Variables

Configure your environment (e.g., `.env.local`) with the services your deployment uses:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by `src/lib/db.js` |
| Neon Auth vars | Credentials/config required by `@neon/auth` (`src/lib/auth/server.js` & `client.js`) |
| S3 / Storage vars | Endpoint, region, bucket, and access keys used by `src/lib/storage/s3.js` |
| SMTP / Mail vars | Host, port, credentials, and sender address used by `src/lib/email.js` |

---

## Getting Started

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Configure environment variables**:

   Create `.env.local` with your PostgreSQL, Neon Auth, S3 storage, and email settings.

3. **Run the development server**:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` (which redirects to `/dashboard`).

---

## Available Scripts

- `npm run dev` — Starts Next.js in development mode on `0.0.0.0:3000`.
- `npm run build` — Creates the production Next.js build.
- `npm run start` — Runs the production server.
- `npm run lint` — Runs ESLint (`eslint-config-next`).

---

## Operational & Security Notes

- **Mobile Ergonomics**: `src/app/globals.css` prevents horizontal table overflow on small screens and keeps form controls at `16px` on mobile viewports to avoid iOS input zoom.
- **Theme State**: `src/app/layout.js` currently renders a clean light-first base (`bg-slate-50 text-slate-900`) after removing the `ThemeProvider` and toggle; several leaf components still retain legacy `dark:` utility classes that can be cleaned up during a future styling pass.
- **Destructive Actions**: Project, task, member-removal, and account actions require explicit confirmation dialogs and server-side authorization checks.
