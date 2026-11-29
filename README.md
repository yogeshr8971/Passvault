# 🔐 PassVault — Secure Password & Platform Management System

A production-quality, full-stack password management application built with:

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js 24 + Express.js
- **Database**: PostgreSQL 18
- **Auth**: JWT (access + refresh tokens)
- **Encryption**: AES-256-GCM for stored credentials
- **Hashing**: Argon2 for user passwords

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Prerequisites](#3-prerequisites)
4. [PostgreSQL Setup](#4-postgresql-setup)
5. [Environment Variables](#5-environment-variables)
6. [Running the Application](#6-running-the-application)
7. [Database Migrations](#7-database-migrations)
8. [Default Admin Account](#8-default-admin-account)
9. [Backup & Restore](#9-backup--restore)
10. [Security Considerations](#10-security-considerations)
11. [Project Structure](#11-project-structure)
12. [API Documentation](#12-api-documentation)
13. [Testing](#13-testing)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. Project Overview

PassVault allows users to securely manage credentials for multiple platforms (GitHub, Gmail, LinkedIn, banking, etc.). Each credential record can include custom fields to accommodate any platform's unique requirements.

Key security features:
- Platform passwords encrypted with AES-256-GCM (not hashed — must be reversible)
- User login passwords hashed with Argon2 (one-way, never stored plain)
- JWT-based authentication with rotating refresh tokens
- Backend authorization on every endpoint — the server never trusts client-supplied user IDs
- Soft deletion prevents accidental data loss
- Full audit logging for sensitive operations
- Rate limiting and brute-force protection

---

## 2. Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, react-router-dom v6 |
| HTTP Client | Axios with interceptors |
| Backend | Node.js 24, Express.js 4 |
| Database | PostgreSQL 18 |
| ORM/Query | node-postgres (`pg`) with parameterized queries |
| Auth | jsonwebtoken, Argon2 |
| Encryption | Node.js built-in `crypto` (AES-256-GCM) |
| Validation | Zod |
| Security | Helmet, CORS, express-rate-limit |

---

## 3. Prerequisites

- **Node.js** ≥ 18 (v24 recommended)
- **npm** ≥ 9
- **PostgreSQL** 18 installed and running

### Verify installations:
```bash
node --version
npm --version
psql --version
```

---

## 4. PostgreSQL Setup

### Windows (PostgreSQL 18 installed at `C:\Program Files\PostgreSQL\18\`)

Add PostgreSQL to PATH (add to System Environment Variables):
```
C:\Program Files\PostgreSQL\18\bin
```

Or run commands with full path:
```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres
```

### Create the database:
```sql
-- Connect as superuser
psql -U postgres

-- Create database
CREATE DATABASE password_manager;

-- Verify
\l

-- Exit
\q
```

### Create a dedicated database user (recommended):
```sql
psql -U postgres

CREATE USER pm_user WITH PASSWORD 'your_strong_password_here';
GRANT ALL PRIVILEGES ON DATABASE password_manager TO pm_user;

-- PostgreSQL 15+ also needs schema privileges:
\c password_manager
GRANT ALL ON SCHEMA public TO pm_user;

\q
```

---

## 5. Environment Variables

### Backend (`backend/.env`)

Copy the example and fill in your values:
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development

DATABASE_URL=postgresql://postgres:your_password@localhost:5432/password_manager

JWT_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
JWT_EXPIRES_IN=15m

REFRESH_TOKEN_SECRET=<generate a different 64-byte hex string>
REFRESH_TOKEN_EXPIRES_IN=7d

ENCRYPTION_KEY=<generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">

FRONTEND_URL=http://localhost:5173

MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION_MINUTES=15
```

> **⚠️ SECURITY**: The `ENCRYPTION_KEY` must be exactly 64 hex characters (= 32 bytes). Never commit `.env` to Git.

### Frontend (`frontend/.env`)

```bash
cp frontend/.env.example frontend/.env
```

The default `frontend/.env` only needs:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. Running the Application

### Install dependencies:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Start the backend:
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

### Start the frontend:
```bash
cd frontend
npm run dev
# App opens on http://localhost:5173
```

Both must be running simultaneously. Open **http://localhost:5173** in your browser.

---

## 7. Database Migrations

Migrations track database schema changes in version-controlled SQL files. Always run migrations after cloning or pulling updates.

### Run all pending migrations:
```bash
cd backend
npm run migrate
```

This will:
1. Create a `migrations_log` table (if it doesn't exist)
2. Run each new migration file in order (001, 002, 003, ...)
3. Skip already-applied migrations

### Migration files:
```
backend/migrations/
  001_create_users.sql
  002_create_refresh_tokens.sql
  003_create_platforms.sql
  004_create_custom_fields.sql
  005_create_audit_logs.sql
  006_create_password_reset_tokens.sql
  007_create_app_settings.sql
```

---

## 8. Default Admin Account

After running migrations, create the default admin:
```bash
cd backend
npm run seed
```

Default credentials:
```
Email:    admin@example.com
Password: Admin@123456
```

> **⚠️ IMPORTANT**: Change the admin password immediately after first login!

---

## 9. Backup & Restore

### Why backups matter

PostgreSQL data persists across server/Node.js/React restarts automatically — it's stored on disk. However, you need regular backups to protect against:
- Hardware failure
- Accidental data deletion
- Ransomware / data corruption

### Creating a backup (pg_dump)

#### Full database backup:
```bash
# Windows (with PostgreSQL in PATH)
pg_dump -U postgres -d password_manager -F c -f "backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').dump"

# Or with full path:
& "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" -U postgres -d password_manager -F c -f "backup_20260831.dump"
```

#### Plain SQL backup (human-readable):
```bash
pg_dump -U postgres -d password_manager -F p -f "backup_20260831.sql"
```

#### Backup with schema only (no data):
```bash
pg_dump -U postgres -d password_manager --schema-only -f "schema_backup.sql"
```

### Automated backup script (Windows PowerShell)

Create `backup.ps1` in the project root:
```powershell
$date = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = "C:\PassVaultBackups"
$backupFile = "$backupDir\pm_backup_$date.dump"

New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

& "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" `
  -U postgres `
  -d password_manager `
  -F c `
  -f $backupFile

Write-Host "Backup saved to: $backupFile"

# Keep only last 30 backups
Get-ChildItem "$backupDir\pm_backup_*.dump" |
  Sort-Object LastWriteTime -Descending |
  Select-Object -Skip 30 |
  Remove-Item
```

Run it:
```powershell
.\backup.ps1
```

### Schedule automated backups (Windows Task Scheduler)

```powershell
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-File C:\path\to\backup.ps1"
$trigger = New-ScheduledTaskTrigger -Daily -At "2:00AM"
Register-ScheduledTask -TaskName "PassVaultBackup" -Action $action -Trigger $trigger -RunLevel Highest
```

### Restoring from backup

#### Restore from custom-format backup (`.dump`):
```bash
# First, drop and recreate the database (or restore to a new one)
psql -U postgres -c "DROP DATABASE IF EXISTS password_manager_restored;"
psql -U postgres -c "CREATE DATABASE password_manager_restored;"

& "C:\Program Files\PostgreSQL\18\bin\pg_restore.exe" `
  -U postgres `
  -d password_manager_restored `
  -F c `
  "backup_20260831.dump"
```

#### Restore from SQL backup:
```bash
psql -U postgres -d password_manager < backup_20260831.sql
```

### Verifying a backup

```bash
# List contents of backup without restoring:
pg_restore -l "backup_20260831.dump"

# Test restore to a test database:
psql -U postgres -c "CREATE DATABASE pm_test_restore;"
pg_restore -U postgres -d pm_test_restore -F c "backup_20260831.dump"
psql -U postgres -d pm_test_restore -c "SELECT COUNT(*) FROM users;"
psql -U postgres -c "DROP DATABASE pm_test_restore;"
```

### Recovery after accidental deletion

Because the application uses **soft deletion** (`deleted_at` column), records are not immediately destroyed.

#### Recover a soft-deleted platform:
```sql
-- Connect to database
psql -U postgres -d password_manager

-- Find recently deleted platforms
SELECT id, user_id, platform_name, deleted_at
FROM platforms
WHERE deleted_at IS NOT NULL
ORDER BY deleted_at DESC;

-- Restore a specific platform
UPDATE platforms SET deleted_at = NULL WHERE id = <platform_id>;

-- Restore a user
UPDATE users SET deleted_at = NULL WHERE id = <user_id>;
```

#### If a record was permanently deleted (no soft delete):
You must restore from backup. This is why regular backups are critical.

---

## 10. Security Considerations

### What is encrypted and how

| Data | Method | Reversible |
|------|--------|-----------|
| User login passwords | Argon2 hash | ❌ No |
| Platform passwords | AES-256-GCM | ✅ Yes (needed to display) |
| Sensitive custom fields | AES-256-GCM | ✅ Yes |
| Refresh tokens (in DB) | SHA-256 hash | ❌ No |

### The Encryption Key

- Must be stored only in `backend/.env` as `ENCRYPTION_KEY`
- Must be 64 hex characters (= 32 bytes)
- Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- **If lost, all encrypted platform passwords become unrecoverable** — back it up separately
- Each encrypted value uses a unique random IV — even identical passwords have different ciphertext

### What is NEVER stored in the database
- Plaintext passwords (user or platform)
- JWT secrets
- Encryption keys
- Refresh tokens (only their SHA-256 hashes are stored)

### API Security
- Every endpoint validates JWT and checks authorization server-side
- User IDs are extracted from the JWT — never trusted from the request body
- Parameterized queries prevent SQL injection
- Rate limiting on all endpoints, stricter on login and password-reveal
- Helmet sets security headers (XSS protection, content-type sniffing prevention, etc.)

---

## 11. Project Structure

```
password2/
├── backend/
│   ├── src/
│   │   ├── config/          # database pool, env validation
│   │   ├── controllers/     # thin HTTP request handlers
│   │   ├── middleware/      # JWT auth, rate limiting, validation, errors
│   │   ├── routes/          # Express router definitions
│   │   ├── services/        # business logic layer
│   │   ├── repositories/    # all SQL queries (parameterized)
│   │   ├── utils/           # encryption, hashing, tokens, logger
│   │   ├── validators/      # Zod input schemas
│   │   └── app.js           # Express app setup
│   ├── migrations/          # SQL schema migration files (001–006)
│   ├── scripts/             # migrate.js, seed-admin.js
│   ├── tests/               # Jest + Supertest test files
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── api/             # axios instance + API function modules
    │   ├── components/
    │   │   ├── admin/       # UserCard, UserTable
    │   │   ├── common/      # ProtectedRoute, Modal, SearchBar, etc.
    │   │   ├── layout/      # Navbar, Sidebar, Layout
    │   │   └── platforms/   # PlatformCard, PlatformForm, PasswordField
    │   ├── context/         # AuthContext, ThemeContext
    │   ├── hooks/           # useAuth, useClipboard
    │   ├── pages/
    │   │   ├── admin/       # AdminDashboard, AdminUsers, AuditLogs
    │   │   └── *.jsx        # Login, Dashboard, Platforms, Profile, Settings
    │   ├── utils/           # formatters
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 12. API Documentation

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/auth/config` | No | Public UI/timer settings |
| POST | `/api/auth/login` | No | Login with email + password |
| POST | `/api/auth/logout` | Yes | Revoke refresh token |
| POST | `/api/auth/refresh` | No | Get new access token |
| GET | `/api/auth/me` | Yes | Get current user |
| POST | `/api/auth/change-password` | Yes | Change own password |
| POST | `/api/auth/forgot-password` | No | Request password reset |
| POST | `/api/auth/reset-password` | No | Reset with token |

### Platform Endpoints (User-scoped — JWT required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/platforms/stats` | User dashboard counts (total, recent, updated) |
| GET | `/api/platforms` | List own platforms (search, paginate) |
| GET | `/api/platforms/trash` | List soft-deleted platforms for recovery |
| GET | `/api/platforms/:id` | Get platform detail (no password) |
| POST | `/api/platforms` | Create platform |
| PUT | `/api/platforms/:id` | Update platform |
| DELETE | `/api/platforms/:id` | Soft-delete platform |
| POST | `/api/platforms/:id/restore` | Restore soft-deleted platform |
| POST | `/api/platforms/:id/reveal-password` | Get decrypted password (audited) |
| POST | `/api/platforms/:id/copy-log` | Record COPY_PASSWORD audit event |

### Admin Endpoints (ADMIN role required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/users/:id` | User detail & platform metadata |
| POST | `/api/admin/users` | Create user |
| PUT | `/api/admin/users/:id` | Update user |
| PATCH | `/api/admin/users/:id/status` | Enable/disable user |
| POST | `/api/admin/users/:id/reset-password` | Reset user password |
| DELETE | `/api/admin/users/:id` | Soft-delete user |
| GET | `/api/admin/audit-logs` | View audit logs |
| GET | `/api/admin/stats` | Dashboard statistics |
| GET | `/api/admin/settings` | Get application settings |
| PUT | `/api/admin/settings` | Update application settings |

### Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message",
  "pagination": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "You are not authorized to access this resource"
}
```

---

## 13. Testing

### Run all tests:
```bash
cd backend
npm test
```

### Run specific test file:
```bash
npm test -- tests/auth.test.js
npm test -- tests/authorization.test.js
npm test -- tests/platform.test.js
```

### Test coverage:
- Authentication: login, wrong password, disabled account, expired token, refresh
- Authorization: cross-user access → 403, user → admin endpoint → 403
- Platform CRUD: create, read, update, soft delete, search
- Encryption: password encrypted at rest, decrypted on reveal
- Audit logging: VIEW_PASSWORD event created on reveal

---

## 14. Troubleshooting

### `ENCRYPTION_KEY must be 64 hex characters`
Generate a proper key:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### `Cannot connect to PostgreSQL`
1. Verify PostgreSQL service is running:
   ```powershell
   Get-Service -Name postgresql*
   Start-Service -Name "postgresql-x64-18"
   ```
2. Verify DATABASE_URL in `.env` matches your PostgreSQL credentials
3. Ensure the database exists: `psql -U postgres -c "\l"`

### `psql` not found in terminal
Add to system PATH: `C:\Program Files\PostgreSQL\18\bin`

### Migrations fail
Run as the postgres superuser, or ensure your database user has CREATE TABLE permissions.

### Port already in use
```bash
# Find what's using port 5000
netstat -ano | findstr :5000
# Kill it or change PORT in .env
```

### JWT token expired (401 errors)
The frontend handles token refresh automatically via axios interceptors. If you're still getting 401 after a long time, log out and log back in.

---

## License

MIT — Built for educational and personal use.

> **⚠️ Production Deployment Note**: Before deploying to production, ensure you:
> 1. Use HTTPS (TLS/SSL certificate)
> 2. Set `NODE_ENV=production`
> 3. Use strong, unique secrets (not the examples in this README)
> 4. Enable PostgreSQL SSL connections
> 5. Set up automated daily backups with off-site storage
> 6. Rotate encryption keys using a key management service
> 7. Enable PostgreSQL audit logging
