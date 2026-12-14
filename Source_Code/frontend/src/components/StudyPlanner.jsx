import React, { useState } from 'react';
import MarkdownMessage from './MarkdownMessage';

export default function StudyPlanner() {
  const [subject, setSubject] = useState('');
  const [examDate, setExamDate] = useState('');
  const [hoursAvailable, setHoursAvailable] = useState('2');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('weekly');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!subject.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('http://localhost:5000/api/study-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          exam_date: examDate || 'Next month',
          hours_available: hoursAvailable,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate study plan');
      setResult(data);
      setActiveTab('weekly');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'weekly', label: '📌 Weekly Milestones', icon: '📅' },
    { id: 'daily', label: '⏰ Daily Routine', icon: '⏱️' },
    { id: 'revision', label: '📖 Revision Schedule', icon: '📝' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="panel p-6">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span>📅</span> AI Study Planner
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Formulate a targeted learning path with daily tasks, weekly benchmarks, and revision strategies based on your deadlines.
        </p>

        <form onSubmit={handleGenerate} className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Subject of Study
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Organic Chemistry, Quantum Physics, Deep Learning"
              className="input"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Target / Exam Date
            </label>
            <input
              type="text"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              placeholder="e.g. July 31, 2026, or 4 weeks from now"
              className="input"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Hours Available Per Day
            </label>
            <select
              value={hoursAvailable}
              onChange={(e) => setHoursAvailable(e.target.value)}
              className="input text-slate-200"
              disabled={loading}
            >
              <option value="1">1 Hour</option>
              <option value="2">2 Hours</option>
              <option value="3">3 Hours</option>
              <option value="4">4 Hours</option>
              <option value="5+">5+ Hours</option>
            </select>
          </div>

          <div className="md:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              disabled={loading || !subject.trim()}
              className="btn-primary py-2.5 px-6 shadow-lg shadow-primary/20 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Mapping Milestones...
                </>
              ) : (
                <>
                  <span>🛠️</span> Generate Study Plan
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
        <div className="panel p-6 bg-slate-900 border-border animate-slide-up">
          {/* Header */}
          <div className="flex border-b border-border mb-6 overflow-x-auto gap-1 pb-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.01]'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Body */}
          <div className="prose prose-invert max-w-none pr-4">
            <MarkdownMessage text={result[activeTab] || '_No plan details returned for this section._'} />
          </div>
        </div>
      )}
    </div>
  );
}
