# TestVault – Test Case & Execution Management (MERN)

Manage test suites, test cases, executions, history and reports.

## Run locally
Requirements: Node 18+, MongoDB running locally (or an Atlas URI).

```bash
# 1. API
cd server && cp .env.example .env && npm install
npm run seed      # optional demo data -> demo@testvault.dev / demo1234
npm run dev       # http://localhost:5000

# 2. Web app (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173
```

## Features
- Landing page, register / login (JWT)
- Test suites and test cases (priority, steps, expected result, tags)
- Test runs: snapshot a suite, mark Pass / Fail / Blocked with notes
- Automation: give a case a URL + expected status, press **Run automated checks** (Node executes the HTTP call and records result + duration)
- Dashboard & reports with Recharts, CSV export, print
- Responsive for mobile, tablet and laptop
