# Nemo AI — Backend

Standalone REST backend for the Nemo AI hackathon personal-finance mobile prototype. **Frontend intentionally lives in a separate Git repository.**

## Requirements

- Node.js 20+, npm, a running MongoDB instance (local or Atlas)
- Optional Gemini API key for AI chat

## Quick start

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set MongoDB URL and a strong unique JWT_SECRET.
npm run dev
```

Generate a JWT secret with `openssl rand -hex 32`. Do not commit `.env` or user financial data. `GET http://localhost:4000/api/health` is the health endpoint. Build/test with `npm run build && npm test`.

## Routes

All routes below are prefixed with `/api`. Except health and auth, send header `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Liveness check |
| POST | `/auth/register` | Create account `{name,email,password}` |
| POST | `/auth/login` | Login `{email,password}` |
| GET / PATCH | `/me` | Read/update user profile |
| POST | `/onboarding` | Save financial onboarding (see payload below) |
| GET / POST | `/transactions` | List/create income or expenses |
| PATCH / DELETE | `/transactions/:id` | Edit/delete own record |
| GET | `/dashboard?month=YYYY-MM` | Calculated financial summary + budgets + goals |
| GET | `/budgets?month=YYYY-MM` | List budgets |
| PUT | `/budgets` | Upsert `{month,category,limit}` |
| DELETE | `/budgets/:id` | Remove budget |
| GET / POST | `/goals` | List/create savings goals |
| PATCH / DELETE | `/goals/:id` | Edit/delete savings goal |
| POST | `/statements/preview` | `multipart/form-data` PDF field `file`, max 5 MB |
| POST | `/statements/import` | Save **user-reviewed** `{entries:[...]}` |
| GET / POST | `/chats` | List/create conversations |
| GET / DELETE | `/chats/:id` | Get/delete own conversation |
| POST | `/chats/:id/messages` | Send `{message}` and get Nemo response |
| GET | `/notifications` | Read notification records |
| PATCH | `/notifications/:id/read` | Mark notification as read |

### Onboarding example

```json
{"ageRange":"25-34","employment":"Employed","occupation":"Engineer","payFrequency":"monthly","financialChallenges":["Overspending"],"monthlyIncome":30000,"monthlyExpenses":22000,"currentSavings":10000,"totalDebt":0,"financialGoals":["Emergency fund"]}
```

### Transaction example

```json
{"kind":"expense","amount":250,"category":"Food","description":"Lunch","date":"2026-12-18T08:00:00.000Z"}
```

### Savings goal example

```json
{"name":"Emergency fund","target":50000,"saved":1000,"targetDate":"2027-12-01"}
```

### Bank statement import example

First request a statement preview. The backend only recognises select text-based statements with a `DD/MM/YYYY` date and explicitly signed amount on the same line. Other statements may return zero rows. **Confirm and correct every row in the mobile UI before import**. Uploading a file never automatically writes transactions.

```json
{"entries":[{"kind":"expense","amount":1250,"category":"Groceries","description":"Groceries","date":"2026-12-14"}]}
```

### Dashboard semantics

`income`, `expenses`, `net` and `savingsRate` are based on manually entered/imported transactions for the specified UTC month. `net` is monthly cash flow **not** bank balance. Financial onboarding amounts are estimates and deliberately not mixed into transaction-based actuals. Savings goal `saved` is manually maintained and does not auto-update with transactions. AI chat may use Gemini when configured; otherwise, it returns deterministic, clearly identified financial summaries.

## Current prototype limitations

- No real bank connection, OCR of scanned PDFs, bank-specific statement templates or duplicate detection. Statement parsing is conservative and requires user review.
- No server-side microphone transcription or live voice conversation: capture voice and transcribe on-device before calling onboarding/chat REST APIs.
- Notifications are persisted/listed only; push delivery and scheduling are not wired yet.
- Gemini model/availability depends on the configured provider; test the API key before the demo.
- No refresh tokens, password reset, account deletion/export, financial record encryption at rest or production-grade financial compliance review; avoid real sensitive bank statements in demos.
- MongoDB-backed integration tests and mobile-to-backend end-to-end tests still need to be run against a configured database.

## Separate frontend integration

Use `EXPO_PUBLIC_API_URL` in the mobile app, pointing to the LAN IP of the machine running this backend (e.g. `http://192.168.x.x:4000/api`) when testing on the same Wi-Fi. On an Android emulator running on another machine, `localhost` refers to the emulator, **not** the backend host. Configure CORS as needed, use HTTPS for externally reachable deployments, and do not embed any MongoDB/JWT/Gemini secrets in the mobile app.

## Deployment

See [DEPLOY_RENDER.md](DEPLOY_RENDER.md) and the repository-root `render.yaml` for Render Blueprint setup.
