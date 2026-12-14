import React, { useState, useEffect } from 'react';
import MarkdownMessage from './MarkdownMessage';

export default function InnovationLab() {
  const [domain, setDomain] = useState('climate');
  const [ideaType, setIdeaType] = useState('startup');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [notebook, setNotebook] = useState([]);

  // Load saved ideas from local storage
  useEffect(() => {
    const saved = localStorage.getItem('scienceverse_notebook');
    if (saved) {
      try {
        setNotebook(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const saveToNotebook = () => {
    if (!result) return;
    // Prevent duplicate saves
    if (notebook.some(item => item.title === result.title)) {
      alert("This idea is already saved in your Lab Notebook!");
      return;
    }
    const updated = [{ ...result, domain, type: ideaType, id: Date.now() }, ...notebook];
    setNotebook(updated);
    localStorage.setItem('scienceverse_notebook', JSON.stringify(updated));
  };

  const deleteFromNotebook = (id) => {
    const updated = notebook.filter(item => item.id !== id);
    setNotebook(updated);
    localStorage.setItem('scienceverse_notebook', JSON.stringify(updated));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('http://localhost:5000/api/idea-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, type: ideaType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate innovation');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6 pb-12">
      {/* Configuration & Output Column */}
      <div className="flex-1 space-y-6">
        <div className="panel p-6">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <span>🚀</span> Innovation Lab & Idea Generator
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Choose a research domain and proposal category to generate technical startup concepts, patent outlines, or research directions.
          </p>

          <form onSubmit={handleGenerate} className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Scientific Domain
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="input text-slate-200"
                disabled={loading}
              >
                <option value="agriculture">Agriculture & Food Systems</option>
                <option value="healthcare">Healthcare & Biotech</option>
                <option value="climate">Climate & Carbon Capture</option>
                <option value="education">Education & Neuro-Learning</option>
                <option value="space">Space Technology & Astrobiology</option>
                <option value="energy">Renewable Energy & Fusion</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Idea Category
              </label>
              <select
                value={ideaType}
                onChange={(e) => setIdeaType(e.target.value)}
                className="input text-slate-200"
                disabled={loading}
              >
                <option value="startup">Startup Idea</option>
                <option value="patent">Patent Concept</option>
                <option value="research">Academic Research Proposal</option>
              </select>
            </div>

            <div className="md:col-span-2 flex justify-end mt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary py-2.5 px-6 shadow-lg shadow-primary/20 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating Innovation...
                  </>
                ) : (
                  <>
                    <span>💡</span> Generate Idea
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
            ⚠️ {error}
          </div>
        )}

        {result && (
          <div className="panel p-6 bg-slate-900 border-border space-y-6 animate-slide-up">
            {/* Header: Title and Innovation Score */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-border">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                  {domain} · {ideaType} Idea
                </span>
                <h3 className="text-xl font-bold text-slate-100 mt-1 leading-snug">{result.title}</h3>
              </div>

              {/* Progress Gauge */}
              <div className="flex items-center gap-3 bg-white/5 border border-border px-4 py-2 rounded-2xl shrink-0">
                <div className="relative w-12 h-12 flex items-center justify-center">
                  {/* Circle SVG */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      stroke="#1e293b"
                      strokeWidth="4"
                      fill="transparent"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      stroke="#6366f1"
                      strokeWidth="4"
                      fill="transparent"
                      strokeDasharray="125"
                      strokeDashoffset={125 - (125 * result.score) / 100}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <span className="absolute text-xs font-bold text-slate-200">{result.score}%</span>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Innovation</p>
                  <p className="text-xs font-bold text-indigo-400">Score Rating</p>
                </div>
              </div>
            </div>

            {/* Problem */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="text-red-400">•</span> The Challenge / Problem
              </h4>
              <div className="text-sm text-slate-300 leading-relaxed pr-2">
                <MarkdownMessage text={result.problem} />
              </div>
            </div>

            {/* Solution */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="text-emerald-400">•</span> Proposed Solution
              </h4>
              <div className="text-sm text-slate-300 leading-relaxed pr-2">
                <MarkdownMessage text={result.solution} />
              </div>
            </div>

            {/* Implementation Steps */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="text-cyan-400">•</span> Implementation Checklist
              </h4>
              <div className="text-sm text-slate-300 leading-relaxed pr-2">
                <MarkdownMessage text={result.steps} />
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <button
                onClick={saveToNotebook}
                className="btn-ghost text-xs px-4 py-2 hover:bg-indigo-500/10 hover:text-indigo-400 hover:border-indigo-500/30 flex items-center gap-1.5"
              >
                <span>💾</span> Save to Lab Notebook
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lab Notebook Sidebar */}
      <div className="w-full lg:w-80 shrink-0">
        <div className="panel p-5 h-full flex flex-col">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <span>📓</span> Lab Notebook ({notebook.length})
          </h3>

          {notebook.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-border rounded-2xl bg-white/[0.01]">
              <span className="text-3xl mb-2">✏️</span>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Your notebook is empty. Generate and save innovations to build your patent & startup catalog.
              </p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[500px] pr-1">
              {notebook.map((item) => (
                <div key={item.id} className="p-3.5 rounded-xl border border-border bg-slate-950 flex flex-col gap-2 relative group hover:border-slate-700 transition-all">
                  <div>
                    <span className="text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {item.type}
                    </span>
                    <h4 className="font-semibold text-slate-200 text-xs mt-1.5 pr-6 leading-snug">{item.title}</h4>
                    <p className="text-[10px] text-slate-500 capitalize mt-1">Domain: {item.domain}</p>
                  </div>

                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-border/50">
                    <span className="text-[10px] text-indigo-400 font-bold">Score: {item.score}%</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setResult(item)}
                        className="text-[10px] text-slate-400 hover:text-slate-200"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => deleteFromNotebook(item.id)}
                        className="text-[10px] text-red-500 hover:text-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
