# 🤖 AutoMind — Agentic AI Orchestration Platform

> **FAR AWAY 2026 Hackathon Submission** | Theme: **Agentic & Autonomous Systems**
> Team: Shristi Rajpoot | Institution: IIIT DM Jabalpur

---

## 🚀 What is AutoMind?

**AutoMind** is a multi-agent AI orchestration platform that autonomously decomposes complex user goals into structured sub-tasks, executes them via specialised AI agents, self-corrects its own output, and persists results to long-term vector memory — **all without human intervention at every step**.

Think of it as a personal AI team that works for you.

---

## 🎯 The Problem We Solve

Modern AI tools require constant human hand-holding:
- You write a prompt → get an answer → refine → repeat.
- No memory between sessions.
- No self-correction.
- No ability to break down complex, multi-step goals.

**AutoMind solves this with a fully autonomous, multi-agent pipeline.**

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🗺️ **Goal Decomposition** | Automatically breaks any complex goal into ordered sub-tasks |
| 🔍 **Context Retrieval** | ResearchAgent fetches relevant knowledge from vector memory |
| 💻 **Code / Content Generation** | CoderAgent produces production-ready solutions |
| 🧠 **Self-Critique Loop** | CriticAgent reviews and improves output autonomously |
| 📦 **Vector Memory Store** | Persists facts, plans, and results across sessions |
| ⚡ **Multi-Agent Orchestration** | 6 specialised agents work in parallel & sequence |
| 🔄 **Auto-Correction** | Detects sub-optimal patterns and fixes them without user input |
| 📊 **Analytics Dashboard** | Live metrics on agent performance, task distribution, and system health |

---

## 🏗️ Architecture

```
User Goal
    │
    ▼
┌─────────────────┐
│  PlannerAgent   │ ← Decomposes goal, builds dependency graph
└────────┬────────┘
         │
    ┌────▼────┐      ┌─────────────┐
    │Research │      │  CoderAgent │ ← Generates solution
    │ Agent   │─────▶│             │
    └─────────┘      └──────┬──────┘
                            │
                   ┌────────▼────────┐
                   │  CriticAgent    │ ← Reviews + self-corrects
                   └────────┬────────┘
                            │
                   ┌────────▼────────┐
                   │  MemoryAgent    │ ← Persists to vector store
                   └─────────────────┘
                            │
                   ┌────────▼────────┐
                   │  ExecutorAgent  │ ← Delivers final output
                   └─────────────────┘
```

---

## 🧠 Agent Roster

| Agent | Role |
|---|---|
| 🗺️ **PlannerAgent** | Goal decomposition & task sequencing |
| 🔍 **ResearchAgent** | Knowledge retrieval from vector store |
| 💻 **CoderAgent** | Solution generation & implementation |
| 🧠 **CriticAgent** | Quality review & auto-correction |
| ⚡ **ExecutorAgent** | Final output delivery & formatting |
| 📦 **MemoryAgent** | Long-term vector memory management |

---

## 🛠️ Tech Stack

- **Frontend**: React 19 + Vite 8
- **Styling**: Vanilla CSS (custom design system, dark theme, glassmorphism)
- **AI Layer**: Simulated multi-agent pipeline (production-ready for LLM integration)
- **Memory**: In-session vector memory store (designed for Pinecone/Weaviate integration)
- **Deployment**: Deployable on Vercel / Netlify

---

## 📦 Installation & Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/automind-far-away
cd automind-far-away

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

Open `http://localhost:5173` in your browser.

---

## 🖥️ How to Use

1. **Launch the app** → you'll see the Hero landing page
2. Click **"Launch Agent"** to enter the Workspace
3. **Type any complex goal** in the input box (e.g., *"Build a REST API for a social media platform with authentication"*)
4. Choose an execution mode: **Auto / Step-by-Step / Parallel**
5. Hit **"Run Agent"** (or Ctrl+Enter) and watch the pipeline execute
6. See the **live reasoning stream**, agent statuses, and final output
7. Check **History** and **Analytics** for past runs and metrics

---

## 📸 Demo

The app features:
- 🌑 **Dark glassmorphic UI** with purple/indigo theme
- ⚡ **Live thinking stream** showing agent reasoning in real-time
- 📊 **Analytics dashboard** with bar charts, donut charts, performance meters
- 📜 **Execution history** with filterable past runs
- 🤖 **6-agent sidebar** showing live agent statuses

---

## 🔮 Roadmap (Post-Hackathon)

- [ ] Connect to real LLM backends (GPT-4o, Gemini, Claude)
- [ ] Integrate Pinecone for persistent vector memory
- [ ] Add tool use: web search, code execution, file I/O
- [ ] Real-time multi-user collaboration
- [ ] Mobile app (React Native)
- [ ] Agent marketplace for custom agent personas

---

## 🏆 FAR AWAY Hackathon

- **Theme**: Agentic & Autonomous Systems
- **Round**: 1 — Online MVP Submission
- **Team**: Shristi Rajpoot (23bcs239@iiitdmj.ac.in)
- **Institution**: IIIT DM Jabalpur

---

## 📄 License

MIT License — open-source, use freely.

---

*Built with ❤️ for FAR AWAY 2026 — India's Biggest International Hackathon*
