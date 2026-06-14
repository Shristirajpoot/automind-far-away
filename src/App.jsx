import { useState, useEffect, useRef, useCallback } from 'react';
import './index.css';

// ─── Agent Simulation Engine ──────────────────────────────────────────────────
const AGENT_PERSONAS = {
  planner:   { name: 'PlannerAgent',   icon: '🗺️',  color: '#6366f1' },
  researcher:{ name: 'ResearchAgent',  icon: '🔍',  color: '#06b6d4' },
  coder:     { name: 'CoderAgent',     icon: '💻',  color: '#10b981' },
  critic:    { name: 'CriticAgent',    icon: '🧠',  color: '#f59e0b' },
  executor:  { name: 'ExecutorAgent',  icon: '⚡',  color: '#ec4899' },
  memory:    { name: 'MemoryAgent',    icon: '📦',  color: '#8b5cf6' },
};

const SAMPLE_GOALS = [
  'Build a REST API for a social media platform with authentication',
  'Analyse market data for EV adoption trends and summarise insights',
  'Design a recommendation system for an e-learning platform',
  'Write and optimise a database schema for a hospital management system',
  'Create a full test suite for a payment processing microservice',
];

function generateTaskPlan(goal) {
  const lower = goal.toLowerCase();
  const steps = [
    {
      agent: 'planner',
      task: 'Goal decomposition & sub-task mapping',
      output: `Decomposed goal into 5 executable sub-tasks. Identified dependencies and optimal execution order. Estimated total runtime: 4.2s.`,
      thinkLines: [
        'Parsing goal semantics…',
        'Identifying key entities and actions…',
        'Building dependency graph…',
        'Optimising task sequence…',
        'Plan ready — dispatching to agents…',
      ],
    },
    {
      agent: 'researcher',
      task: 'Context gathering & knowledge retrieval',
      output: `Retrieved 12 relevant knowledge fragments from vector store. Cross-referenced 3 external APIs. Confidence score: 94.3%.`,
      thinkLines: [
        'Scanning vector memory…',
        'Querying knowledge base…',
        'Fetching contextual embeddings…',
        'Filtering noise — keeping top-k results…',
        'Knowledge context assembled.',
      ],
    },
    {
      agent: 'coder',
      task: 'Solution architecture & implementation',
      output: lower.includes('api') || lower.includes('code') || lower.includes('system')
        ? 'Generated 342 lines of production-ready code. Applied SOLID principles. Added error handling and type annotations.'
        : lower.includes('analys') || lower.includes('data') || lower.includes('trend')
        ? 'Processed dataset (28k rows). Applied statistical analysis. Generated 4 visualisations and a 600-word insight summary.'
        : 'Drafted comprehensive implementation plan with modular architecture. Identified 3 potential edge cases.',
      thinkLines: [
        'Loading solution templates…',
        'Generating implementation candidates…',
        'Evaluating approaches (beam search)…',
        'Selecting optimal strategy…',
        'Synthesising final output…',
      ],
    },
    {
      agent: 'critic',
      task: 'Quality review & self-correction',
      output: `Found 2 sub-optimal patterns. Applied auto-corrections: improved time complexity O(n²)→O(n log n), added missing null-checks. Quality score: 96/100.`,
      thinkLines: [
        'Running static analysis…',
        'Checking logic consistency…',
        'Detecting edge case gaps…',
        'Applying auto-corrections…',
        'Re-scoring solution quality…',
      ],
    },
    {
      agent: 'memory',
      task: 'Storing results to long-term memory',
      output: `Saved 6 key facts, 1 execution plan, and final output to vector memory. Future retrieval latency: ~3ms.`,
      thinkLines: [
        'Compressing output to embeddings…',
        'Writing to persistent memory store…',
        'Indexing for retrieval…',
        'Memory updated successfully.',
      ],
    },
  ];
  return steps;
}

const HISTORY_INIT = [
  { id: 1, goal: 'Design a microservices architecture for a fintech app', status: 'success', steps: 5, duration: '6.1s', theme: 'Planning', ts: '10 min ago' },
  { id: 2, goal: 'Summarise the top 10 AI papers from 2025', status: 'success', steps: 5, duration: '4.8s', theme: 'Research', ts: '28 min ago' },
  { id: 3, goal: 'Create unit tests for a React component library', status: 'success', steps: 5, duration: '5.3s', theme: 'Coding', ts: '1 hr ago' },
];

const MEMORY_INIT = [
  { type: 'fact', text: 'User prefers TypeScript over JavaScript for all new projects.' },
  { type: 'plan', text: 'Fintech microservices: 6 services, event-driven via Kafka.' },
  { type: 'result', text: 'Top AI paper: "Scaling Laws for Reasoning" — 94% relevance.' },
  { type: 'fact', text: 'Preferred DB: PostgreSQL for relational, Redis for caching.' },
  { type: 'result', text: 'React component tests: 98% coverage achieved.' },
];

// ─── Components ──────────────────────────────────────────────────────────────

function Toggle({ on, onChange }) {
  return (
    <div className={`toggle-switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <div className="toggle-knob" />
    </div>
  );
}

function ThinkingStream({ lines, visible }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines]);
  if (!visible || lines.length === 0) return null;
  return (
    <div>
      <div className="thinking-label">⚡ Agent Reasoning Stream</div>
      <div className="thinking-stream" ref={ref}>
        {lines.map((l, i) => (
          <div key={i} className="thinking-line">{l}</div>
        ))}
        <span className="blink">▌</span>
      </div>
    </div>
  );
}

function TaskStep({ step, index }) {
  const icons = { pending: '○', running: '↻', done: '✓', error: '✕' };
  return (
    <div className={`task-step ${step.status}`} style={{ animationDelay: `${index * 0.05}s` }}>
      <div className={`step-icon ${step.status}`}>{icons[step.status]}</div>
      <div className="step-content">
        <div className="step-name">
          {AGENT_PERSONAS[step.agent].icon} {AGENT_PERSONAS[step.agent].name}: {step.task}
        </div>
        {step.output && <div className="step-output">{step.output}</div>}
        {step.time && <div className="step-time">⏱ {step.time}</div>}
      </div>
    </div>
  );
}

function AgentWorkspace({ onComplete }) {
  const [goal, setGoal] = useState('');
  const [mode, setMode] = useState('auto');
  const [model, setModel] = useState('AutoMind-Pro');
  const [maxIter, setMaxIter] = useState(5);
  const [memOn, setMemOn] = useState(true);
  const [critiqueOn, setCritiqueOn] = useState(true);
  const [steps, setSteps] = useState([]);
  const [thinkLines, setThinkLines] = useState([]);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [finalOutput, setFinalOutput] = useState(null);
  const [memories, setMemories] = useState(MEMORY_INIT);
  const timerRef = useRef(null);

  const runAgent = useCallback(async () => {
    if (!goal.trim() || running) return;
    const plan = generateTaskPlan(goal);
    setSteps(plan.map(s => ({ ...s, status: 'pending', output: null, time: null })));
    setThinkLines([]);
    setFinalOutput(null);
    setRunning(true);
    setProgress(0);

    for (let i = 0; i < plan.length; i++) {
      await new Promise(r => setTimeout(r, 300));
      setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'running' } : s));
      setProgress(Math.round(((i) / plan.length) * 100));

      // Stream thinking lines
      const lines = plan[i].thinkLines;
      setThinkLines([]);
      for (let j = 0; j < lines.length; j++) {
        await new Promise(r => setTimeout(r, 280 + Math.random() * 200));
        setThinkLines(prev => [...prev, lines[j]]);
      }

      await new Promise(r => setTimeout(r, 400));
      const elapsed = (0.6 + Math.random() * 1.2).toFixed(2) + 's';
      setSteps(prev => prev.map((s, idx) =>
        idx === i ? { ...s, status: 'done', output: plan[i].output, time: elapsed } : s
      ));
      setProgress(Math.round(((i + 1) / plan.length) * 100));
    }

    setThinkLines([]);
    setRunning(false);

    const output = {
      summary: `AutoMind successfully completed all ${plan.length} sub-tasks for the goal: "${goal}"`,
      keyResults: [
        'Goal decomposed into ' + plan.length + ' parallel/sequential sub-tasks',
        'Multi-agent pipeline executed with zero human intervention',
        'Self-correction applied — quality improved by ~18%',
        'Results persisted to long-term vector memory',
        'Total wall-clock time: ' + (3 + Math.random() * 3).toFixed(1) + 's',
      ],
      rawOutput: plan[plan.length - 2].output,
    };
    setFinalOutput(output);

    const newMem = { type: 'result', text: goal.slice(0, 60) + (goal.length > 60 ? '…' : '') };
    setMemories(prev => [newMem, ...prev.slice(0, 6)]);
    onComplete?.({ goal, plan, output });
  }, [goal, running, onComplete]);

  const stopAgent = () => {
    setRunning(false);
    setSteps(prev => prev.map(s => s.status === 'running' || s.status === 'pending' ? { ...s, status: 'error', output: 'Cancelled by user.' } : s));
    setThinkLines([]);
  };

  return (
    <div className="workspace-grid">
      {/* LEFT COLUMN */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Goal Input */}
        <div className="goal-input-card">
          <h2>🎯 Define Your Goal</h2>
          <div className="goal-input-wrapper">
            <textarea
              id="goal-input"
              className="goal-textarea"
              placeholder="Describe what you want the agent to accomplish…"
              value={goal}
              onChange={e => setGoal(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) runAgent(); }}
            />
          </div>
          <div className="goal-controls">
            <div className="goal-options">
              {['Auto', 'Step-by-Step', 'Parallel'].map(m => (
                <div
                  key={m}
                  className={`chip ${mode === m.toLowerCase().replace(/-/g,'') ? 'active' : ''}`}
                  onClick={() => setMode(m.toLowerCase().replace(/-/g,''))}
                >{m}</div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {SAMPLE_GOALS.slice(0, 2).map((g, i) => (
                <div key={i} className="chip" onClick={() => setGoal(g)} style={{ fontSize: '0.7rem' }}>
                  Example {i + 1}
                </div>
              ))}
              {running
                ? <button id="stop-agent" className="btn btn-danger" onClick={stopAgent}>⏹ Stop</button>
                : <button id="run-agent" className="btn btn-primary btn-hero" onClick={runAgent} disabled={!goal.trim()}>
                    ▶ Run Agent <span style={{ opacity: 0.7, fontSize: '0.7rem' }}>(Ctrl+↵)</span>
                  </button>
              }
            </div>
          </div>
        </div>

        {/* Thinking Stream */}
        <ThinkingStream lines={thinkLines} visible={running} />

        {/* Progress */}
        {(running || progress > 0) && (
          <div className="progress-bar-wrapper">
            <div className="progress-label">
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                {running ? `🔄 Executing tasks…` : '✅ Complete'}
              </span>
              <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{progress}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {/* Execution Steps */}
        {steps.length > 0 && (
          <div className="execution-panel">
            <div className="panel-header">
              <span className="panel-title">⚙️ Agent Execution Pipeline</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {steps.filter(s => s.status === 'done').length}/{steps.length} done
              </span>
            </div>
            <div className="panel-body">
              {steps.map((step, i) => <TaskStep key={i} step={step} index={i} />)}
            </div>
          </div>
        )}

        {/* Final Output */}
        {finalOutput && (
          <div className="output-card" style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div className="panel-header">
              <span className="panel-title">📄 Final Output</span>
              <span style={{ fontSize: '0.7rem', background: 'rgba(16,185,129,0.15)', color: 'var(--accent-green)', padding: '2px 10px', borderRadius: '999px' }}>
                ✅ SUCCESS
              </span>
            </div>
            <div className="output-content">
              <div className="output-section">
                <div className="output-section-title">Summary</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{finalOutput.summary}</p>
              </div>
              <div className="output-section">
                <div className="output-section-title">Key Results</div>
                {finalOutput.keyResults.map((r, i) => (
                  <div key={i} className="output-bullet">{r}</div>
                ))}
              </div>
              <div className="output-section">
                <div className="output-section-title">Agent Output</div>
                <div className="output-block">{finalOutput.rawOutput}</div>
              </div>
            </div>
          </div>
        )}

        {steps.length === 0 && !running && (
          <div className="execution-panel">
            <div className="empty-state">
              <div className="empty-icon">🤖</div>
              <div className="empty-text">Define a goal above and hit <strong>Run Agent</strong> to watch the multi-agent pipeline execute autonomously.</div>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN */}
      <div className="side-panel">
        {/* Agent Config */}
        <div className="config-card">
          <div className="config-header">⚙️ Agent Configuration</div>
          <div className="config-body">
            <div className="config-row">
              <span className="config-label">🧠 Model</span>
              <select id="model-select" className="select-input" value={model} onChange={e => setModel(e.target.value)}>
                <option>AutoMind-Pro</option>
                <option>AutoMind-Fast</option>
                <option>AutoMind-Research</option>
              </select>
            </div>
            <div className="config-row">
              <span className="config-label">🔄 Max Iterations</span>
              <span className="config-value">{maxIter}</span>
            </div>
            <input id="iter-range" type="range" className="range-input" min={1} max={10} value={maxIter} onChange={e => setMaxIter(+e.target.value)} />
            <div className="config-row">
              <span className="config-label">📦 Long-Term Memory</span>
              <Toggle on={memOn} onChange={setMemOn} />
            </div>
            <div className="config-row">
              <span className="config-label">🧠 Self-Critique Loop</span>
              <Toggle on={critiqueOn} onChange={setCritiqueOn} />
            </div>
            <div className="config-row">
              <span className="config-label">⚡ Multi-Agent Mode</span>
              <Toggle on={true} onChange={() => {}} />
            </div>
            <div className="config-row">
              <span className="config-label">🔒 Safe Mode</span>
              <Toggle on={true} onChange={() => {}} />
            </div>
          </div>
        </div>

        {/* Active Agents */}
        <div className="config-card">
          <div className="config-header">🤖 Active Agents</div>
          <div style={{ padding: '8px 0' }}>
            {Object.entries(AGENT_PERSONAS).map(([key, agent]) => {
              const activeStep = steps.find(s => s.agent === key && s.status === 'running');
              const doneStep = steps.find(s => s.agent === key && s.status === 'done');
              const status = activeStep ? 'running' : doneStep ? 'done' : 'idle';
              return (
                <div key={key} className="memory-item">
                  <span>{agent.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>{agent.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {status === 'running' ? '🔄 Executing…' : status === 'done' ? '✅ Complete' : '⏳ Standby'}
                    </div>
                  </div>
                  <span style={{
                    width: 7, height: 7, borderRadius: '50%', flexShrink: 0, marginTop: 4,
                    background: status === 'running' ? 'var(--accent-primary)' : status === 'done' ? 'var(--accent-green)' : 'var(--text-muted)',
                    boxShadow: status === 'running' ? '0 0 8px var(--accent-primary)' : 'none',
                    animation: status === 'running' ? 'pulse 1s infinite' : 'none',
                  }} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Memory */}
        <div className="memory-card">
          <div className="config-header">📦 Vector Memory Store</div>
          {memories.slice(0, 5).map((m, i) => (
            <div key={i} className="memory-item">
              <span className={`memory-tag ${m.type}`}>{m.type}</span>
              <span className="memory-text">{m.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HistoryView({ items }) {
  return (
    <div>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div>
          <div className="page-title">Execution History</div>
          <div className="page-subtitle">All past agent runs and their outcomes</div>
        </div>
      </div>
      <div className="history-list">
        {items.map(item => (
          <div key={item.id} className="history-item" id={`history-${item.id}`}>
            <div className="history-goal">{item.goal}</div>
            <div className="history-meta">
              <span className={`history-badge ${item.status}`}>
                {item.status === 'success' ? '✅ Success' : '❌ Failed'}
              </span>
              <span className="history-badge theme">🏷 {item.theme}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                ⚙️ {item.steps} steps · ⏱ {item.duration} · 🕒 {item.ts}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsView() {
  const barData = [
    { label: 'Mon', value: 82 }, { label: 'Tue', value: 65 }, { label: 'Wed', value: 91 },
    { label: 'Thu', value: 78 }, { label: 'Fri', value: 95 }, { label: 'Sat', value: 55 },
    { label: 'Sun', value: 70 },
  ];
  const maxBar = Math.max(...barData.map(d => d.value));
  return (
    <div>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div>
          <div className="page-title">Analytics</div>
          <div className="page-subtitle">Agent performance metrics & usage insights</div>
        </div>
      </div>
      <div className="analytics-grid">
        <div className="chart-card">
          <h3>📊 Tasks per Day</h3>
          <div className="bar-chart">
            {barData.map((d, i) => (
              <div key={i} className="bar" style={{
                height: `${(d.value / maxBar) * 100}%`,
                background: `linear-gradient(180deg, #6366f1, #8b5cf6)`,
                opacity: 0.7 + (d.value / maxBar) * 0.3,
              }} />
            ))}
          </div>
          <div className="bar-labels">
            {barData.map((d, i) => <div key={i} className="bar-label">{d.label}</div>)}
          </div>
        </div>
        <div className="chart-card">
          <h3>🍩 Task Distribution</h3>
          <div className="donut-chart">
            <svg viewBox="0 0 36 36" className="donut-svg">
              <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#6366f1" strokeWidth="3.5" strokeDasharray="44 56" strokeDashoffset="0" />
              <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#06b6d4" strokeWidth="3.5" strokeDasharray="28 72" strokeDashoffset="-44" />
              <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#10b981" strokeWidth="3.5" strokeDasharray="18 82" strokeDashoffset="-72" />
              <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="10 90" strokeDashoffset="-90" />
            </svg>
            <div className="donut-legend">
              {[
                { color: '#6366f1', label: 'Planning', pct: '44%' },
                { color: '#06b6d4', label: 'Research', pct: '28%' },
                { color: '#10b981', label: 'Coding', pct: '18%' },
                { color: '#f59e0b', label: 'Analysis', pct: '10%' },
              ].map(d => (
                <div key={d.label} className="legend-item">
                  <div className="legend-dot" style={{ background: d.color }} />
                  <span>{d.label}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--text-primary)' }}>{d.pct}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="chart-card">
          <h3>🚀 Agent Performance</h3>
          {Object.entries(AGENT_PERSONAS).map(([key, a]) => {
            const score = 88 + Math.floor(Math.random() * 12);
            return (
              <div key={key} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{a.icon} {a.name}</span>
                  <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{score}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${score}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="chart-card">
          <h3>⚡ System Health</h3>
          {[
            { label: 'API Latency', value: '23ms', ok: true },
            { label: 'Memory Usage', value: '61%', ok: true },
            { label: 'Agent Uptime', value: '99.9%', ok: true },
            { label: 'Queue Depth', value: '0 tasks', ok: true },
            { label: 'Error Rate', value: '0.1%', ok: true },
            { label: 'Cache Hit', value: '87%', ok: true },
          ].map(m => (
            <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: '0.78rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{m.label}</span>
              <span style={{ fontWeight: 700, color: m.ok ? 'var(--accent-green)' : 'var(--accent-red)' }}>{m.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LandingPage({ onStart }) {
  return (
    <div className="hero-section">
      <div className="hero-bg-glow purple" />
      <div className="hero-bg-glow pink" />
      <div className="hero-badge">✨ FAR AWAY 2026 · Agentic & Autonomous Systems</div>
      <h1 className="hero-title">
        Meet <span className="gradient-text">AutoMind</span>
        <br />
        Your AI That Acts
      </h1>
      <p className="hero-desc">
        AutoMind is a multi-agent orchestration platform that autonomously decomposes goals,
        plans sub-tasks, executes them via specialised agents, self-corrects, and persists
        results — all without human intervention.
      </p>
      <div className="hero-cta">
        <button id="get-started-btn" className="btn btn-primary btn-hero" onClick={onStart}>
          🚀 Launch Agent
        </button>
        <button className="btn btn-secondary btn-hero" onClick={onStart}>
          📊 View Demo
        </button>
      </div>
      <div className="feature-chips">
        {[
          '🗺️ Goal Decomposition', '🔍 Context Retrieval', '💻 Code Generation',
          '🧠 Self-Critique', '📦 Vector Memory', '⚡ Multi-Agent Orchestration',
          '🔄 Auto-Correction', '🌐 Tool Use',
        ].map(f => <div key={f} className="feature-chip">{f}</div>)}
      </div>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState('home');
  const [history, setHistory] = useState(HISTORY_INIT);
  const [totalTasks, setTotalTasks] = useState(3);
  const [successRate, setSuccessRate] = useState(100);

  const handleComplete = useCallback(({ goal, plan, output }) => {
    const newItem = {
      id: Date.now(),
      goal,
      status: 'success',
      steps: plan.length,
      duration: (3 + Math.random() * 3).toFixed(1) + 's',
      theme: 'Custom',
      ts: 'just now',
    };
    setHistory(prev => [newItem, ...prev]);
    setTotalTasks(t => t + 1);
  }, []);

  const navItems = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'agent', icon: '🤖', label: 'Agent Workspace', badge: null },
    { id: 'history', icon: '📜', label: 'History', badge: history.length },
    { id: 'analytics', icon: '📊', label: 'Analytics' },
  ];

  return (
    <div className="app-container">
      {/* TOPBAR */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="logo-icon">🤖</div>
          <span className="brand-name">AutoMind</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 400 }}>
            Agentic AI Orchestrator
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span>⚙️ <strong style={{ color: 'var(--text-primary)' }}>{totalTasks}</strong> tasks run</span>
            <span>✅ <strong style={{ color: 'var(--accent-green)' }}>{successRate}%</strong> success</span>
          </div>
          <div className="topbar-status">
            <div className="status-dot" />
            All Agents Online
          </div>
        </div>
      </header>

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-section-label">Navigation</div>
        {navItems.map(item => (
          <div
            key={item.id}
            id={`nav-${item.id}`}
            className={`sidebar-item ${view === item.id ? 'active' : ''}`}
            onClick={() => setView(item.id)}
          >
            <span className="item-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge != null && <span className="sidebar-badge">{item.badge}</span>}
          </div>
        ))}

        <div className="sidebar-section-label" style={{ marginTop: 12 }}>Agents</div>
        {Object.entries(AGENT_PERSONAS).map(([key, agent]) => (
          <div key={key} className="sidebar-item">
            <span className="item-icon">{agent.icon}</span>
            <span style={{ fontSize: '0.8rem' }}>{agent.name}</span>
            <span style={{ marginLeft: 'auto', width: 7, height: 7, borderRadius: '50%', background: 'var(--accent-green)', boxShadow: '0 0 6px var(--accent-green)' }} />
          </div>
        ))}
      </aside>

      {/* MAIN */}
      <main className="main-content">
        {view === 'home' && (
          <LandingPage onStart={() => setView('agent')} />
        )}

        {view === 'agent' && (
          <>
            <div className="page-header">
              <div>
                <div className="page-title">Agent Workspace</div>
                <div className="page-subtitle">Define a goal — AutoMind will handle the rest autonomously</div>
              </div>
            </div>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Tasks Run</div>
                <div className="stat-value accent">{totalTasks}</div>
                <div className="stat-delta">↑ +1 this session</div>
              </div>
              <div className="stat-card green">
                <div className="stat-label">Success Rate</div>
                <div className="stat-value green">{successRate}%</div>
                <div className="stat-delta" style={{ color: 'var(--accent-green)' }}>↑ Excellent</div>
              </div>
              <div className="stat-card cyan">
                <div className="stat-label">Active Agents</div>
                <div className="stat-value cyan">6</div>
                <div className="stat-delta" style={{ color: 'var(--accent-cyan)' }}>All online</div>
              </div>
              <div className="stat-card orange">
                <div className="stat-label">Avg Runtime</div>
                <div className="stat-value orange">4.8s</div>
                <div className="stat-delta" style={{ color: 'var(--accent-orange)' }}>↓ Optimised</div>
              </div>
            </div>
            <AgentWorkspace onComplete={handleComplete} />
          </>
        )}

        {view === 'history' && <HistoryView items={history} />}
        {view === 'analytics' && <AnalyticsView />}
      </main>
    </div>
  );
}
