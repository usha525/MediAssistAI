import React, { useState } from 'react';
import MarkdownMessage from './MarkdownMessage';

export default function ResearchAssistant() {
  const [concept, setConcept] = useState('');
  const [level, setLevel] = useState('intermediate');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('simple');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!concept.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('http://localhost:5000/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: concept, level }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate explanation');
      setResult(data);
      setActiveTab('simple');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'simple', label: '🟢 Simple Explanation', key: 'simple' },
    { id: 'technical', label: '🛠️ Technical Explanation', key: 'technical' },
    { id: 'applications', label: '🚀 Applications', key: 'applications' },
    { id: 'future', label: '🔮 Future Scope', key: 'future' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="panel p-6">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span>🔬</span> AI Research Assistant
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Explore scientific theories and mechanics. Select your explanation level to tailor the output.
        </p>

        <form onSubmit={handleSearch} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Scientific Subject or Question
            </label>
            <input
              type="text"
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="e.g. Quantum Computing, Photosynthesis, CRISPR, Dark Matter..."
              className="input text-base"
              disabled={loading}
              required
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2">
              {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${
                    level === lvl
                      ? 'bg-primary/20 border-primary text-primary'
                      : 'bg-slate-800 border-border text-slate-400 hover:text-slate-200'
                  }`}
                  disabled={loading}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || !concept.trim()}
              className="btn-primary py-2.5 px-6 shrink-0 shadow-lg shadow-primary/20 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing Concept...
                </>
              ) : (
                <>
                  <span>✨</span> Analyze & Explain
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
        <div className="space-y-6 animate-slide-up">
          {/* Summary & Findings Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="panel p-5 space-y-2 bg-slate-900 border-border">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
                <span>📝</span> Research Summary
              </div>
              <div className="text-sm text-slate-300 leading-relaxed pr-2 pt-1">
                <MarkdownMessage text={result.summary || '_No summary returned._'} />
              </div>
            </div>

            <div className="panel p-5 space-y-2 bg-slate-900 border-border">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                <span>🌟</span> Key Findings
              </div>
              <div className="text-sm text-slate-300 leading-relaxed pr-2 pt-1">
                <MarkdownMessage text={result.findings || '_No findings returned._'} />
              </div>
            </div>
          </div>

          {/* Detailed Explanations Panel */}
          <div className="panel p-6 bg-slate-900 border-border">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3 block">Tiered Concept Explanations</span>
            {/* Tabs header */}
            <div className="flex border-b border-border mb-6 overflow-x-auto gap-1 pb-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.01]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="prose prose-invert max-w-none pr-4">
              <MarkdownMessage text={result[activeTab] || '_No explanation returned for this section._'} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
