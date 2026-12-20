# Portfolio Maintenance Guide

This guide covers routine content updates, analytics review, uptime monitoring, SEO checks, and troubleshooting for the React + Vite frontend and Express + 360dialog backend.

---

## 1. Updating Project Content

All project cards, gallery filters, and case studies read from a single file:

- `frontend/src/data/projects.js`

To add or update a project:
1. Place any new screenshot in `frontend/public/assets/images/` (recommended: WebP format, max width `1280px`).
2. Add or edit the project object in `projects[]` (`id`, `slug`, `title`, `category`, `description`, `thumbnail`, `technologies`, `features`, `githubUrl`, `liveUrl`, `featured`, `completionStatus`, `recencyRank`).
3. To display it in the Home bento grid, set `featured: true` and `homeOrder`.
4. To populate case-study sections on `/projects/:slug`, fill in `problemStatement`, `motivation`, `solutionSummary`, `techChoices`, `implementationDetails`, `mlModels`, `architecture`, `technicalChallenges`, `verifiedResults`, or `futureImprovements` (leave unknown fields `null` / `[]` so empty sections stay hidden).
5. Run `npm run test` and `npm run build` in `frontend/`.

---

## 2. Adding a Certification

Edit `frontend/src/data/certifications.js`:
1. Add a new object to `certifications[]` with `id`, `title`, `issuer`, `year`, `description`, `certificateUrl` (verified credential link), `logoClass`, and `icon`.
2. If you want the Home/Achievements counter (`Verified Certifications`) updated, edit the `certifications` entry in `frontend/src/data/achievements.js` (`achievementStats`).
3. Also update `frontend/src/data/about.js` (`highlights` -> `certifications`) if the count or summary changed.

---

## 3. Adding Achievements & Hackathons

Edit `frontend/src/data/achievements.js`:
1. Add an entry to `honors[]` with `id`, `category` (`'hackathon' | 'coding' | 'award'`), `categoryLabel`, `title`, `organization`, `year`, `role`, `outcome`, `tagVariant`, `icon`, `iconVariant`, and `description`.
2. Update `achievementStats[]` if any counter value changed (`LeetCode Problems Solved`, `GitHub Repositories`, `Verified Certifications`, `Projects Built`).

---

## 4. Replacing the Resume PDF

1. Export the updated resume as `Mahika_Mangaonkar_Resume.pdf`.
2. Replace `frontend/public/assets/documents/Mahika_Mangaonkar_Resume.pdf` (keeping the exact filename, or update `resumePath` and `resumeFilename` in `frontend/src/data/socials.js`).
3. Verify the file downloads locally at `http://localhost:5173/assets/documents/Mahika_Mangaonkar_Resume.pdf` and that `npm test` passes.

---

## 5. Checking Deployment Status & CI/CD

- **CI/CD Workflow**: `.github/workflows/ci.yml` runs on pushes and pull requests to `main`:
  1. `frontend`: `npm ci`, `npm run lint`, `npm test`, `npm run build`, and `npm audit --audit-level=high`.
  2. `backend`: `npm ci`, `node --check server.js whatsapp.js`, and `npm audit --audit-level=high`.
  3. Optional production deploy job only runs after CI checks succeed when hosting secrets are configured.
- **Hosting Dashboards**:
  - Frontend: Check deployment build logs in Vercel / Netlify / Render Static Site (`frontend/dist`).
  - Backend: Check service logs and live `/api/health` in Render (`https://portfolio-api-aquz.onrender.com/api/health`).

---

## 6. Monitoring & Alerting

- **Automated GitHub Health Check**: `.github/workflows/monitor.yml` runs every 6 hours (and via manual `workflow_dispatch`) to check:
  - Backend `GET /api/health` (`200` + `status === 'ok'` + latency).
  - Backend `POST /api/contact` validation (`400` on invalid payload, without triggering 360dialog messages).
  - Frontend `SITE_URL` availability (when `vars.SITE_URL` is configured in GitHub Repository Variables).
- **External Uptime Monitor (Recommended)**:
  - Configure UptimeRobot or Better Stack with HTTP(S) monitors for:
    - Frontend URL (`200 OK`)
    - Backend Health URL (`https://portfolio-api-aquz.onrender.com/api/health`, keyword `"ok"`, 5-minute interval)
  - Enable email/Slack alerts on downtime or latency spikes.

---

## 7. Reviewing Analytics & Search Console

### Plausible Analytics (Privacy-Conscious, Cookieless)
- Configured via `VITE_PLAUSIBLE_DOMAIN` in your frontend host environment variables.
- Custom events tracked in `frontend/src/services/analytics.js` (zero PII collected):
  - `resume_download` (`location`)
  - `project_detail_view` (`slug`, `category`)
  - `project_github_click` (`slug`, `source`)
  - `project_live_demo_click` (`slug`, `source`)
  - `contact_form_submit` (`status`: `success` | `validation_error` | `api_error`)
  - `social_profile_click` (`platform`, `location`)
  - `project_filter_change` (`filter_type`, `value`)
- For local event debugging without sending data, set `VITE_ANALYTICS_DEBUG=true` in `frontend/.env` and inspect browser DevTools Console.

### Google Search Console
1. Add `VITE_GSC_VERIFICATION=<token>` in your frontend build environment (or verify via DNS TXT record).
2. Set `VITE_SITE_URL=https://<your-domain>` and rebuild so `sitemap.xml` and canonical tags reflect your live domain.
3. Submit `https://<your-domain>/sitemap.xml` in Google Search Console -> **Sitemaps**.
4. Review **Pages** and **Search results** periodically for excluded URLs or crawl errors.

---

## 8. Troubleshooting API & Contact Issues

1. **Contact API shows `standby` or `Network error`**:
   - Confirm `VITE_API_URL` matches the running backend URL (no trailing slash).
   - Render free-tier backends sleep after inactivity; wait ~30s and check `GET /api/health` directly.
2. **CORS Error in Browser Console**:
   - Ensure `FRONTEND_URL` in `backend/.env` (or Render env) matches the exact deployed frontend origin (`https://...`, no trailing slash).
3. **`429 Too many contact requests`**:
   - Rate limiter in `backend/server.js` allows 20 requests per 15 minutes per IP on `/api/contact`.
4. **WhatsApp Notifications Not Arriving**:
   - Verify `D360_API_KEY`, `D360_API_URL`, and `MY_WHATSAPP_NUMBER` in `backend/.env` / Render environment variables, and inspect backend logs for `[360dialog API Error Response]`.
