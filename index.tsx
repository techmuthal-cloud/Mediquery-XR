/**
 * MediQuery XR — Frontend demo (React + Tailwind)
 *
 * Run:
 * 1. Create a React app (e.g., `npx create-react-app mediquery`), add Tailwind per docs, and paste src/ files.
 * 2. Optional: Run the backend. Install dependencies for `server.js` (express, multer, cors, helmet, etc.) and run `node server.js`.
 *    - In the app Settings, toggle "Local Processing" OFF to connect to the backend at localhost:4000.
 * 3. Or paste the single-file export into Google AI Studio Build.
 *
 * Replace mocks:
 * - Replace `src/lib/api.ts` functions or `server.js` functions with real endpoints (Gemini 3 Pro or clinical vision APIs).
 * - Ensure secure handling of API keys (do not embed keys in client builds).
 *
 * Security:
 * - This demo is educational only. Do NOT send PHI to production endpoints without compliance (HIPAA, etc.).
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);