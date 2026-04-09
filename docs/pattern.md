# Vue Frontend Pattern

This project follows a simplified admin-panel structure inspired by `H:/Vue/Dia-Admin`, adapted for the current Vue 3 + TypeScript + shadcn-vue stack.

## Core Principles

- Keep routing modular instead of maintaining one large router file.
- Keep API access inside service files, not inside components.
- Keep authentication and session state in Pinia.
- Keep views grouped by feature area such as `auth` and `app`.
- Keep layout concerns separate from page concerns.
- Keep UI components reusable and colocated under `src/components`.

## Folder Pattern

```text
src/
  components/
    auth/
    ui/
  layouts/
  router/
    app/
    guest/
    index.ts
  services/
    session/
    user/
    http.ts
  stores/
    index.ts
    session.ts
  views/
    app/
    auth/
```

## Routing Pattern

Router files are split by access area.

- `src/router/guest/*` contains public routes such as login, register, forgot password, reset password, and verify email.
- `src/router/app/*` contains authenticated application routes such as dashboard and future admin screens.
- `src/router/index.ts` imports all route modules and applies global navigation guards.

Current guard rules:

- `meta.requiresAuth` blocks guests and redirects them to login.
- `meta.guestOnly` blocks authenticated users and redirects them to dashboard.

When adding a new page:

1. create the view under the correct `views` subfolder
2. add a route module entry under `router/app` or `router/guest`
3. keep route-level auth logic in route meta, not inside the page component

## Store Pattern

Pinia is the source of truth for session state.

- `src/stores/index.ts` exports the shared Pinia instance.
- `src/stores/session.ts` manages:
  - bearer token
  - authenticated user
  - derived auth/admin state
  - localStorage sync

Session store responsibilities:

- restore persisted auth state on startup
- expose `isAuthenticated` and `isAdmin`
- provide `setSession`, `setUser`, and `clearSession`

Components should read and update auth state through the store instead of reading localStorage directly.

## Service Pattern

All HTTP logic lives under `src/services`.

### `src/services/http.ts`

This is the low-level API layer.

Responsibilities:

- define `API_BASE_URL`
- normalize request bodies
- attach `Accept: application/json`
- attach `Authorization: Bearer ...` when `authenticated: true`
- clear the session on `401` for authenticated requests
- throw structured `ApiError` objects

### Domain Services

Domain services wrap endpoint-specific logic.

Current examples:

- `src/services/session/SessionService.ts`
- `src/services/user/UserService.ts`

Rules:

- service methods map to backend endpoints
- components call service methods, not `fetch` directly
- normalization of API payloads belongs in services when needed

## View Pattern

Views are grouped by area.

### `src/views/auth`

Contains unauthenticated flows:

- login
- register
- forgot password
- reset password
- verify email notice

These pages:

- own local form state and local validation
- call service methods for API interaction
- write session data through the session store when needed

### `src/views/app`

Contains authenticated screens.

Current example:

- dashboard

These pages:

- use the session store for current user/session access
- call domain services for protected API data
- rely on router guards for access control

## Layout Pattern

Reusable page shells go into `src/layouts`.

Current example:

- `src/layouts/AppLayout.vue`

Use layouts for:

- consistent page spacing
- headers
- shared action areas
- future sidebar/topbar shells

Do not duplicate the same page frame across multiple views.

## Component Pattern

### `src/components/ui`

Contains shadcn-vue generated primitives such as:

- button
- input
- label
- card
- alert

These are base UI building blocks.

### `src/components/auth`

Contains feature-level shared pieces for auth pages.

Current example:

- `AuthCardShell.vue`

Rule:

- shared markup for a feature area belongs in a feature component
- generic reusable elements belong in `components/ui` or another reusable component folder

## Auth Flow Pattern

Frontend auth flow is aligned with the Laravel API.

### Register

- submit through `SessionService.register`
- redirect to `/verify-email` after success
- do not create a frontend session on register

### Login

- submit through `SessionService.login`
- store token and user in the session store
- redirect to dashboard on success

### Logout

- call `SessionService.logout`
- clear store state regardless of API response
- redirect to login

### Profile Load

- call `UserService.me`
- update the session store user record

## State and Data Ownership

Use this decision rule:

- form-only temporary state: keep inside the view component
- authenticated user/session state: keep in Pinia
- backend communication: keep in services
- route access rules: keep in router meta and guards
- layout chrome: keep in layouts

## How To Add New Features

Example pattern for a new authenticated feature such as user management:

1. add service methods in `src/services/user/UserService.ts`
2. add route module entries in `src/router/app/...`
3. add views under `src/views/app/user/...` or another feature folder
4. add a store only if the feature needs shared state across multiple screens
5. compose pages using shadcn-vue UI primitives and shared layouts

## Current Conventions

- TypeScript first
- absolute imports via `@/`
- no direct `fetch` inside views
- no direct localStorage access inside views
- use shadcn-vue primitives for UI consistency
- use small route modules instead of a monolithic router file

## Suggested Next Pattern Extensions

As the app grows, keep the same shape:

- add more route modules under `router/app`
- add more domain services under `services/*`
- add feature stores only when shared state is real
- add more layouts for authenticated admin screens if needed
- group feature views under subfolders such as `views/app/user`