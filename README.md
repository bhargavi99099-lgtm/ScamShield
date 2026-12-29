# ScamShield - AI-Powered Internship and Offer Letter Verification Platform

## Problem
Students receive fake internship/job offers through email, WhatsApp, LinkedIn and Telegram. Scammers use big company names, send fake offer letters, and ask for registration/training fees. Students pay because they cannot verify the offer.

## Solution
User pastes offer text or uploads offer letter image. System extracts/checks company, email, phone and fee demand using verification rules, searches previous reports in database, and gives Low Risk / Suspicious / Likely Fake with risk score and proof. Users add rating/comment; report is stored so next user gets community proof.

## Tech Stack (explain this to mentor)
- Frontend: React + Vite + JavaScript + CSS. UI, upload preview, OCR text extraction, scoring display.
- Backend: Node.js + Express.js. REST APIs: POST /api/reports, GET /api/reports?search=, GET /api/stats.
- Database: MongoDB Atlas using Mongoose when MONGODB_URI is set. For local demo without Atlas, backend automatically uses data/reports.json file storage so project runs without crash.
- OCR: Tesseract.js in browser for image text extraction.

## Criteria
Fee asked +40, Gmail/Yahoo email +30, urgency +15, selected without interview +20, unrealistic salary +20, WhatsApp/Telegram only +20, Aadhaar/PAN/bank asked +15, previous fake reports in DB +50.
0-30 Low Risk, 31-60 Suspicious, 61-100 Likely Fake.

## Run Locally
Terminal 1 (backend):
cd backend
npm install
npm start

Terminal 2 (frontend):
cd frontend
npm install
npm run dev

Open http://localhost:5173

## MongoDB Atlas (optional for real DB)
Create free cluster at mongodb.com/atlas, create user, allow IP, copy connection string.
In backend create .env file:
MONGODB_URI=your_connection_string
PORT=5000
Restart backend. Console will say MongoDB connected. Without .env it uses JSON file storage for demo.

## Push to GitHub
1. Create empty repo named ScamShield on github.com (no README).
2. In project folder run:
git init
git add .
git commit -m "Initial commit - ScamShield"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ScamShield.git
git push -u origin main
