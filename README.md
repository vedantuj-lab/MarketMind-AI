# 🧠 MarketMind AI

> **Evidence Intelligence, Campaign Governance & Marketing Decision Platform**
> *"Don't Just Optimize Campaigns. Prove Every Decision."*

---

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini API](https://img.shields.io/badge/Google%20Gemini-v2.4-8E75B2?logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)

---

## 📌 Overview

**MarketMind AI** is an enterprise-grade Marketing Intelligence and Campaign Governance platform designed to bring evidence-based decision-making to digital marketing teams. Instead of relying on gut feel or opaque black-box optimizations, MarketMind AI couples real-time marketing analytics with an automated AI decision engine powered by **Google Gemini AI** to produce auditable, confidence-scored marketing recommendations.

---

## ✨ Key Features

- 📊 **Executive Analytics Dashboard**: Instant visibility into key performance indicators (KPIs), ROI, CPA, conversion trends, and overall governance health across all marketing channels.
- 🧠 **Gemini-Powered AI Decision Engine**: Automated generation of evidence-backed recommendations, risk assessments, and action plans with full audit trails.
- 🎯 **Campaign Governance & Tracking**: Multi-channel campaign control center covering Search, Social, Display, and Video channels with real-time budget guardrails.
- 🧮 **Marketing Budget Simulator**: Interactive budget reallocation simulator for predicting return on investment (ROI) across channels under varying scenarios.
- 🧪 **Experiments & Measurement Debt Management**: Quantify and eliminate measurement debt, govern A/B tests, and maintain rigorous attribution data quality.
- 🔐 **Workspace & Access Control**: Multi-organization environment with granular role-based permissions, team management, and audit logging.

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4
- **UI Components & Icons**: Lucide React, Framer Motion
- **Data Visualization**: Recharts

### **Backend**
- **Runtime**: Node.js with `tsx`
- **Web Server**: Express.js
- **Database**: Embedded SQLite / Data Engine (`db.ts`)
- **AI Integration**: Server-Side Google Gemini API (`@google/genai`)

---

## 🚀 Quick Start

### **Prerequisites**
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- `npm` or `bun`

### **Installation**

1. **Clone the Repository**
   ```bash
   git clone https://github.com/vedantuj-lab/MarketMind-AI.git
   cd MarketMind-AI
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3000
   ```

4. **Start the Development Server**
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:3000`.

---

## 📜 Available Scripts

- `npm run dev` – Starts the development server (`tsx server.ts`).
- `npm run build` – Compiles Vite production bundle into `dist/`.
- `npm run preview` – Locally previews the production build.
- `npm run lint` – Runs TypeScript compiler check (`tsc --noEmit`).

---

## 📁 Directory Structure

```
MarketMind-AI/
├── public/                 # Static assets
├── server/                 # Express backend server
│   ├── routes/             # Auth & Workspace REST endpoints
│   ├── db.ts               # Database layer
│   ├── engine.ts           # Decision & AI engine logic
│   └── security.ts         # Security middleware & token handling
├── src/                    # React frontend application
│   ├── components/         # Page views & UI components
│   ├── lib/                # API client & router
│   ├── store/              # State management & demo stores
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── server.ts               # Entry point for backend server
├── vite.config.ts          # Vite configuration
├── package.json            # Project dependencies & scripts
└── README.md               # Project documentation
```

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page or submit a pull request.

---

## 📄 License

This project is licensed under the MIT License - see the repository details for more information.
