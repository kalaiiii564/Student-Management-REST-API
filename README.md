# ScholarPulse — Full-Stack Student Management REST API

A complete, production-structured **Full-Stack Student Management System** powered by **Node.js**, **Express.js**, **MySQL**, and a responsive single-page academic admin portal (`public/`), complete with an importable **Postman Collection** and automated integration tests.

---

## Key Features

- **RESTful Backend API (Express.js + MySQL2)**:
  - `GET /api/health` — Live server & MySQL database connectivity verification with query latency.
  - `POST /api/students` — Student registration with field-level validation, auto-generated student code (`STU-YYYY-XXXX`), and duplicate email/code protection (`409 Conflict`).
  - `GET /api/students` — Paginated directory with server-side search, department/status/semester filtering, and sorting.
  - `GET /api/students/stats` — Aggregated student counts, average GPA, and department breakdown.
  - `GET /api/students/:id` — Single student profile lookup.
  - `PUT /api/students/:id` & `PATCH /api/students/:id` — Full and partial student updates.
  - `DELETE /api/students/:id` — Permanent student record deletion.
- **Full-Stack Web Portal (`public/`)**:
  - Live MySQL connectivity badge in the header.
  - KPI dashboard cards & interactive department enrollment bars.
  - Real-time debounced search, status quick-filters, sorting, and pagination.
  - Register, Edit, View Profile, and Delete Confirmation modals with backend validation feedback.
  - Built-in **API & Postman Explorer** drawer with one-click live GET testing and Postman collection download.
- **Database Auto-Bootstrap & Seed**:
  - Idempotent SQL schema (`database/schema.sql`) and seed records (`database/seed.sql`).
  - Automatic database/table initialization on startup or via `npm run db:init`.

---

## Project Structure

```text
├── database/
│   ├── schema.sql                # MySQL database & students table DDL
│   └── seed.sql                  # Initial 10 sample student records
├── postman/
│   ├── Student_Management_REST_API.postman_collection.json
│   └── Local_Environment.postman_environment.json
├── public/
│   ├── css/styles.css            # Modern responsive dashboard styling
│   ├── js/app.js                 # Full-stack client logic & API integration
│   └── index.html                # Academic management portal UI
├── src/
│   ├── config/
│   │   ├── db.js                 # MySQL pool, auto-schema setup & health check
│   │   └── env.js                # Environment variable loader
│   ├── controllers/
│   │   └── studentController.js  # REST request handlers
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized JSON, MySQL & 404 error handlers
│   ├── models/
│   │   └── studentModel.js       # Parameterized MySQL queries
│   ├── routes/
│   │   ├── healthRoutes.js       # /api/health
│   │   └── studentRoutes.js      # /api/students
│   ├── scripts/
│   │   └── initDb.js             # CLI database initializer
│   ├── validators/
│   │   └── studentValidator.js   # Request body validation & normalization
│   ├── app.js                    # Express app factory
│   └── server.js                 # HTTP server entrypoint
├── tests/
│   └── api.test.js               # End-to-end integration test suite
├── .env.example
└── package.json
```

---

## Quick Start

### 1. Ensure MySQL is Running
Start MySQL (e.g., **MySQL** module in **XAMPP Control Panel** or your local MySQL Server on port `3306`).

### 2. Configure Environment
Copy `.env.example` to `.env` and adjust credentials if needed (defaults match XAMPP `root` with empty password):
```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=student_management_db
```

### 3. Install Dependencies & Initialize Database
```bash
npm install
npm run db:init
```
*(You can also import `database/schema.sql` and `database/seed.sql` manually in phpMyAdmin or MySQL Workbench.)*

### 4. Start the Full-Stack Server
```bash
npm start
```
Open **`http://localhost:5000`** in your browser to use the full-stack portal, or test **`http://localhost:5000/api/health`** to verify MySQL connectivity.

---

## Testing with Postman & Automated Suite

1. Open **Postman** and import:
   - `postman/Student_Management_REST_API.postman_collection.json`
   - `postman/Local_Environment.postman_environment.json` (optional)
2. Run requests **1 through 9** in order (or use Postman **Collection Runner**) to verify:
   - Live MySQL connectivity (`GET /api/health`)
   - Student registration (`POST /api/students`)
   - Retrieval & filters (`GET /api/students`, `GET /api/students/:id`)
   - Full & partial updates (`PUT` & `PATCH /api/students/:id`)
   - Deletion (`DELETE /api/students/:id`)
   - Validation error handling (`400 Bad Request`)

To run the automated Node.js integration tests against your live MySQL database:
```bash
npm test
```
