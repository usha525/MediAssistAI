import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import ResearchAssistant from './components/ResearchAssistant';
import PaperAnalyzer from './components/PaperAnalyzer';
import StudyPlanner from './components/StudyPlanner';
import InnovationLab from './components/InnovationLab';
import ScienceNews from './components/ScienceNews';
import AskAI from './components/AskAI';
import ScienceQuiz from './components/ScienceQuiz';
import Login from './components/Login';
import Register from './components/Register';

const NAV = [
  { to: '/',          icon: '📊', label: 'Dashboard Overview',  section: 'overview' },
  { to: '/chat',      icon: '💬', label: 'Ask AI Agents',       section: 'overview' },
  { to: '/research',  icon: '🔬', label: 'Research Assistant',  section: 'tools' },
  { to: '/paper',     icon: '📑', label: 'Paper Analyzer',      section: 'tools' },
  { to: '/planner',   icon: '📅', label: 'Study Planner',       section: 'tools' },
  { to: '/innovation',icon: '🚀', label: 'Innovation Lab',      section: 'tools' },
  { to: '/news',      icon: '📰', label: 'Science News',        section: 'tools' },
  { to: '/quiz',      icon: '🧠', label: 'Science Q&A Hub',     section: 'tools' },
];

const PAGE_TITLES = {
  '/':          'Ecosystem Dashboard',
  '/chat':      'AI Science Specialist Agents',
  '/research':  'AI Research Assistant',
  '/paper':     'Research Paper Assistant',
  '/planner':   'AI Study Planner',
  '/innovation':'Innovation Lab & Notebook',
  '/news':      'Science News Analyzer',
  '/quiz':      'Science Q&A Knowledge Hub',
};

function Sidebar({ backendStatus }) {
  const { pathname } = useLocation();
  const overview = NAV.filter(n => n.section === 'overview');
  const tools    = NAV.filter(n => n.section === 'tools');

  const linkCls = (to) =>
    pathname === to
      ? 'flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-indigo-400 bg-indigo-500/10 border-l-[3px] border-primary transition-all'
      : 'flex items-center gap-3 px-5 py-2.5 text-sm text-slate-400 hover:text-slate-100 hover:bg-white/5 border-l-[3px] border-transparent transition-all';

  return (
    <aside className="w-60 shrink-0 h-screen bg-panel border-r border-border flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-base shadow-lg shadow-primary/30">
          🪐
        </div>
        <div>
          <p className="font-bold text-slate-100 text-sm leading-tight">AI ScienceVerse</p>
          <p className="text-[10px] text-slate-500 tracking-wider">Research · Learn · Innovate</p>
        </div>
      </div>

      {/* Backend status pill */}
      <div className="px-5 pt-4">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[11px] font-semibold ${
          backendStatus === 'online'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : backendStatus === 'offline'
            ? 'bg-red-500/10 border-red-500/20 text-red-400'
            : 'bg-slate-800 border-border text-slate-500'
        }`}>
          <span className={`w-2 h-2 rounded-full shrink-0 ${
            backendStatus === 'online'  ? 'bg-emerald-500 animate-pulse' :
            backendStatus === 'offline' ? 'bg-red-500' : 'bg-slate-600 animate-pulse'
          }`} />
          {backendStatus === 'online'  ? 'Science Core Online' :
           backendStatus === 'offline' ? 'Core Offline'   : 'Connecting Core…'}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <p className="px-5 mb-1 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Overview</p>
        {overview.map(({ to, icon, label }) => (
          <Link key={to} to={to} className={linkCls(to)}>
            <span className="text-base">{icon}</span>
            <span>{label}</span>
          </Link>
        ))}

        <p className="px-5 mt-5 mb-1 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Science Tools</p>
        {tools.map(({ to, icon, label }) => (
          <Link key={to} to={to} className={linkCls(to)}>
            <span className="text-base">{icon}</span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* Brand Disclaimer */}
      <div className="mx-3 mb-3 p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-[11px] text-indigo-300 leading-relaxed">
        <strong className="block text-indigo-200 mb-0.5">🪐 Science Ecosystem</strong>
        Autonomous agent platform for research, curricula planning, and technology models.
      </div>

      {/* Footer / Profile */}
      <div className="px-4 py-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
            {localStorage.getItem('auth_name') ? localStorage.getItem('auth_name').charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-200 truncate">
              {localStorage.getItem('auth_name') || 'Researcher'}
            </p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wide">Developer Access</p>
          </div>
        </div>
        <button 
          onClick={() => {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_name');
            window.location.href = '/login';
          }}
          className="text-xs text-slate-500 hover:text-red-400 p-1.5 rounded hover:bg-red-500/10 transition-colors"
          title="Sign Out"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
        </button>
      </div>
    </aside>
  );
}

function TopBar() {
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || 'AI ScienceVerse';

  return (
    <header className="h-14 shrink-0 bg-panel border-b border-border flex items-center justify-between px-6">
      <h2 className="text-base font-semibold text-slate-200 tracking-tight">{title}</h2>
      <Link
        to="/chat"
        className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-xs font-bold rounded-lg transition-all"
      >
        🤖 Cooperative Session
      </Link>
    </header>
  );
}

export default function App() {
  const [backendStatus, setBackendStatus] = useState('checking');
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const name = localStorage.getItem('auth_name');
    if (token && name) {
      setAuth({ token, name });
    }
  }, []);

  useEffect(() => {
    let timerId;
    let interval = 30000;

    const check = async () => {
      const urls = ['http://localhost:5000/', 'http://127.0.0.1:5000/'];
      let online = false;
      for (const url of urls) {
        try {
          const r = await fetch(url, { signal: AbortSignal.timeout(4000) });
          if (r.ok) { online = true; break; }
        } catch { /* try next */ }
      }
      setBackendStatus(online ? 'online' : 'offline');
      interval = online ? 60000 : 15000;
      timerId = setTimeout(check, interval);
    };

    timerId = setTimeout(check, 1000);
    return () => clearTimeout(timerId);
  }, []);

  return (
    <Router>
      <div className="h-screen w-screen flex bg-background text-slate-200 overflow-hidden">
        {auth ? (
          <>
            <Sidebar backendStatus={backendStatus} />
            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
              <TopBar />
              <main className="flex-1 overflow-y-auto">
                <div className="max-w-6xl mx-auto p-6 h-full">
                  <Routes>
                    <Route path="/"          element={<Dashboard />} />
                    <Route path="/chat"      element={<AskAI backendStatus={backendStatus} />} />
                    <Route path="/research"  element={<ResearchAssistant />} />
                    <Route path="/paper"     element={<PaperAnalyzer />} />
                    <Route path="/planner"   element={<StudyPlanner />} />
                    <Route path="/innovation"element={<InnovationLab />} />
                    <Route path="/news"      element={<ScienceNews />} />
                    <Route path="/quiz"      element={<ScienceQuiz />} />
                    <Route path="*"          element={<Navigate to="/" replace />} />
                  </Routes>
                </div>
              </main>
            </div>
          </>
        ) : (
          <Routes>
            <Route path="/login"    element={<Login setAuth={setAuth} />} />
            <Route path="/register" element={<Register setAuth={setAuth} />} />
            <Route path="*"         element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </div>
    </Router>
  );
}
