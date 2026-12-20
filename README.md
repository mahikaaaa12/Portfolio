# Mahika Mangaonkar — Portfolio

A personal developer portfolio built with **React + Vite** and a **Node.js + Express** contact notification backend integrated with the **360dialog WhatsApp Business API**.

---

## 📁 Project Structure

```text
Portfolio/
├── frontend/
│   ├── index.html                  # Vite entry HTML + SEO metadata
│   ├── vite.config.js              # Vite config, vendor chunking & SEO domain hook
│   ├── vercel.json                 # SPA rewrite rules for Vercel
│   ├── .env.example                # Frontend env template (VITE_API_URL, VITE_SITE_URL)
│   ├── public/
│   │   ├── _redirects              # SPA fallback for Netlify / Render Static Sites
│   │   ├── robots.txt              # Crawler directives
│   │   ├── sitemap.xml             # Route sitemap
│   │   └── assets/
│   │       ├── images/             # WebP project screenshots, illustration & logo
│   │       └── documents/          # Mahika_Mangaonkar_Resume.pdf
│   └── src/
│       ├── components/             # Reusable UI, navigation, SEO, & section modules
│       ├── data/                   # Centralized projects, skills, education, socials, etc.
│       ├── hooks/                  # Scroll-spy & reduced-motion hooks
│       ├── pages/                  # Home, Projects gallery, & ProjectDetails case studies
│       ├── sections/               # Hero, CodingProfiles, Contact, FeaturedProjects
│       ├── services/               # Centralized backend API client (api.js)
│       └── styles/                 # Design tokens, globals, components, responsive CSS
│
├── backend/
│   ├── server.js                   # Express server, CORS, rate limiting & /api/contact
│   ├── whatsapp.js                 # 360dialog WhatsApp API service
│   ├── package.json                # Backend dependencies
│   └── .env.example                # Backend environment variables template
│
└── README.md
```

---

## 🚀 Getting Started Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm start
```
Runs on `http://localhost:5000` (or `process.env.PORT`).

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Runs on `http://localhost:5173`.

---

## 🔐 Environment Variables

### Backend (`backend/.env`)
```env
D360_API_KEY=your_360dialog_api_key
D360_API_URL=https://waba-sandbox.360dialog.io
MY_WHATSAPP_NUMBER=your_whatsapp_number
MY_NAME=Mahika
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000
# VITE_SITE_URL=https://your-portfolio-domain.com
```
> Keep all 360dialog API credentials exclusively in `backend/.env`. Never put secrets in `VITE_*` variables.

---

## 🌐 Production Build & Deployment

### Frontend (Vercel / Netlify / Render Static Site)
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_URL=https://portfolio-api-aquz.onrender.com` (or your deployed backend URL)
  - `VITE_SITE_URL=https://your-deployed-frontend-domain` (stamps canonical URLs, `sitemap.xml`, and `robots.txt` during build)
- **SPA Routing**: Handled automatically via `frontend/vercel.json` (Vercel) and `frontend/public/_redirects` (Netlify / Render Static Sites).

### Backend (Render / Railway / Node Host)
- **Root Directory**: `backend`
- **Start Command**: `npm start`
- **Environment Variables**: `D360_API_KEY`, `D360_API_URL`, `MY_WHATSAPP_NUMBER`, `FRONTEND_URL` (set to your live frontend origin).
