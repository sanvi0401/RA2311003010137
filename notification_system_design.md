# Stage 1

## Problem Summary

The goal is to build a protected campus notification dashboard with a backend service layer and a React frontend. The backend fetches notifications from the remote evaluation API, does not persist them, normalizes notification type casing, and exposes endpoints for all notifications and a priority inbox. The frontend displays all notifications, highlights priority notifications, supports query parameters, and keeps read/unread changes local to the browser.

## Architecture

The repository is split into three runnable parts:

- `Logging_middleware`: reusable logging package used by both backend and frontend.
- `notification_app_be`: Express backend that authenticates, fetches notifications, sorts priority notifications, and exposes local API routes.
- `notification_app_fe`: React/Vite frontend that renders the dashboard on `http://localhost:3000`.

The backend is the only layer that calls the protected notifications endpoint. The frontend calls the backend at `http://localhost:5000` by default.

## Priority Algorithm

Priority notifications are selected from notifications that are unread or marked important. They are sorted by:

1. `Placement`
2. `Event`
3. `Result`

Within each type, notifications are sorted by timestamp in descending order, so the newest notification of the same type appears first. The backend accepts priority limits of `10`, `15`, or `20`; invalid values fall back to `10`.

## Why Placement > Event > Result

Placement notifications are treated as highest priority because they are most likely to be time-sensitive and action-oriented. Events come next because they can involve registration windows or attendance decisions. Results are important but usually informative after an evaluation event has already happened.

## Recency Tie-Break

If two notifications have the same priority type, the backend compares their normalized timestamp values. Newer timestamps are returned before older timestamps.

## Time Complexity

Let `n` be the number of fetched notifications.

- Normalization: `O(n)`
- Filtering unread/important notifications: `O(n)`
- Sorting priority candidates: `O(k log k)`, where `k <= n`
- Slicing top N: `O(N)`

Overall complexity is `O(n + k log k)`, dominated by sorting.

## Logging Strategy

The shared `Log(stack, level, package, message)` middleware validates all inputs before sending logs to:

`POST http://20.207.122.201/evaluation-service/logs`

The backend logs auth, protected API calls, sorting, route handling, successful results, and errors. The frontend logs page load, API calls, filter changes, pagination changes, local read-state changes, and errors. Logging failures are handled without breaking the user-facing flow.

## Backend Endpoints

- `GET /health`
- `GET /notifications`
- `GET /notifications?limit=20&page=1&notification_type=Placement`
- `GET /notifications/priority?limit=10`

`notification_type` supports `Placement`, `Event`, and `Result`.

## Frontend Architecture

The frontend uses React with Material UI and native CSS.

- `DashboardPage`: data loading, query param state, local read state.
- `NotificationList`: all-notifications section.
- `PriorityNotificationList`: priority inbox section.
- `NotificationCard`: reusable visual notification unit.
- `FilterControls`: type filter, page controls, and limit selector.
- `notificationsApi`: backend API client.
- `logger`: frontend logging wrapper around shared middleware.

Read/unread state is stored in `localStorage` as local UI state only.

## Error Handling

The backend wraps route handlers with an Express error middleware and returns a safe JSON error response. The frontend shows Material UI alerts for failed loads and empty states. Auth and notification API errors are logged through the middleware.

## Setup Instructions

Install dependencies from the repository root:

```bash
npm install
```

Create backend environment values:

```bash
cd notification_app_be
copy .env.example .env
```

Fill the local `.env` file with private credentials, then run:

```bash
npm run register
npm run auth
```

Start the backend from the repository root:

```bash
npm run start:backend
```

Create frontend environment values:

```bash
cd notification_app_fe
copy .env.example .env
```

Start the frontend from the repository root:

```bash
npm run start:frontend
```

The frontend runs only on:

`http://localhost:3000`

## Screenshots Section Placeholder

Add screenshots for:

- Backend API client output for `GET /notifications`.
- Backend API client output for `GET /notifications/priority?limit=10`.
- Frontend desktop dashboard.
- Frontend mobile dashboard.
- Type filter interaction.
- Mark-as-read interaction.

## Assumptions

- The remote notification payload may use different field names, so the backend normalizes common variants.
- If no read flag is present, the backend treats the notification as unread.
- Notification data is never stored in a database.
- Local read/unread state is browser-only and does not mutate the remote source.
- `.env` files contain secrets and must stay untracked.

