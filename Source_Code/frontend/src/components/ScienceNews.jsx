import React, { useState } from 'react';
import MarkdownMessage from './MarkdownMessage';

export default function ScienceNews() {
  const [newsText, setNewsText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!newsText.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('http://localhost:5000/api/news-analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ news_text: newsText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze news');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="panel p-6">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span>📰</span> Science News Analyzer
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Paste a recent science news article or report to digest key technologies, societal impacts, and future predictions.
        </p>

        <form onSubmit={handleAnalyze} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Article Body or Content Text
            </label>
            <textarea
              value={newsText}
              onChange={(e) => setNewsText(e.target.value)}
              placeholder="Paste the science news article text here (minimum 50 words)..."
              rows={8}
              className="w-full bg-slate-900 border border-slate-700/50 text-slate-200 text-sm p-4 rounded-xl focus:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10 transition-all placeholder-slate-600 font-sans"
              disabled={loading}
              required
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !newsText.trim()}
              className="btn-primary py-2.5 px-6 shadow-lg shadow-primary/20 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Deconstructing Article...
                </>
              ) : (
                <>
                  <span>⚡</span> Analyze News Impact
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
        <div className="space-y-4 animate-slide-up">
          {/* Headline Card */}
          <div className="panel p-6 bg-gradient-to-r from-primary/10 to-transparent border-primary/20">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Extracted Headline</span>
            <h3 className="text-xl font-bold text-slate-100 mt-1 leading-snug">{result.headline}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Executive Summary */}
            <div className="panel p-5 space-y-2">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <span>📝</span> Executive Summary
              </div>
              <div className="text-sm text-slate-300 leading-relaxed pr-2 pt-1">
                <MarkdownMessage text={result.summary} />
              </div>
            </div>

            {/* Key Technologies */}
            <div className="panel p-5 space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                <span>⚙️</span> Key Technologies
              </div>
              <div className="text-sm text-slate-300 leading-relaxed pr-2 pt-1">
                <MarkdownMessage text={result.technologies} />
              </div>
            </div>

            {/* Impact on Society */}
            <div className="panel p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <span>🌍</span> Impact on Society
              </div>
              <div className="text-sm text-slate-300 leading-relaxed pr-2 pt-1">
                <MarkdownMessage text={result.impact} />
              </div>
            </div>

            {/* Future Predictions */}
            <div className="panel p-5 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <span>🔮</span> Future Predictions
              </div>
              <div className="text-sm text-slate-300 leading-relaxed pr-2 pt-1">
                <MarkdownMessage text={result.predictions} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
