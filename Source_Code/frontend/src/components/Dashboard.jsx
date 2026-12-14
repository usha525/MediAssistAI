import React from 'react';
import { useNavigate } from 'react-router-dom';

const TOOLS = [
  {
    path: '/research',
    icon: '🔬',
    title: 'Research Assistant',
    desc: 'Input complex theories and receive segmented explanations across Beginner, Intermediate, and Advanced tiers.',
    tag: 'Analysis',
    tagColor: 'blue',
  },
  {
    path: '/paper',
    icon: '📑',
    title: 'Paper Analyzer',
    desc: 'Upload PDF papers or raw text to extract abstracts, contributions, methodology, results, and limitations.',
    tag: 'NLP AI',
    tagColor: 'purple',
  },
  {
    path: '/planner',
    icon: '📅',
    title: 'Study Planner',
    desc: 'Generate custom daily study schedules, weekly milestones, and test revision calendars for any scientific subject.',
    tag: 'Planning',
    tagColor: 'emerald',
  },
  {
    path: '/innovation',
    icon: '🚀',
    title: 'Innovation Lab',
    desc: 'Generate startup concepts, patent summaries, and academic proposals within major domains. Includes a Lab Notebook.',
    tag: 'Ideation',
    tagColor: 'amber',
  },
  {
    path: '/news',
    icon: '📰',
    title: 'Science News',
    desc: 'Paste scientific press releases to distill headlines, summaries, core tech, societal impacts, and predictions.',
    tag: 'Analyzer',
    tagColor: 'cyan',
  },
  {
    path: '/chat',
    icon: '💬',
    title: 'Ask AI Agents',
    desc: 'Chat with specific agent personas (Research, Learning, Planning) or trigger cooperative multi-agent discussions.',
    tag: 'Agents',
    tagColor: 'indigo',
  },
];

const STATS = [
  { icon: '🤖', label: 'Specialist Agents', value: '5 Active',   color: 'indigo'  },
  { icon: '📚', label: 'Knowledge Base',    value: 'Connected',  color: 'emerald' },
  { icon: '📓', label: 'Lab Notebook',      value: 'Persistent', color: 'cyan'    },
  { icon: '⚡', label: 'Core Engine',       value: 'Gemini',     color: 'purple'  },
];

const COLOR = {
  indigo:  { bg: 'bg-indigo-500/10',  border: 'border-indigo-500/20',  text: 'text-indigo-400',  lborder: 'border-l-indigo-500'  },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', lborder: 'border-l-emerald-500' },
  cyan:    { bg: 'bg-cyan-500/10',    border: 'border-cyan-500/20',    text: 'text-cyan-400',    lborder: 'border-l-cyan-500'    },
  purple:  { bg: 'bg-purple-500/10',  border: 'border-purple-500/20',  text: 'text-purple-400',  lborder: 'border-l-purple-500'  },
  blue:    { bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    text: 'text-blue-400',    lborder: 'border-l-blue-500'    },
  amber:   { bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   text: 'text-amber-400',   lborder: 'border-l-amber-500'   },
};

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8 pb-12">
      {/* Hero banner */}
      <div className="panel p-7 border-l-4 border-l-primary relative overflow-hidden bg-slate-900/50">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex flex-col md:flex-row items-start gap-5">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center text-3xl shrink-0">🪐</div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight mb-1">AI ScienceVerse</h1>
            <p className="text-slate-400 text-sm font-medium mb-3">
              "Transforming Curiosity into Discovery through Intelligent AI Agents"
            </p>
            <p className="text-slate-500 text-xs leading-relaxed max-w-3xl">
              An Autonomous Multi-Agent Scientific Research, Learning, and Innovation Platform. Deconstruct research papers, structure custom study curricula, generate startup models, and run collaborative multi-agent problem-solving sessions powered by Google Gemini.
            </p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STATS.map(({ icon, label, value, color }) => {
          const c = COLOR[color];
          return (
            <div key={label} className={`panel p-4 flex items-center gap-3 border-l-4 ${c.lborder}`}>
              <div className={`w-10 h-10 rounded-lg ${c.bg} border ${c.border} flex items-center justify-center text-lg shrink-0`}>
                {icon}
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">{label}</p>
                <p className={`text-sm font-bold ${c.text} leading-none`}>{value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tool grid */}
      <div className="panel p-5">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Core Ecosystem Modules</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS.map(({ path, icon, title, desc, tag, tagColor }) => {
            const c = COLOR[tagColor];
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="group text-left p-4 rounded-2xl border border-border hover:border-slate-600 hover:bg-white/[0.02] bg-slate-900/20 transition-all duration-150 flex gap-3"
              >
                <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform`}>
                  {icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-slate-200 text-sm">{title}</span>
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md ${c.bg} ${c.text} border ${c.border}`}>{tag}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Agent Architecture Diagram */}
      <div className="panel p-6">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">System Architecture Flows</p>
        
        <div className="flex flex-col items-center justify-center bg-slate-950/80 border border-border rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff03_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
          
          {/* User Node */}
          <div className="flex flex-col items-center z-10">
            <div className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl shadow-md text-xs font-bold text-slate-300 flex items-center gap-1.5 hover:scale-105 transition-transform">
              <span>👤</span> User Input
            </div>
            <div className="w-0.5 h-6 bg-gradient-to-b from-slate-700 to-indigo-500" />
          </div>

          {/* Ecosystem Core */}
          <div className="flex flex-col items-center z-10">
            <div className="bg-indigo-950/50 border border-indigo-500/30 px-6 py-2.5 rounded-2xl shadow-lg shadow-indigo-500/5 text-xs font-extrabold text-indigo-400 tracking-wider uppercase hover:border-indigo-500/60 transition-colors">
              🪐 AI ScienceVerse Dashboard Router
            </div>
            <div className="w-0.5 h-6 bg-indigo-500" />
          </div>

          {/* Agents Layer */}
          <div className="w-full flex flex-col md:flex-row justify-around items-center gap-4 z-10 relative">
            {/* Background horizontal connector line */}
            <div className="hidden md:block absolute top-[18px] left-[15%] right-[15%] h-0.5 bg-indigo-500/20 pointer-events-none -z-10" />

            {[
              { role: 'Research Agent', icon: '🔍', desc: 'Summary & citations' },
              { role: 'Learning Agent', icon: '🧠', desc: 'Analogies & clarity' },
              { role: 'Innovation Agent', icon: '🚀', desc: 'Idea structures' },
            ].map(agent => (
              <div key={agent.role} className="flex flex-col items-center max-w-[150px]">
                <div className="bg-slate-900 border border-border hover:border-indigo-500/40 p-2.5 rounded-xl shadow-sm text-center transition-all hover:scale-105">
                  <span className="text-base block mb-0.5">{agent.icon}</span>
                  <p className="text-[10px] font-bold text-slate-200 leading-none">{agent.role}</p>
                  <p className="text-[8px] text-slate-500 mt-1 leading-normal">{agent.desc}</p>
                </div>
                <div className="w-0.5 h-5 bg-indigo-500/30" />
              </div>
            ))}
          </div>

          {/* Sub-processors Layer */}
          <div className="w-full flex flex-col md:flex-row justify-around items-center gap-4 z-10">
            {[
              { role: 'Paper Analyzer', icon: '📑', desc: 'PDF / Text NLP' },
              { role: 'Study Planner', icon: '📅', desc: 'Timeline Checklists' },
              { role: 'Idea Generator', icon: '💡', desc: 'Problem & Score' },
            ].map(proc => (
              <div key={proc.role} className="flex flex-col items-center max-w-[150px]">
                <div className="bg-slate-900 border border-border p-2.5 rounded-xl text-center">
                  <span className="text-base block mb-0.5">{proc.icon}</span>
                  <p className="text-[10px] font-bold text-slate-200 leading-none">{proc.role}</p>
                  <p className="text-[8px] text-slate-500 mt-1 leading-normal">{proc.desc}</p>
                </div>
                <div className="w-0.5 h-5 bg-indigo-500/30" />
              </div>
            ))}
          </div>

          {/* Engine Node */}
          <div className="flex flex-col items-center z-10 w-full">
            <div className="flex items-center justify-center gap-2">
              <div className="w-20 h-0.5 bg-gradient-to-r from-transparent to-indigo-500/30" />
              <div className="bg-purple-950/40 border border-purple-500/30 px-5 py-2 rounded-xl text-xs font-bold text-purple-400 hover:scale-105 transition-transform flex items-center gap-1.5">
                <span>✨</span> Gemini LLM Core
              </div>
              <div className="w-20 h-0.5 bg-gradient-to-l from-transparent to-indigo-500/30" />
            </div>
            <div className="w-0.5 h-5 bg-purple-500/30" />
            
            <div className="bg-slate-900 border border-border px-4 py-1.5 rounded-xl text-[10px] text-slate-400 hover:text-slate-200">
              📊 Knowledge Engine DB (MongoDB/SQLite Cache)
            </div>
            <div className="w-0.5 h-5 bg-slate-700/50" />
            
            <div className="bg-emerald-950/40 border border-emerald-500/30 px-4 py-1.5 rounded-xl text-xs font-bold text-emerald-400">
              ✓ Output Synthesis Results
            </div>
          </div>
        </div>
      </div>

      {/* Future Roadmap panel */}
      <div className="panel p-6">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Development Horizon Roadmap</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              Phase 2: Sensory & Collaboration Integrations
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 uppercase">Voice</span>
                <p className="text-xs text-slate-400 leading-relaxed"><strong>Interactive Dictation:</strong> Support vocal prompts and spoken explanations for seamless hands-free scientific study.</p>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 uppercase">Sims</span>
                <p className="text-xs text-slate-400 leading-relaxed"><strong>Virtual Physics Simulations:</strong> Render standard mathematical constants and orbital mechanics interactively in 2D/3D visual canvases.</p>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 uppercase">Multi</span>
                <p className="text-xs text-slate-400 leading-relaxed"><strong>Multilingual Explainer:</strong> Localize science breakdowns into 12 core languages with accurate jargon translations.</p>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              Phase 3: Deep AI Personalization & IP Systems
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 uppercase">Avatar</span>
                <p className="text-xs text-slate-400 leading-relaxed"><strong>Personalized Avatar Tutor:</strong> Incorporate live talking avatars modeling historical scientific figures (e.g. Einstein, Curie) using advanced TTS/video sync.</p>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 uppercase">Patents</span>
                <p className="text-xs text-slate-400 leading-relaxed"><strong>Recommendation Engine:</strong> Scrape public patent APIs to evaluate generated Lab Notebook ideas against existing IP databases automatically.</p>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 uppercase">Citations</span>
                <p className="text-xs text-slate-400 leading-relaxed"><strong>Research Citation Generator:</strong> Automatically compile generated findings into BibTeX, APA, and IEEE formats with cross-verified Google Scholar references.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
