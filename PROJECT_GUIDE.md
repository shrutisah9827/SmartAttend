# Attendify — Project Guide

## 1. Purpose and current state

Attendify is a web application prototype for a college or university attendance and academic-management portal. It brings together student, faculty, administrator, and institution-management experiences under one React application. The central product idea is QR-assisted class attendance, supported by academic records, teacher tools, and administrative workflows.

The repository is a working prototype, not yet a complete production campus-management system. Authentication and a limited set of records are backed by an Express API and MongoDB. Several portals are interactive demonstrations whose records are fixed examples or live only in the current browser. This guide distinguishes those areas so that screen content is not mistaken for institution data.

## 2. Product areas and user roles

### Student

The student portal is organized into these primary sections:

- **Home** — institutional notice timeline and attendance summary cards.
- **My Info** — personal, parents, medical, transport, subjects, timetable, attendance, fee, and registration-data views. Some views are display-oriented; some are placeholders.
- **Communication** — notice/resource/planner/message and campus-request cards. Gate-pass requests can be created and reviewed in the prototype.
- **Performance** — attendance and academic summary visualizations.
- **Teacher Assignment** — assignment list, answer text/file submission, and local submission history.
- **Feedback** — submit a teacher rating and written feedback; view stored feedback.
- **Grievance Form** — submit and track a complaint, including target, urgency, evidence, and requested resolution.
- **Change Password** — update the authenticated student password through the API.

The account registration flow collects student identity and academic/contact details, creates the account through the API, and then presents a profile-completion form for personal, parent, medical, and transport information.

### Faculty / teacher

The faculty dashboard provides a workspace with:

- **Overview** — teacher summary and charts based on the teacher workspace.
- **Assignments** — draft or publish class assignments, attach small files, edit/delete assignments, and grade recorded submissions.
- **Courses** — maintain assigned course/group details.
- **Markbook** — record student assessment marks, search/filter/sort them, import CSV, and export CSV.
- **Nuggets** — author learning resources and classify them by academic group and visibility.
- **Interventions** — calculate support-risk signals from recorded marks and attendance data, add notes/work, and mark follow-up resolved.
- **Attendance** — create class sessions, render/download QR codes, and end sessions.
- **My Classes** and **Week at a glance** — views derived from the teacher’s saved courses and attendance sessions.
- **Course Outline** — maintain course objectives, units, learning outcomes, references, teaching plans, and unit completion.
- **Academic Toolbox** — attendance/grade calculators, QR generation, workspace totals, and CSV export.
- **Faculty Profile** — view and update the faculty profile.

The teacher workspace is saved in browser storage and synchronized as a single workspace document through the API. It is not a set of independent server-side domain services.

### Administrator

The operational-admin dashboard exposes these sections:

1. Overview
2. Student Management
3. Faculty & Staff
4. Departments & Programs
5. Courses & Curriculum
6. Timetable & Scheduling
7. Attendance
8. Examinations & Results
9. Admissions & Enrollment
10. Fees & Finance
11. Library & Resources
12. Hostel & Transport
13. Communications
14. Reports & Analytics
15. User Management & Permissions
16. Academic Year & Sessions
17. Settings
18. Audit Logs

**Student Management** is connected to the API for listing, adding, and editing student records. The other sections currently render example figures and lists; they do not represent live connected modules.

Admin registration is an access request. A request remains pending until approved by a Super Admin. Only approved admin accounts can sign in.

### Super Admin / management

The management portal lists pending admin requests and allows a Super Admin to approve or reject them. The first Super Admin can be created through the one-time bootstrap flow, or provisioned at sign-in using configured `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` credentials.

The “role switcher” rendered in parts of the student portal is a local UI preview selector. It does not authenticate a user as another role or grant any server permissions.

## 3. Technology stack

| Layer | Technologies |
| --- | --- |
| Browser application | React 19, JavaScript ES modules, React DOM |
| Frontend build and development | Vite 8, `@vitejs/plugin-react` |
| Backend | Node.js, Express 5 |
| Data store | MongoDB Node.js driver; database name defaults to `attendify` |
| Authentication | JSON Web Tokens (`jsonwebtoken`), password hashing with `bcryptjs` |
| Browser visuals and utilities | CSS, Chart.js with `react-chartjs-2`, `qrcode` |
| HTTP support | `cors`, browser `fetch`, Vite `/api` development proxy |
| Configuration | `dotenv` reads local environment variables |
| Code quality | ESLint |

The project is JavaScript/JSX; it does not currently use TypeScript or a client-side routing library. CSS is organized largely alongside the relevant portal/components.

## 4. Architecture and repository map

```text
Attendify/
├── index.html                    Vite HTML entry point
├── package.json                  Scripts and runtime/development dependencies
├── vite.config.js                React plugin and local API proxy
├── server/
│   ├── index.js                  Express routes and auth middleware
│   └── database.js               MongoDB connection, indexes, and database selection
├── public/                       Static icons and favicon
└── src/
    ├── main.jsx                  React root and StrictMode
    ├── App.jsx                   Role selection/authenticated portal switching
    ├── App.css, index.css        Application-wide styling
    └── components/
        ├── Login.jsx             Role landing page, login/signup, profile setup
        ├── StudentDashboard.jsx  Student portal
        ├── students/             Student API, profile actions, student views
        ├── teachers/             Faculty portal, API, workspace, utilities
        ├── admin/                Admin portal, API, dashboard sections
        └── management/           Super Admin approval portal and API
```

`src/main.jsx` mounts the application. `App.jsx` keeps the active profile in React state and chooses the portal using conditional rendering; there is no URL-based route table. Each API helper is colocated with its role’s client components. Express routes and MongoDB persistence are kept in separate backend modules: `server/index.js` owns the API, while `server/database.js` owns the MongoDB connection and indexes.

## 5. Design and interaction model

- The initial screen presents role cards and product messaging, then opens a role-specific login/signup panel.
- Student navigation uses a header and horizontal section navigation. Teacher and admin areas use a persistent side navigation and a main content panel. Management uses a focused approval queue.
- Dashboards use summary cards, lists/tables, forms, status labels, modals, and responsive CSS layouts. Teacher and admin sections share their own local UI primitives/styles rather than a global component library.
- Student and teacher screens include charts and visual attendance/academic summaries. Some student and admin chart values are hard-coded prototype data; teacher charts use the saved teacher workspace.
- Form validation is mostly implemented in the relevant component and API route. API errors are surfaced in the portal-specific error or status area (some login/profile flows use browser alerts).

## 6. Main workflows and dataflow

### Browser-to-database request path

1. A portal component calls its role-specific API helper.
2. The helper sends a relative `/api/...` request using `fetch`. Authenticated requests attach `Authorization: Bearer <JWT>`.
3. During local development, Vite forwards `/api` requests to `http://localhost:3001`.
4. Express validates request fields and, for protected routes, validates JWT signature, role, and MongoDB ObjectId subject.
5. The route reads or writes a MongoDB collection and returns JSON.
6. The client updates React state and, for some features, browser storage.

If MongoDB is not configured or is not connected, the health endpoint can still respond, but storage-backed endpoints return a service-unavailable error.

### Student sign-up and sign-in

1. The student selects the Student Portal and submits credentials or the registration form.
2. Registration/login calls `/api/students/register` or `/api/students/login`.
3. The server stores a bcrypt password hash and returns the student profile plus a 12-hour JWT (without the hash).
4. The client stores the student token in `localStorage` and opens the student portal.
5. New students are prompted to complete additional profile details; this is sent using `PUT /api/students/me`.
6. Password changes also use that authenticated profile endpoint, supplying the current password for verification.

### Teacher sign-up, login, and workspace

1. A multi-step form collects teacher identity, contact, employment, academic, teaching, professional, and account-security information.
2. The API creates the teacher and returns a JWT; the teacher signs in through `/api/teachers/login`.
3. The browser loads the workspace from `/api/teachers/me/workspace` and caches workspace data in `localStorage` under an identity-derived key.
4. Workspace edits are written to local storage first and queued to `PUT /api/teachers/me/workspace`; a failed remote sync is indicated in the UI.
5. Teacher logout clears the session token from `sessionStorage`.

The teacher registration form accepts document selections, but the server receives document metadata rather than uploaded file contents. Teacher workspace attachments, by contrast, are stored in the workspace as browser-generated data URLs, subject to client-side size limits.

### Admin request and approval

1. An administrator submits an access request with name, official email, department, and password.
2. The API stores a pending admin record with a password hash.
3. A Super Admin authenticates and loads pending requests.
4. The Super Admin approves or rejects a request.
5. An approved administrator can sign in and use the connected admin student-management routes.

### Teacher QR attendance prototype

1. A teacher creates a session with academic group, subject, date/time, and classroom details.
2. The browser generates a QR code containing session metadata and unique identifiers, then saves the session in the teacher workspace.
3. The teacher can download the QR image or end the session.

The current QR flow does **not** implement student camera scanning, server-side QR/session validation, duplicate-scan prevention, student identity matching, or live attendance recording. The Student dashboard’s “Mark Your Attendance” area is currently a presentation panel, not a scanner. Do not rely on the current QR feature for attendance verification.

## 7. API reference

All routes are prefixed with `/api`. Request and response bodies use JSON unless otherwise stated. Protected routes expect a bearer JWT for the matching role.

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | Returns API readiness and whether MongoDB is connected. |
| `POST /api/teachers/register` | Public | Creates a teacher account from `{ profile, password }`. |
| `POST /api/teachers/login` | Public | Authenticates a teacher by email/password. |
| `GET /api/teachers/me` | Teacher | Reads the authenticated teacher profile. |
| `PUT /api/teachers/me` | Teacher | Updates teacher profile fields. |
| `GET /api/teachers/me/workspace` | Teacher | Reads the teacher’s whole workspace object. |
| `PUT /api/teachers/me/workspace` | Teacher | Replaces/saves the teacher’s workspace object. |
| `POST /api/students/register` | Public | Creates a student account and returns a token/profile. |
| `POST /api/students/login` | Public | Authenticates a student by email/password. |
| `GET /api/students/me` | Student | Reads the authenticated student profile. |
| `PUT /api/students/me` | Student | Updates profile fields; also supports password change with current-password verification. |
| `POST /api/admins/request` | Public | Submits or re-submits an admin access request. |
| `POST /api/admins/login` | Public | Signs in an approved admin. |
| `GET /api/admin/students` | Admin | Lists student records. |
| `POST /api/admin/students` | Admin | Creates a student administrative record. |
| `PUT /api/admin/students/:id` | Admin | Updates a student administrative record. |
| `GET /api/admins/requests` | Super Admin | Lists admin requests and statuses. |
| `PATCH /api/admins/:id/status` | Super Admin | Sets a request to `approved`, `rejected`, or `pending`. |
| `POST /api/managements/bootstrap` | Public, one-time | Creates the first Super Admin account. |
| `POST /api/managements/login` | Public | Authenticates the Super Admin. |
| `GET /api/managements/pending-admins` | Super Admin | Lists only pending admin requests. |
| `PATCH /api/managements/admins/:id/status` | Super Admin | Approves or rejects an admin request. |

Common API validation/error responses contain an `error` message. Relevant endpoints use HTTP statuses including `400` for invalid input, `401` for invalid credentials/session, `403` for an unapproved admin, `404` for missing records, `409` for duplicate/conflicting account data, and `503` when required configuration or database connectivity is unavailable.

## 8. Data model and persistence

### MongoDB collections

| Collection | Purpose and key contents |
| --- | --- |
| `teachers` | Faculty profiles, unique email and employee ID, password hash, and timestamps. |
| `students` | Student accounts and administrative records. Account records include email/profile/password hash; admin-created student records include student ID, enrollment number, roll number, academic placement, status, timestamps, and updater. |
| `adminAccounts` | Admin access requests/accounts, department, status, password hash, and timestamps. |
| `managementAccounts` | Super Admin account, role/status, password hash, and timestamps. |
| `teacherWorkspaces` | One workspace document per teacher, containing application-level collections and update timestamp. |

MongoDB indexes enforce unique teacher email and employee ID, student email and identifiers (student ID, enrollment number, roll number), admin email, management email, one Super Admin role, and one workspace per teacher.

The student self-registration flow and admin student-record flow both write to `students`, but they have different required fields and purposes. Creating an admin student record is not by itself a complete student login/account provisioning workflow.

### Teacher workspace shape

The client normalizes a teacher workspace to arrays for:

`assignments`, `courses`, `marks`, `nuggets`, `interventions`, `attendanceSessions`, `activities`, and `outlines`.

Records are created with client-side IDs and timestamps. A limited recent activity list is maintained locally within the same workspace. The API stores the workspace as an opaque JSON-like object and does not provide separate CRUD endpoints or extensive server-side validation for these record types.

### Browser storage

| Storage | Current use |
| --- | --- |
| `localStorage` | Student token; last student profile; student profile image; cached teacher workspace; student demo gate passes, feedback, grievances, assignments, and submissions. |
| `sessionStorage` | Teacher, admin, and Super Admin JWTs. |

Several local-only records are scoped by browser origin/profile rather than an institution account. Clearing browser storage can remove those records. The student assignment experience uses its own `attendify_assignments` and `attendify_assignment_submissions` keys and is not connected to the teacher’s workspace assignments/submission collection.

## 9. Implemented versus prototype-only areas

### Connected to the backend

- Student account registration, login, profile retrieval/update, and password change.
- Teacher account registration, login, profile retrieval/update, and teacher workspace load/save.
- Admin access requests and approval/rejection.
- Super Admin bootstrap/login and pending-request review.
- Admin listing/creation/editing of student records.
- MongoDB health reporting.

### Interactive but browser-local or sample-driven

- Student gate-pass requests/reviews, feedback, and grievances are stored in local storage.
- Student assignment content and submissions are stored in local storage and use seeded sample assignments when none exist.
- Student home notices, performance/attendance figures, and many communication status counts are predefined examples.
- Several student profile sub-sections display placeholders or demonstration data.
- Teacher QR sessions and teacher domain records live in the opaque teacher workspace. They can sync to MongoDB, but they are not connected to a student scanning/attendance-recording API.
- Most admin dashboard tabs display hard-coded sample metrics and lists. Only Student Management currently calls its backend routes.

### UI affordances without a complete workflow

- The “Forgot password?” control has no reset flow.
- Student QR scanning and attendance capture are not implemented.
- Admin, communications, finance, library, hostel, timetable, exams, and settings screens do not currently have corresponding server APIs/data workflows.
- No institution-wide student-teacher assignment, published resource delivery, messaging, notification, payment, or export service exists beyond the teacher’s local workspace CSV tools.

## 10. Local development

### Prerequisites

- A supported Node.js runtime and npm.
- A MongoDB instance accessible to the API.
- A browser with JavaScript and local/session storage enabled.

### Install and configure

```powershell
npm install
```

Create a local `.env` file in the project root (do not commit secrets):

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DATABASE=attendify
JWT_SECRET=replace-with-a-long-random-secret
API_PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

For deployment, configure these values as environment variables in the backend service rather than relying on a local MongoDB instance. Set `MONGODB_URI` to the separately provisioned MongoDB service and `MONGODB_DATABASE` to the database name for that deployment; do not put credentials in frontend variables or source control. Set `CLIENT_ORIGIN` to the exact Vercel site origin (for example, `https://your-project.vercel.app`); multiple origins can be comma-separated. You may set it to `*` temporarily during setup, but replace that with the exact production origin before launch. Keep the frontend and API on the same origin with an `/api` reverse proxy, or configure the frontend API origin and `CLIENT_ORIGIN` together if they are hosted separately. The frontend layout and API routes do not need to change to use a deployment database.

Optional environment-provisioned Super Admin credentials:

```dotenv
SUPER_ADMIN_EMAIL=admin@example.edu
SUPER_ADMIN_PASSWORD=replace-with-a-strong-password
```

The Super Admin can instead be created through the first-signup bootstrap form. The bootstrap endpoint is one-time per database.

### Commands

| Command | Result |
| --- | --- |
| `npm run dev` | Starts the Express API and Vite development server concurrently. |
| `npm run server` | Starts only the Express API. |
| `npm run build` | Creates the production frontend bundle in `dist/`. |
| `npm run preview` | Serves the built frontend locally for preview. |
| `npm run lint` | Runs ESLint over the project. |

The Vite development proxy currently targets `http://localhost:3001`. If `API_PORT` is changed, update the proxy in `vite.config.js` to match.

## 11. Configuration and operational notes

| Variable | Required/default | Description |
| --- | --- | --- |
| `MONGODB_URI` | Required for persisted API workflows | Backend-only MongoDB connection URI, including the managed database host and authentication. Without it, storage-backed API endpoints return `503`. |
| `MONGODB_DATABASE` | `attendify` | Database name selected by the backend, kept separate from the connection URI so deployments can target their own database. |
| `JWT_SECRET` | Required for authentication | Signs/verifies role-bearing JWTs. The server does not define a safe production default. |
| `API_PORT` | `3001` | Express listening port. |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated. Set this to the Vercel site origin in production; `*` is for temporary setup only. |
| `SUPER_ADMIN_EMAIL` | Optional | Email for the environment-provisioned Super Admin login path. |
| `SUPER_ADMIN_PASSWORD` | Optional | Password for the environment-provisioned Super Admin login path. |

JWTs currently expire after 12 hours. Student tokens are stored in local storage; teacher/admin/Super Admin tokens are stored in session storage. Production deployment should use HTTPS, carefully managed secrets and origins, production-grade monitoring/backups, and a reviewed authentication/session strategy.

## 12. Scope boundaries and next integration steps

The highest-value steps to turn the prototype into an operational attendance system are:

1. Add server-backed attendance session creation, QR token validation, student scanning, duplicate prevention, and attendance records.
2. Add institution-wide course, enrollment, roster, assignment, submission, and resource APIs so teacher and student portals share authoritative records.
3. Replace hard-coded student/admin summaries with data from those APIs and define ownership/permission rules for each role.
4. Move gate passes, feedback, grievances, communications, and other student workflows from browser storage into authenticated server endpoints.
5. Implement persistence and workflows for admin domains such as timetable, exams, fees, library, transport, reports, settings, and audit history.
6. Define deployment, migration, backup, monitoring, rate-limiting, and account recovery processes before production use.

These are scope observations, not claims that the current application already provides those services.
