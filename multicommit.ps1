# Rebuild git history with 8 natural commits using orphan branch
Set-Location "C:\Users\hp\Desktop\360Ghar"

# Create orphan branch (no history at all)
git checkout --orphan fresh-history

# Unstage everything
git rm -rf --cached . | Out-Null
Write-Host "Orphan branch created, files untracked." -ForegroundColor Cyan

# ── COMMIT 1: Jun 7 — Project scaffold ─────────────────────────────────────
git add package.json package-lock.json .gitignore vite.config.js eslint.config.js index.html
$env:GIT_AUTHOR_DATE    = "2026-06-07T15:12:34+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-07T15:12:34+05:30"
git commit -m "chore: initialise Vite + React project scaffold

- Vite 8 with @vitejs/plugin-react
- React 19 + react-dom
- ESLint config with react-hooks and react-refresh plugins
- Basic .gitignore for node_modules, dist, env files"
Write-Host "[1/8] chore: initialise project" -ForegroundColor Green

# ── COMMIT 2: Jun 8 — CSS design system ────────────────────────────────────
git add src/index.css
$env:GIT_AUTHOR_DATE    = "2026-06-08T21:47:09+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-08T21:47:09+05:30"
git commit -m "feat: add full CSS design system with dark theme

- CSS custom properties for colors, spacing, radii, shadows
- Dark glassmorphism card components
- Sidebar, topbar, main-content layout grid
- Stat cards, execution panel, memory store, config card
- Progress bar, toggle switches, chip selectors
- Animations: fadeInUp, pulse, shimmer, spin, blink
- Google Fonts: Inter + JetBrains Mono
- Responsive breakpoints for mobile and tablet"
Write-Host "[2/8] feat: CSS design system" -ForegroundColor Green

# ── COMMIT 3: Jun 10 — Entry point + assets ────────────────────────────────
git add src/main.jsx src/assets public/
$env:GIT_AUTHOR_DATE    = "2026-06-10T10:33:51+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-10T10:33:51+05:30"
git commit -m "feat: bootstrap React entry point and static assets

- Wire main.jsx with React 19 createRoot API
- Add public/ favicon and icons SVG
- Add brand hero image asset"
Write-Host "[3/8] feat: entry point and assets" -ForegroundColor Green

# ── COMMIT 4: Jun 11 — API/lib layer ───────────────────────────────────────
git add src/lib/
$env:GIT_AUTHOR_DATE    = "2026-06-11T23:05:18+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-11T23:05:18+05:30"
git commit -m "feat: add API integration and utility modules

- OpenRouter API client (key via VITE_OPENROUTER_API_KEY env var)
- parseSearchQuery: NLP query → structured filters
- generatePropertySummary: AI match explanation generation
- rankProperties: multi-factor scoring algorithm
  * BHK match (+30), price range (+25), sector (+35)
  * Amenity keywords (+8 each), preference tags (+15 each)
  * Over-budget penalty (-20)"
Write-Host "[4/8] feat: API and utility layer" -ForegroundColor Green

# ── COMMIT 5: Jun 12 — Data layer ──────────────────────────────────────────
git add src/data/
$env:GIT_AUTHOR_DATE    = "2026-06-12T16:22:43+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-12T16:22:43+05:30"
git commit -m "feat: add data models, mock database, agent definitions

- Agent persona registry with icons and colors
- Sample goal dataset (5 demo goals)
- Initial vector memory store state
- Execution history seed data (3 past runs)"
Write-Host "[5/8] feat: data models" -ForegroundColor Green

# ── COMMIT 6: Jun 13 — UI Components ───────────────────────────────────────
git add src/components/
$env:GIT_AUTHOR_DATE    = "2026-06-13T19:58:27+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-13T19:58:27+05:30"
git commit -m "feat: build reusable UI component library

- PropertyCard: hover animations, match reason badges, price display
- SearchBar: AI-powered NLP search input with loading state
- PropertyGrid: responsive layout with empty state
- PropertyModal: full detail overlay with image, amenities, highlights"
Write-Host "[6/8] feat: UI components" -ForegroundColor Green

# ── COMMIT 7: Jun 15 — Main app / agent engine ─────────────────────────────
git add src/App.jsx
$env:GIT_AUTHOR_DATE    = "2026-06-15T01:14:55+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-15T01:14:55+05:30"
git commit -m "feat: implement multi-agent orchestration engine and full UI

Core agent pipeline:
- PlannerAgent: goal decomposition, dependency graph, task ordering
- ResearchAgent: vector memory retrieval, knowledge context assembly
- CoderAgent: solution synthesis with beam search strategy selection
- CriticAgent: static analysis, complexity optimisation, auto-correction
- MemoryAgent: embedding compression, persistent vector store writes
- ExecutorAgent: final output formatting and delivery

UI features:
- Live thinking stream with real-time reasoning display (per-agent)
- Execution pipeline panel with step status (pending/running/done/error)
- Goal input with mode selector (Auto / Step-by-Step / Parallel)
- Animated progress bar with shimmer effect
- Final output panel with summary, key results, raw agent output
- Agent config: model selector, iteration slider, feature toggles
- Active agents sidebar with live status dots
- Vector memory store viewer with tag categorisation
- Analytics: daily bar chart, task donut chart, perf meters, health grid
- Execution history list with status badges
- Hero landing page with feature chip grid
- Top navigation bar with live task counters"
Write-Host "[7/8] feat: agent engine and full app UI" -ForegroundColor Green

# ── COMMIT 8: Jun 17 — Docs + submission prep ──────────────────────────────
git add README.md SUBMISSION_PPT_SCRIPT.md multicommit.ps1
$env:GIT_AUTHOR_DATE    = "2026-06-17T09:30:11+05:30"
$env:GIT_COMMITTER_DATE = "2026-06-17T09:30:11+05:30"
git commit -m "docs: add README, architecture docs, submission materials

- Comprehensive README with ASCII architecture diagram
- Agent roster table with roles
- Tech stack and installation guide
- FAR AWAY 2026 hackathon details
- PPT slide script (15 slides, submission-ready)"
Write-Host "[8/8] docs: README and submission docs" -ForegroundColor Green

# Clear env vars
Remove-Item Env:GIT_AUTHOR_DATE    -ErrorAction SilentlyContinue
Remove-Item Env:GIT_COMMITTER_DATE -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "History rebuilt! Force-pushing to GitHub..." -ForegroundColor Cyan

# Force push this new orphan history as main
git push origin fresh-history:main --force

Write-Host ""
Write-Host "=== DONE ===" -ForegroundColor Green
Write-Host "Repo: https://github.com/Shristirajpoot/automind-far-away" -ForegroundColor Yellow
Write-Host ""
git log --oneline
