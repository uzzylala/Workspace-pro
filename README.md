# WorkSpace Pro

WorkSpace Pro is a collaborative workspace application for managing projects, tasks, teams, invitations, and activity across multiple workspaces.

The application is built with **Next.js App Router**, **React**, **Tailwind CSS**, **PostgreSQL**, **Neon Auth**, **S3-compatible object storage**, **Recharts**, **Nodemailer**, and **Motion**.

It uses server-side session and workspace checks, workspace-scoped data access, role-based authorization, and optimistic UI updates with rollback where appropriate.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Authentication, Workspaces & RBAC](#authentication-workspaces--rbac)
- [Motion & Accessibility](#motion--accessibility)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Operational & Security Notes](#operational--security-notes)

---

## Key Features

- **Multi-workspace management**: Create and switch workspaces, select a workspace on entry, and keep workspace data scoped to the active membership.
- **Projects and tasks**: Create, edit, delete, search, and filter projects and tasks. Track task assignments, priorities, due dates, and statuses.
- **Kanban board**: Move tasks between Pending, In Progress, and Completed columns using drag-and-drop or status controls. Optimistic updates roll back when a server mutation fails.
- **Task collaboration**: Add, edit, and delete threaded comments; review task activity; and attach files using presigned S3 upload and download URLs.
- **Team and invitations**: Manage workspace members, member profiles and task statistics; send, retry, revoke, and accept workspace invitations.
- **Role-based access control**: Support owner, admin, and member roles, with server-side checks for protected operations.
- **Analytics and reporting**: View project completion, task status, completion trends, and team productivity charts.
- **Notifications and activity**: Review notifications, unread counts, and paginated workspace activity.
- **Global search**: Search projects, tasks, and team members through the `/api/search` endpoint.
- **Account and workspace settings**: Update workspace details, manage account settings, and manage member avatars and workspace logos.

---

## Tech Stack

Versions below reflect the project manifest. Ranges prefixed with `^` follow the ranges declared in `package.json`.

| Layer | Technology | Purpose |
| --- | --- | --- |
| Framework | Next.js `16.4.6` | App Router, Server Components, Server Actions, route handlers |
| UI | React and React DOM `19.3.0` | Component rendering and React actions/transitions |
| Styling | Tailwind CSS `4.3.3` | Utility-first styling |
| Tailwind integration | `@tailwindcss/turbopack` `4.3.3` | Turbopack CSS processing |
| Motion | `motion` `^15.0.2` | Layout, modal, and interaction animations |
| Database | PostgreSQL via `pg` `^8.23.1` | Relational application data |
| Authentication | `@neon/auth` `^0.8.2` | Authentication and session management |
| Object storage | AWS SDK S3 client and presigner `^3.1188.0` | Attachments, avatars, and workspace logos |
| Charts | `recharts` `^3.11.3` | Analytics visualizations |
| Email | `nodemailer` `^10.6.5` | Invitation email delivery |
| Icons | `lucide-react` `^1.87.0` | Interface icons |
| Testing dependency | `@playwright/test` `^1.66.0` | Browser testing dependency; test configuration is not currently present |

---

## Prerequisites

Before running the application, prepare:

- Node.js compatible with the installed Next.js version.
- npm.
- A PostgreSQL database (the application is configured to connect to Neon/PostgreSQL).
- A Neon Auth project and its server configuration values.
- An S3-compatible object storage bucket and access credentials.
- A Gmail account configured with an app password for invitation emails.

You will also need access to the database schema used by the application. See [Database Setup](#database-setup).

---

## Architecture Overview

1. **Application entry**: `src/app/page.js` redirects the root URL to `/dashboard`.
2. **Server-side data and authorization**: Server Components and Server Actions use helpers in `src/lib/` to retrieve data and validate the current user, workspace, and role.
3. **Dashboard shell**: `src/app/(dashboard)/layout.js` wraps dashboard routes in the dashboard shell and motion provider, and renders the parallel `@modal` route slot.
4. **Mutations and refreshes**: Server Actions perform protected mutations and use Next.js revalidation or client refresh patterns where needed.
5. **Optimistic interactions**: Components such as the Kanban board and notification bell update the interface immediately and restore prior state when a mutation fails.
6. **External services**: PostgreSQL stores application data, Neon Auth handles authentication, S3-compatible storage handles files, and Nodemailer sends invitation emails.

---

## Project Structure

The following is a high-level map of the current source tree. It is not an exhaustive list of every file.

```text
src/
├── app/
│   ├── layout.js                    # Root layout, fonts, global CSS, toast provider
│   ├── globals.css                  # Tailwind import, theme variables, animations
│   ├── page.js                      # Redirects to /dashboard
│   ├── not-found.js                 # Global 404 page
│   ├── api/
│   │   ├── auth/[...path]/          # Neon Auth route handler
│   │   ├── search/                  # Global search API
│   │   ├── projects/                # Project and task API routes
│   │   └── task-attachments/        # Attachment download route
│   ├── auth/
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   └── forgot-password/
│   ├── actions/                     # Shared account, invitation, and team actions
│   ├── invitations/[token]/         # Invitation acceptance
│   ├── select-workspace/            # Workspace selection
│   ├── welcome/                     # Initial workspace setup
│   ├── workspace-entry/             # Workspace entry routing
│   └── (dashboard)/
│       ├── layout.js                # Dashboard shell and @modal slot
│       ├── dashboard/
│       ├── projects/
│       │   └── [projectId]/
│       │       ├── board/           # Project Kanban board
│       │       ├── edit/
│       │       └── tasks/[taskId]/
│       ├── members/
│       ├── invitations/
│       ├── analytics/
│       ├── notifications/
│       ├── activity/
│       └── settings/
├── components/
│   ├── activity/
│   ├── auth/
│   ├── charts/
│   ├── dashboard/
│   ├── layout/
│   ├── members/
│   ├── notifications/
│   ├── projects/
│   ├── providers/
│   ├── search/
│   ├── settings/
│   ├── team/
│   └── ui/
└── lib/
    ├── auth/                        # Session, workspace, and RBAC helpers
    ├── activity/                    # Workspace activity creation and queries
    ├── comments/                    # Task comment queries
    ├── notifications/               # Notification queries and recipients
    ├── storage/                     # S3 client, presigning, and file validation
    ├── db.js                        # PostgreSQL pool and transaction helper
    ├── data.js                      # Project, task, and dashboard data helpers
    ├── email.js                     # Gmail/Nodemailer transport
    └── invitations.js               # Invitation token utilities
```

### Main application routes

Route groups such as `(dashboard)` do not appear in the browser URL.

| URL | Purpose |
| --- | --- |
| `/` | Redirects to the dashboard |
| `/auth/sign-in` | Sign in |
| `/auth/sign-up` | Create an account |
| `/auth/forgot-password` | Password recovery |
| `/welcome` | Initial workspace setup |
| `/select-workspace` | Choose a workspace |
| `/workspace-entry` | Resolve workspace entry |
| `/invitations/[token]` | View and accept an invitation |
| `/dashboard` | Workspace dashboard |
| `/projects` | Project list |
| `/projects/new` | Create a project |
| `/projects/[projectId]` | Project details and tasks |
| `/projects/[projectId]/edit` | Edit a project |
| `/projects/[projectId]/board` | Project Kanban board |
| `/projects/[projectId]/tasks/[taskId]` | Task details |
| `/members` | Workspace member directory |
| `/members/[userId]` | Member profile |
| `/invitations` | Workspace invitation management |
| `/analytics` | Workspace analytics |
| `/notifications` | Notification center |
| `/activity` | Workspace activity log |
| `/settings` | Account and workspace settings |

---

## Authentication, Workspaces & RBAC

Authentication is configured in `src/lib/auth/server.js` using `@neon/auth/next/server`. The current user is retrieved by `src/lib/auth/get-current-user.js`.

Important helpers in `src/lib/auth/` include:

- `get-current-user.js`: Retrieves the current authenticated user.
- `get-default-workspace.js` and `get-user-workspaces.js`: Resolve the user's available workspaces.
- `require-workspace.js`: Resolves and enforces access to a workspace for protected dashboard routes.
- `require-workspace-role.js`: Restricts privileged operations according to workspace role.
- `get-workspace-members.js`, `get-workspace-member-profile.js`, and `get-member-task-stats.js`: Retrieve member and profile information.

The application uses the following workspace roles:

- **Owner**: Workspace owner with the highest level of workspace control.
- **Admin**: Can perform permitted workspace administration tasks.
- **Member**: Standard workspace participant.

Authorization must be enforced on the server for protected data and mutations. Hiding a control in the interface is not a substitute for server-side authorization.

---

## Motion & Accessibility

- The dashboard motion provider uses Motion's `MotionConfig` with user-preference-aware reduced motion.
- Kanban layout transitions animate task movement between columns.
- Confirmation dialogs use presence-based enter and exit transitions.
- Custom CSS animations are disabled when `prefers-reduced-motion: reduce` is enabled.
- Interactive controls should retain keyboard focus indicators, accessible labels, and clear disabled/pending states.

---

## Environment Variables

Create a local `.env.local` file in the project root. The application reads the following variables from `process.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by `src/lib/db.js`. |
| `NEON_AUTH_BASE_URL` | Yes | Base URL for the Neon Auth server. |
| `NEON_AUTH_COOKIE_SECRET` | Yes | Secret used to protect Neon Auth cookies. Keep it private and use a strong secret. |
| `AWS_REGION` | Yes | Region configured for the S3-compatible storage service. |
| `AWS_ENDPOINT_URL_S3` | Yes for configured S3-compatible endpoint | S3 API endpoint URL. |
| `AWS_ACCESS_KEY_ID` | Yes | S3-compatible storage access key ID. |
| `AWS_SECRET_ACCESS_KEY` | Yes | S3-compatible storage secret access key. |
| `AWS_BUCKET_NAME` | Yes | Bucket used for application uploads. |
| `GMAIL_USER` | Yes for invitation email | Gmail account used as the sender. |
| `GMAIL_APP_PASSWORD` | Yes for invitation email | Gmail app password; do not use or commit your normal account password. |
| `APP_URL` | Yes for invitation email | Public base URL used to build invitation links, e.g. `http://localhost:3000` locally. |

Example structure (replace every placeholder with your own values):

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
NEON_AUTH_BASE_URL="https://YOUR_NEON_AUTH_ENDPOINT"
NEON_AUTH_COOKIE_SECRET="REPLACE_WITH_A_LONG_RANDOM_SECRET"

AWS_REGION="YOUR_STORAGE_REGION"
AWS_ENDPOINT_URL_S3="https://YOUR_S3_COMPATIBLE_ENDPOINT"
AWS_ACCESS_KEY_ID="YOUR_ACCESS_KEY"
AWS_SECRET_ACCESS_KEY="YOUR_SECRET_KEY"
AWS_BUCKET_NAME="YOUR_BUCKET_NAME"

GMAIL_USER="you@example.com"
GMAIL_APP_PASSWORD="YOUR_GMAIL_APP_PASSWORD"
APP_URL="http://localhost:3000"
```

The example is a template, not a working configuration. Obtain the correct endpoint, credentials, and database URL from the providers you configured. Do not commit `.env.local` or share secret values.

---

## Database Setup

The application connects to PostgreSQL through the `pg` package. The connection pool and transaction helper are defined in `src/lib/db.js`.

1. Create or select the PostgreSQL database used by the application.
2. Configure `DATABASE_URL` with the database connection string.
3. Ensure the database contains the tables, columns, constraints, and indexes expected by the application code.
4. Configure Neon Auth and ensure the authentication schema is available to the application.
5. Verify that the database user has the permissions required for the application's queries and transactions.

**Schema and migrations:** No SQL migration files, schema definition, or migration runner are currently included in the repository. The database schema must therefore be provisioned separately before the application can run correctly against a new database. Keep the schema definition and any future changes under version control so a new environment can be reproduced reliably.

Do not run guessed schema SQL against a production database. Use the schema already maintained for your environment and back up important data before applying changes.

---

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create `.env.local` in the project root and fill in the values listed in [Environment Variables](#environment-variables).

3. **Prepare the database**

   Follow [Database Setup](#database-setup) and confirm the required schema exists.

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Open the application**

   Visit [http://localhost:3000](http://localhost:3000). The root route redirects to `/dashboard`.

---

## Available Scripts

The following scripts are defined in `package.json`:

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server, bound to `0.0.0.0`. |
| `npm run build` | Creates a production build. |
| `npm run start` | Starts the production server. Run after a successful build. |
| `npm run lint` | Runs ESLint using the project configuration. |

---

## Testing

Playwright is listed as a development dependency, but this repository currently has no Playwright configuration or test files. There is therefore no configured browser-test command at this time.

When browser tests are added, include a Playwright configuration, test files, and package scripts (for example, a dedicated test command) and document any required test environment variables and test data setup here.

Until then, use the available checks:

```bash
npm run lint
npm run build
```

---

## Deployment

For a production deployment:

1. Provision PostgreSQL, Neon Auth, S3-compatible storage, and the email sender.
2. Configure all required environment variables in the deployment platform's secret/environment settings.
3. Set `APP_URL` to the public origin of the deployed application (for example, `https://your-domain.example`).
4. Ensure the database schema is provisioned before directing traffic to the application.
5. Install dependencies and run the production build:

   ```bash
   npm ci
   npm run build
   npm run start
   ```

6. Configure the hosting platform to route traffic to the Next.js server and use the platform's recommended health checks, logging, and restart policies.

Never place credentials in source code or commit production environment files. Verify that the deployed application can reach the database, Neon Auth endpoint, storage endpoint, and Gmail before enabling invitation and file-upload workflows.

---

## Troubleshooting

### The application returns HTTP 502

- Check the deployment or development server logs for the underlying startup/runtime error.
- Confirm that required environment variables are present and correctly named.
- Verify database connectivity and that the configured database schema exists.
- Rebuild after dependency or configuration changes.

### Sign-in or session handling fails

- Confirm `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET` are correct.
- Verify the Neon Auth project is active and reachable.
- Check browser and server logs for authentication errors.

### Database queries fail

- Confirm `DATABASE_URL` points to the intended PostgreSQL database.
- Check network access, credentials, and database permissions.
- Verify that the tables and columns referenced by the failing query exist.

### Invitation emails are not delivered

- Confirm `GMAIL_USER` and `GMAIL_APP_PASSWORD` are configured.
- Use a Gmail app password where required; a normal Gmail password will not work for this configuration.
- Confirm `APP_URL` is set to the correct application origin.
- Check server logs and the invitation's email status before retrying delivery.

### File uploads or downloads fail

- Verify `AWS_REGION`, `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_BUCKET_NAME`.
- Confirm the bucket exists and the credentials have the required permissions.
- Check the storage provider's endpoint and bucket access policies.

---

## Operational & Security Notes

- **Workspace isolation**: Always scope workspace data queries to the authorized workspace and enforce access checks on the server.
- **Role checks**: Privileged and destructive operations must validate the user's workspace role server-side.
- **Secrets**: Keep database credentials, Neon Auth secrets, storage keys, and Gmail app passwords out of source control. The repository's `.gitignore` excludes `.env*` files.
- **Invitation links**: Treat invitation tokens as sensitive. Do not log or expose them unnecessarily.
- **Database changes**: Back up important data before schema changes. Since migrations are not currently maintained in this repository, document and version future schema changes.
- **Destructive actions**: Project, task, member-removal, and account actions should retain explicit confirmation and server-side authorization.
- **Reduced motion**: Respect the user's operating-system motion preference for custom and component-based animations.
- **Mobile layout**: Global styles support wrapping long text, horizontal table scrolling, and 16px form-control text on small screens.
- **Theme styling**: The current root layout uses a light base theme. Some components still contain legacy dark-mode utility classes, so dark-mode behavior may not be consistent across the entire application.
