# ⚡ FitTrack — Fitness Progress Dashboard

A responsive, browser-based fitness tracking dashboard built with pure HTML, CSS, and JavaScript — no frameworks, no backend, no installation required.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Technology Stack](#3-technology-stack)
4. [Browser & Device Compatibility](#4-browser--device-compatibility)
5. [System Workflow](#5-system-workflow)
6. [Data Flow Diagram](#6-data-flow-diagram)
7. [Preview / Screenshots](#7-preview--screenshots)
8. [Getting Started](#8-getting-started)
9. [Future Enhancements](#9-future-enhancements)
10. [License & Author](#10-license--author)

---

## 1. Project Overview

FitTrack is a fully client-side fitness progress dashboard designed to help users log workouts, track weekly goals, and visualise fitness trends — all without requiring a server, a database, or a user account. Every piece of data entered by the user is stored locally in the browser using the Web Storage API (`localStorage`), making the application private, fast, and usable completely offline after the first load.

This project was built during a 4-week internship at **CodTech IT Solutions** to demonstrate practical front-end engineering skills: responsive UI design, dynamic DOM manipulation, client-side data persistence, chart-based data visualisation, accessibility best practices, and cross-browser compatibility — all using only foundational web technologies.

### 1.1 Internship Project Details

| Field | Detail |
|---|---|
| **Intern ID** | CITS3314 |
| **Full Name** | VIGNESH E R |
| **No. of Weeks** | 4 Weeks |
| **Project Name** | FitTrack — Fitness Progress Dashboard |
| **Domain / Track** | Front-End Web Development |
| **Organisation** | CodTech IT Solutions |
| **Mentor / Supervisor** | Not Applicable |
| **Submission Date** | 30/06/2026 |

### 1.2 Project Scope

The scope of this project covers the design and development of a single-user, single-device fitness tracking dashboard. It includes:

- A workout logging system supporting eight predefined activity types, with client-side validation.
- A weekly goal-tracking module with dynamically calculated, animated progress visualisation for steps, calories, workout sessions, and water intake.
- Historical trend charts for weight progress and weekly workout duration, rendered using Chart.js.
- A complete workout history table with per-entry delete functionality.
- A fully responsive interface supporting both desktop (sidebar navigation) and mobile (hamburger menu) layouts.
- Client-side data persistence using `localStorage`, with no backend server or database.
- Cross-browser compatibility extending support to Chrome, Firefox, Safari, Edge, and Internet Explorer 11.
- Accessibility compliance through semantic HTML, ARIA attributes, and keyboard navigability.

**Out of scope:** multi-user accounts, cloud data synchronisation across devices, integration with external fitness wearables or APIs, and automated step/heart-rate tracking — these are documented under [Future Enhancements](#9-future-enhancements) as potential extensions beyond the current internship timeline.

---

## 2. Features

### 2.1 Dashboard
- 4 summary cards — workouts this week, calories burned, steps today, water intake
- Line chart — weight progress over the week (Chart.js)
- Bar chart — daily workout duration, updates live after every logged workout
- Recent activity feed — last 5 sessions with type, date, notes, and calories

### 2.2 Workouts
- Log form — workout type, date, duration (minutes), calories, optional notes
- Inline field validation with error highlighting and toast feedback
- Full history table — every logged workout with a delete button per row
- Instant updates — charts, cards, and goals refresh immediately after logging

### 2.3 Goals
- 4 animated SVG progress rings — steps, calories, workouts, water (animate in on load)
- Linear progress bars paired with each ring, colour-coded per goal
- Dynamic calculation — calorie and session progress pulled from real logged data for the current week

### 2.4 Profile
- Lifetime totals — all-time workouts, calories burned, and minutes trained
- Clear All Data — wipes localStorage after a confirmation prompt

### 2.5 General
- **localStorage persistence** — all workouts survive page refresh and browser restart
- **Responsive layout** — fixed sidebar on desktop, hamburger menu on mobile (below 768px)
- **iPhone notch / Dynamic Island safe** — uses `env(safe-area-inset-*)` padding
- **Toast notifications** — accessible success/error feedback, announced to screen readers
- **XSS-safe rendering** — all user input is sanitized before being inserted into the DOM
- **Keyboard accessible** — full Tab navigation, Escape closes the mobile sidebar, visible focus states

---

## 3. Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| HTML5 | — | Semantic markup, structure, ARIA accessibility attributes |
| CSS3 | — | Responsive layout (Flexbox/Grid), custom properties, animations |
| JavaScript | ES5 | DOM manipulation, form validation, localStorage, event handling |
| Chart.js | 4.4.0 (pinned) | Weight-progress line chart and workout-duration bar chart |
| Google Fonts | — | Space Grotesk (headings) + Inter (body text) |

### 3.1 Design Tokens

All colours are defined as CSS custom properties in `:root` inside `style.css`, making the entire theme editable from one place.

```css
:root {
  --navy:    #0F172A;   /* Page background */
  --slate:   #1E293B;   /* Sidebar & card background */
  --teal:    #0EA5E9;   /* Primary accent — active nav, chart line, rings */
  --amber:   #F59E0B;   /* Calories highlight */
  --green:   #22C55E;   /* Success states, positive trends */
  --purple:  #A855F7;   /* Duration chart, water goal ring */
  --light:   #F1F5F9;   /* Primary text */
  --muted:   #64748B;   /* Secondary text, labels */
  --border:  #2D3F55;   /* Card and input borders */
}
```

### 3.2 Project Structure

```
fittrack/
├── index.html     # App markup — all 4 dashboard sections + semantic HTML + ARIA
├── style.css       # All styling — layout, components, responsive rules, animations
├── script.js       # All logic — charts, form handling, localStorage, navigation
└── README.md       # This file
```

---

## 4. Browser & Device Compatibility

| Browser | Minimum Version | Status |
|---|---|---|
| Chrome | 60+ | ✅ Full support |
| Firefox | 60+ | ✅ Full support |
| Edge (Chromium) | 79+ | ✅ Full support |
| Safari (macOS / iOS) | 11+ | ✅ Full support |
| Internet Explorer | 11 | ⚠️ Basic support (ES5 fallback) |

| Device | Status |
|---|---|
| iPhone (notch / Dynamic Island models) | ✅ Safe-area aware |
| Android phones & tablets | ✅ Full support |
| Windows / macOS / Linux desktop | ✅ Full support |

### 4.1 Accessibility

- Semantic HTML (`<main>`, `<aside>`, `<nav>`, `<section>`, `<header>`)
- ARIA roles and live regions (`role="status"`, `aria-live="polite"`, `aria-current`, `aria-expanded`)
- Full keyboard navigation with visible focus indicators
- Minimum 44×44px touch targets on all interactive elements
- `prefers-reduced-motion` support — disables all animations when requested
- Screen-reader-announced toast notifications

### 4.2 Data Storage

All workout data is saved in **`localStorage`** under the key `fittrack_workouts` as a JSON array, wrapped in `try/catch` to handle Safari Private Browsing restrictions gracefully.

```json
{
  "type":     "Running",
  "date":     "2026-06-19",
  "duration": "45",
  "calories": "380",
  "notes":    "Morning run in the park"
}
```

To clear data manually: **Profile → Clear All Data**, or via DevTools → Application → Local Storage → delete the `fittrack_workouts` key.

### 4.3 Security

- All user-entered text (workout notes, etc.) is sanitised via `document.createTextNode()` before DOM insertion — no raw `innerHTML` of user data anywhere, preventing script injection (XSS).
- Notes are capped at 200 characters.
- No data is transmitted externally — everything remains on the user's device.

---

## 5. System Workflow

The diagram below illustrates the end-to-end user journey through FitTrack — from opening the application to data being durably persisted in the browser.

![FitTrack System Workflow](docs/diagrams/system_workflow.png)

### 5.1 Workflow Description

1. **Open FitTrack in Browser** — `index.html` loads; `style.css` and `script.js` initialise the dashboard.
2. **Load Existing Data** — `script.js` reads `fittrack_workouts` from `localStorage` (if present).
3. **Render Dashboard** — Summary cards, charts, activity feed, and goal rings populate from loaded data.
4. **User Navigates Sections** — Dashboard ↔ Workouts ↔ Goals ↔ Profile via sidebar / mobile menu.
5. **User Submits Workout Form** — Type, date, duration, calories, and optional notes entered and submitted.
6. **Input Valid?** — Invalid input shows an inline error + toast and returns to the form; valid input proceeds.
7. **Save to localStorage** — Updated workout array written via `setItem("fittrack_workouts", ...)`.
8. **Re-render All Views** — Charts, summary cards, activity feed, history table, and goal rings refresh.
9. **Data Persists on Refresh** — Workout history remains available across page reloads and browser restarts.

---

## 6. Data Flow Diagram

The Level 1 Data Flow Diagram (DFD) below models how workout data moves between the **User**, the system's five core processes, and the single persistent data store (**D1: localStorage**).

![FitTrack Data Flow Diagram](docs/diagrams/dfd.png)

### 6.1 Process Descriptions

| Process | Description |
|---|---|
| **P1** | Log Workout & Validate — validates form input and writes a new record to D1 on success |
| **P2** | Render Charts & Summary — reads the workout array from D1 to render the weight and duration charts |
| **P3** | Calculate Weekly Goals & Trends — reads D1, filters to the current week, calculates goal completion % |
| **P4** | Render Activity & History — reads D1 to populate the recent activity feed and history table |
| **P5** | Delete / Clear Workout Data — removes record(s) and writes the updated array back to D1 |

### 6.2 Data Store

**D1: localStorage** is the application's sole data store — a single JSON-encoded array persisted under the key `fittrack_workouts`. No external database, API, or server-side storage is used at any point.

---

## 7. Preview / Screenshots

| Section | What's inside |
|---|---|
| **Dashboard** | Summary cards · Weight progress line chart · Weekly workout duration bar chart · Recent activity feed |
| **Workouts** | Validated workout entry form · Full logged history table with delete action |
| **Goals** | Animated SVG progress rings · Linear progress bars · Dynamically calculated goal completion |
| **Profile** | Lifetime statistics · Clear all data option |

### 7.1 Dashboard View
![FitTrack Dashboard View](docs/screenshots/dashboard.png)

### 7.2 Workouts View
![FitTrack Workouts View](docs/screenshots/workouts.png)

### 7.3 Goals View
![FitTrack Goals View](docs/screenshots/goals.png)

### 7.4 Profile View
![FitTrack Profile View](docs/screenshots/profile.png)

### 7.5 Mobile Responsive Layout
![FitTrack Mobile Layout](docs/screenshots/mobile.png)

---

## 8. Getting Started

No installation, build step, or server required.

```bash
# Option 1 — double-click index.html in your file manager

# Option 2 — open from terminal
open index.html        # macOS
start index.html       # Windows
xdg-open index.html    # Linux
```

Chart.js and Google Fonts are loaded automatically from CDN on first launch and cached by the browser thereafter.

---

## 9. Future Enhancements

- Multi-user accounts with optional cloud synchronisation
- Wearable device integration (Web Bluetooth API) for real step/heart-rate data
- Editable (not just deletable) workout entries
- User-configurable goal targets via a settings UI
- Data export/import (CSV / JSON)
- Automated test suite (Jest)
- Progressive Web App (PWA) support for full offline installation
- Light theme toggle

---

## 10. License & Author

### 10.1 License

This project was developed as part of a 4-week internship program at CodTech IT Solutions and is intended for educational and demonstrative purposes.

### 10.2 Author

**Intern ID:** CITS3314
**Name:** VIGNESH E R
**Duration:** 4 Weeks
**Organisation:** CodTech IT Solutions
**Project:** FitTrack — Fitness Progress Dashboard
**Mentor / Supervisor:** Not Applicable
**Submission Date:** 30/06/2026

> Built during a 4-week internship at CodTech IT Solutions by VIGNESH E R (Intern ID: CITS3314).
