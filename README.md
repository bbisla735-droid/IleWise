# IleWise — AI-Powered Home Intelligence

A smarter way to care for your home. IleWise helps everyday homeowners and renters understand, troubleshoot, maintain, and manage household equipment.

## Features

- **Diagnose** — guided troubleshooting with possible causes, safe checks, and professional escalation
- **My Equipment** — local records for appliances, including photos, warranty, and notes
- **Maintenance** — suggested tasks by equipment type with due dates
- **History** — saved diagnosis sessions, repair notes, costs, and repair status
- **Repair vs Replace** — transparent cost comparison
- **Settings** — private by default: no account, local-only data, export and delete controls
- **PWA** — installable, with offline support for locally available features

## Tech stack

Next.js 14 (App Router), TypeScript, Tailwind CSS, Dexie.js (IndexedDB), Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build

```bash
npm run build
npm start
```

## Privacy

All equipment records, sessions, notes, and maintenance tasks stay in the browser on the user's device. No API keys or personal data are embedded in the frontend.
