import React, { useState } from 'react';
import MarkdownMessage from './MarkdownMessage';

export default function PaperAnalyzer() {
  const [file, setFile] = useState(null);
  const [paperText, setPaperText] = useState('');
  const [inputType, setInputType] = useState('upload'); // 'upload' or 'paste'
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeSec, setActiveSec] = useState('abstract');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inputType === 'upload' && !file) return;
    if (inputType === 'paste' && !paperText.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let res;
      if (inputType === 'upload') {
        const formData = new FormData();
        formData.append('file', file);
        res = await fetch('http://localhost:5000/api/paper-analyzer', {
          method: 'POST',
          body: formData, // Browser automatically sets Content-Type to multipart/form-data
        });
      } else {
        res = await fetch('http://localhost:5000/api/paper-analyzer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paper_text: paperText }),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze paper');
      setResult(data);
      setActiveSec('abstract');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sections = [
    { id: 'abstract', label: '📖 Plain Abstract', icon: '📝' },
    { id: 'contributions', label: '💡 Contributions', icon: '🌟' },
    { id: 'methodology', label: '🛠️ Methodology', icon: '⚙️' },
    { id: 'results', label: '📊 Core Results', icon: '📈' },
    { id: 'limitations', label: '⚠️ Limitations', icon: '🔍' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="panel p-6">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span>📑</span> Research Paper Assistant
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Upload an academic PDF research paper or paste the paper text. Our Analysis Agent will deconstruct and summarize its key insights.
        </p>

        {/* Input Toggle */}
        <div className="flex border border-border rounded-xl p-1 w-fit bg-slate-900 mt-6 mb-4">
          <button
            type="button"
            onClick={() => { setInputType('upload'); setFile(null); }}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              inputType === 'upload' ? 'bg-primary text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
            disabled={loading}
          >
            📁 Upload PDF File
          </button>
          <button
            type="button"
            onClick={() => { setInputType('paste'); setPaperText(''); }}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              inputType === 'paste' ? 'bg-primary text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
            disabled={loading}
          >
            ✍️ Paste Paper Text
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {inputType === 'upload' ? (
            <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center bg-slate-950 hover:bg-slate-900/50 hover:border-slate-600 transition-all flex flex-col items-center justify-center cursor-pointer relative group">
              <input
                type="file"
                accept=".pdf,.txt"
                onChange={(e) => setFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={loading}
              />
              <span className="text-4xl mb-3 group-hover:scale-110 transition-transform">📂</span>
              <p className="text-slate-300 font-semibold text-sm">
                {file ? file.name : 'Select or drop your research paper PDF here'}
              </p>
              <p className="text-slate-500 text-xs mt-1">Supports PDF or raw TXT formats up to 15MB</p>
            </div>
          ) : (
            <div>
              <textarea
                value={paperText}
                onChange={(e) => setPaperText(e.target.value)}
                placeholder="Paste the abstract, intro, or full text of the research paper here..."
                rows={8}
                className="w-full bg-slate-900 border border-slate-700/50 text-slate-200 text-sm p-4 rounded-xl focus:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10 transition-all placeholder-slate-600 font-sans"
                disabled={loading}
                required
              />
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || (inputType === 'upload' ? !file : !paperText.trim())}
              className="btn-primary py-2.5 px-6 shadow-lg shadow-primary/20 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Deconstructing Paper Context...
                </>
              ) : (
                <>
                  <span>🧐</span> Deconstruct Paper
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
        <div className="flex flex-col md:flex-row gap-6 animate-slide-up">
          {/* Side menu selection */}
          <div className="w-full md:w-64 shrink-0 space-y-1">
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSec(sec.id)}
                className={`w-full text-left px-4 py-3 rounded-xl border font-semibold text-sm transition-all flex items-center gap-3 ${
                  activeSec === sec.id
                    ? 'bg-primary/10 border-primary/30 text-primary shadow-sm'
                    : 'bg-panel border-border text-slate-400 hover:text-slate-200 hover:bg-white/[0.01]'
                }`}
              >
                <span>{sec.icon}</span>
                <span>{sec.label}</span>
              </button>
            ))}
          </div>

          {/* Main output view */}
          <div className="flex-1 panel p-6 bg-slate-900 border-border min-h-[300px]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2 block">
              Paper Deconstruction Output
            </span>
            <div className="prose prose-invert max-w-none pr-2">
              <MarkdownMessage text={result[activeSec] || '_No content generated for this section._'} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
