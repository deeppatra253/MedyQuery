# MedyQuery 5.0 — Simple Edition

MedyQuery is a small hackathon prototype for organising typed prescription information and generating a medication review report.

## What it does
- Upload a typed prescription as JPG, PNG, WEBP or PDF and run OCR in the browser.
- Add medicines manually or search the local demo catalogue.
- Check for repeated generic medicine names and catalogue aliases.
- Flag missing or unclear dosage instructions and unmatched names.
- Display a structured report with medicine list, duplicate findings, interaction-demo notices and next steps.
- Print the report or save it as PDF.
- Keep the last 20 reports in this browser using localStorage.

## What was removed to keep it simple
- No email OTP, login or user accounts.
- No Supabase, database, API keys or `.env` file.
- No cloud profile or avatar storage.
- No server-side review history. Reports stay in the browser that created them.

## Requirements
- Node.js 20 or newer
- npm

## Run on Windows
1. Extract the project ZIP.
2. Open PowerShell in the `MedyQuery` folder.
3. Run:

```powershell
npm install
npm test
npm start
```

4. Open http://localhost:3000

To stop the server, press `Ctrl + C`.

## Project structure

```text
MedyQuery/
├── public/
│   ├── index.html
│   ├── app.css
│   └── app.js
├── data/
│   ├── medicines.json
│   └── interaction-demo.json
├── lib/
│   ├── prescription.js
│   └── review.js
├── tests/
│   └── smoke.test.js
├── server.js
├── package.json
├── README.md
└── START-MEDYQUERY.bat
```

## Important clinical limitations
This is a hackathon demonstration, not a clinically validated medical device. The local medicine catalogue is a demo dataset. Interaction scenarios are synthetic examples, not clinical evidence. Duplicate detection is based on generic names and aliases and may miss brand/formulation duplicates. A missing alert does not mean medicines are safe together. Never start, stop or change treatment based on this app; ask a qualified doctor or pharmacist to review the original prescription.

## OCR limitations
OCR runs in the user's browser through external CDN libraries. An internet connection is needed to load these libraries. Handwritten prescriptions are not supported. Always verify extracted names, strengths and instructions against the original document.
