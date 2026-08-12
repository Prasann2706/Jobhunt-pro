# JobHunt Pro

A job application tracker dashboard built to manage a real placement season end-to-end — logging applications, tracking interview pipelines, catching upcoming deadlines, and checking resume-to-JD skill fit before you apply.

Built with vanilla HTML, CSS, and JavaScript (no framework, no backend) — data persists in the browser via `localStorage`, and charts are rendered with Chart.js.

**Live demo:** _add your deployed link here after Phase 3, step 14_
**Screenshots:** _add screenshots to `/screenshots` and embed below_

---

## Features

- **Application tracking** — add, edit, and delete applications with company, role, status, source, applied date, and next interview/deadline date.
- **Search & filters** — filter by status, search across company/role/notes, and sort by date, company, or upcoming deadline.
- **Dashboard statistics** — total applications, interviews scheduled, offers received, and response rate, computed live from stored data.
- **Pipeline funnel** — visual breakdown of how many applications sit at Applied → Screening → Interview → Offer.
- **Charts** — status-split doughnut chart and an applications-submitted-over-time line chart (Chart.js).
- **Resume ↔ JD skill matcher** — paste a job description and resume text; the app extracts recognizable skill keywords from both and reports a match score plus matched/missing skills.
- **Deadline & interview tracker** — a dedicated view listing every upcoming date sorted soonest-first, color-coded by urgency.
- **Responsive design** — usable from a full desktop dashboard down to a single-column mobile layout.
- **No backend required** — all data lives in the browser via `localStorage`; export to JSON any time.

## Tech stack

| Layer | Choice |
|---|---|
| Structure | Semantic HTML5 |
| Styling | Hand-written CSS (CSS custom properties, CSS Grid/Flexbox, no framework) |
| Logic | Vanilla JavaScript (ES6+, no build step) |
| Charts | [Chart.js](https://www.chartjs.org/) via CDN |
| Persistence | Browser `localStorage` |
| Fonts | Space Grotesk (display), Inter (body), JetBrains Mono (data/stats) |

## Project structure

```
jobhunt-pro/
├── index.html          # all four views (Dashboard, Applications, Deadlines, Matcher) + modal
├── css/
│   └── style.css        # design tokens, layout, responsive rules
├── js/
│   ├── storage.js       # localStorage CRUD wrapper
│   ├── matcher.js        # resume/JD keyword-matching logic
│   ├── charts.js         # Chart.js configuration
│   └── app.js             # view rendering, events, state
└── README.md
```

## Running it locally

No build step, no dependencies to install.

1. Clone the repo:
   ```bash
   git clone https://github.com/<your-username>/jobhunt-pro.git
   cd jobhunt-pro
   ```
2. Open `index.html` directly in a browser, **or** serve it locally (recommended, avoids any local-file quirks):
   ```bash
   python3 -m http.server 8000
   # then visit http://localhost:8000
   ```

On first load, the app seeds a few sample applications so the dashboard isn't empty — delete them or click **Export data** to keep, then add your real applications.

## How the resume matcher works

`matcher.js` holds a curated dictionary of ~50 common data/analyst/tech skill keywords (SQL, Power BI, Python, stakeholder management, etc.). On analysis it:

1. Scans the job description for which dictionary keywords appear.
2. Scans the resume text for the same dictionary.
3. Reports the overlap as a percentage, plus explicit matched and missing skill lists.

It's intentionally simple and explainable rather than using an ML/embedding model — the tradeoff is discussed in the interview-prep notes below.

## Roadmap / possible extensions

- Persist to a real backend (Firebase/Supabase) for multi-device sync
- Email/browser reminders for upcoming deadlines
- Replace the keyword matcher with a proper NLP similarity model
- CSV import from spreadsheet-based tracking

## Author

Prasann Kumar (Bhaii) — [GitHub](https://github.com/Prasann2706)
