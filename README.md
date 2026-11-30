# Concrete Mix Design Report Generator (M30 Prototype)

A Next.js (App Router) + TypeScript + Tailwind CSS web app that replaces the manual Excel + Word/PDF concrete mix design workflow with a single form, live calculation preview, and 2-page A4 PDF report.

## Features

- **Pure TypeScript M30 Calculation Engine** (`src/lib/mixDesign/m30.ts`): Implements the IS 10262:2019 formula chain matching `Mix Design M30 C  (3)` in Excel.
- **Optional Manual Override**: Allows overriding final water and cement (`overrideActive` saved in JSON) while keeping aggregates and plastic density calculated from the formula.
- **5-Section Form & Live Preview**: Customer & Report Details (with auto-filled `Date of Testing = Date of Casting + 28 days`), Mix Design Inputs (with SG sync & >0.05 warning), Material Properties (`kg/l` DLBD), Test Results, and Aggregate Gradation (IS 383 Zone I auto-check).
- **Lab Settings**: Configurable lab name, certifications, contact footer, signatories, and optional uploads for logo, full header image, footer image, signatures, and stamp (persisted in `localStorage`).
- **Export / Import JSON**: Save and reload report inputs without a backend database.
- **2-Page A4 PDF Output**: Print-ready A4 layout via browser Print / Save as PDF.

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npx vitest run
npm run lint
npx tsc --noEmit
npm run build
```
