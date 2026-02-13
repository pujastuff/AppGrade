# Overview

TaskPoints (TaskReward) is a gamified team productivity application that tracks tasks, awards points, and uses a cricket-inspired scoring metaphor (runs and wickets). Users can submit task completions, report failures, and approvers/managers review submissions. The app features role-based access with four roles: admin, associate, approver, and manager, each with their own dashboard view.

The application follows a monorepo structure with a React frontend, Express backend, and PostgreSQL database using Drizzle ORM.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Directory Structure
- `client/` — React frontend (Vite-based SPA)
- `server/` — Express backend API
- `shared/` — Shared TypeScript types and Drizzle schema (used by both client and server)
- `migrations/` — Drizzle-generated database migrations

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router) with routes for `/` (login), `/dashboard`, and a 404 page
- **State Management**: React Context (`AppProvider` in `app-context.tsx`) manages current user, users list, goals, tasks, and submissions. TanStack React Query is available for server-state management but most data currently lives in context
- **UI Components**: shadcn/ui component library (new-york style) with Radix UI primitives and Tailwind CSS v4
- **Build Tool**: Vite with path aliases (`@/` → `client/src/`, `@shared/` → `shared/`, `@assets/` → `attached_assets/`)
- **Role-Based Views**: Dashboard renders different components based on user role — `AdminView`, `AssociateView`, `ApproverView`, `ManagerView`

## Backend Architecture
- **Framework**: Express.js running on Node with TypeScript (tsx for dev, esbuild for production)
- **API Pattern**: All API routes should be prefixed with `/api` and registered in `server/routes.ts`
- **Storage Layer**: `server/storage.ts` defines an `IStorage` interface with a `DatabaseStorage` implementation using Drizzle ORM. All CRUD operations go through this interface
- **Static Serving**: Production builds serve the Vite-built frontend from `dist/public`
- **Dev Mode**: Vite dev server runs as middleware with HMR support via `server/vite.ts`

## Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Driver**: Neon serverless PostgreSQL (`@neondatabase/serverless`)
- **Schema**: Defined in `shared/schema.ts` with four tables:
  - `users` — id, name, role, runs (points), wickets (penalties), avatar
  - `goals` — id, title, description
  - `tasks` — id, goalId (FK to goals), title, points, isCustom flag
  - `submissions` — id, taskId, taskTitle, goalId, associateId, reporterId, status (pending/approved/rejected), type (completion/failure_report), timestamp, pointsDelta, completionStatus, isCustomTask
- **Migrations**: Run `npm run db:push` to push schema changes (uses `drizzle-kit push`)
- **Connection**: Requires `DATABASE_URL` environment variable pointing to a PostgreSQL instance

## Authentication
- Currently uses a demo/mock login system — users select a role on the login page and the app sets the current user in React context
- No session-based or token-based auth is currently implemented, though `connect-pg-simple` and `express-session` are in dependencies for future use

## Build & Deploy
- `npm run dev` — Starts the dev server with Vite HMR
- `npm run build` — Builds client with Vite, bundles server with esbuild into `dist/`
- `npm run start` — Runs the production build from `dist/index.cjs`
- Server build bundles key dependencies (drizzle, neon, express, etc.) while externalizing others to reduce cold start times

# External Dependencies

- **Database**: PostgreSQL via Neon Serverless (`@neondatabase/serverless`). Requires `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **CSS**: Tailwind CSS v4 with `@tailwindcss/vite` plugin
- **Data Fetching**: TanStack React Query (configured but not heavily used yet — most state is in React context)
- **Fonts**: Google Fonts (Architects Daughter, DM Sans, Fira Code, Geist Mono) loaded via CDN
- **Replit Plugins**: `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner` (dev only)