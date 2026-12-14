import React, { useState, useEffect, useMemo } from 'react';
import MarkdownMessage from './MarkdownMessage';

export default function ScienceQuiz() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [askingAi, setAskingAi] = useState(false);

  useEffect(() => {
    fetch('http://localhost:5000/api/quiz')
      .then(res => res.json())
      .then(data => {
        setFaqs(data.questions || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Could not load science questions from the backend. Make sure the Flask server is running.');
        setLoading(false);
      });
  }, []);

  const toggle = (id) => {
    setOpenId(openId === id ? null : id);
  };

  const askAiRealtime = async () => {
    if (!searchQuery.trim() || askingAi) return;
    setAskingAi(true);
    
    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: searchQuery, agent: 'research' })
      });
      const data = await res.json();
      
      if (!res.ok || data.error) throw new Error(data.error || 'Failed to reach AI backend');
      
      // Create a new dynamic FAQ
      const newFaq = {
        id: 'ai-' + Date.now(),
        category: 'Real-Time AI Explanation',
        text: searchQuery,
        feedback: data.response
      };
      
      // Save it permanently to MongoDB if connected
      await fetch('http://localhost:5000/api/faq/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: searchQuery, answer: data.response })
      }).catch(err => console.warn("Failed saving to DB, running local:", err));

      setFaqs(prev => [newFaq, ...prev]);
      setSearchQuery('');
      setOpenId(newFaq.id);
      
    } catch (err) {
      alert("AI Error: " + err.message);
    } finally {
      setAskingAi(false);
    }
  };

  // Filter by search
  const filteredFaqs = useMemo(() => {
    if (!searchQuery.trim()) return faqs;
    const lowerQ = searchQuery.toLowerCase();
    return faqs.filter(f => 
      f.text.toLowerCase().includes(lowerQ) || 
      (f.feedback && f.feedback.toLowerCase().includes(lowerQ)) ||
      (f.category && f.category.toLowerCase().includes(lowerQ))
    );
  }, [faqs, searchQuery]);

  // Group by category
  const groupedFaqs = useMemo(() => {
    const groups = {};
    filteredFaqs.forEach(faq => {
      const cat = faq.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(faq);
    });
    return groups;
  }, [filteredFaqs]);

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {/* Header Section */}
      <div className="text-center py-10 mb-8 border-b border-border/50">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          Science Q&A Hub
        </div>
        <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight mb-3">
          Explore Scientific Knowledge Instantly
        </h2>
        <p className="text-slate-400 text-sm max-w-xl mx-auto mb-8 leading-relaxed">
          Search our knowledge repository for explanations of quantum mechanics, genetics, plate tectonics, and AI. If your question is not listed, ask our Research Agent to generate a real-time answer.
        </p>
        
        {/* Search Bar */}
        <div className="relative max-w-2xl mx-auto">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <span className="text-slate-500 text-lg">🔍</span>
          </div>
          <input
            type="text"
            className="w-full bg-slate-900/80 border border-slate-700/50 text-slate-200 text-base px-12 py-4 rounded-2xl focus:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10 transition-all shadow-xl shadow-black/20 placeholder-slate-500 font-medium"
            placeholder="Search theories or ask a new science question..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && askAiRealtime()}
          />
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-4">
          <span className="w-10 h-10 border-4 border-slate-800 border-t-primary rounded-full animate-spin" />
          <p className="text-sm font-medium tracking-wide">Loading Knowledge Repository...</p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm text-center">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-12">
          
          {/* AI Real-time prompt when searching */}
          {searchQuery.trim() && (
            <div className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4">
              <div>
                <h4 className="text-slate-100 font-bold mb-1">Don't see the exact scientific answer?</h4>
                <p className="text-slate-400 text-sm">Ask our Research Agent to break down this topic immediately.</p>
              </div>
              <button 
                onClick={askAiRealtime}
                disabled={askingAi}
                className="btn-primary shrink-0 py-2.5 px-6"
              >
                {askingAi ? '🧠 Inquiring...' : '✨ Ask Research Agent'}
              </button>
            </div>
          )}

          {Object.keys(groupedFaqs).length === 0 && !searchQuery.trim() && (
            <div className="text-center py-20 text-slate-500">No articles available.</div>
          )}

          {Object.entries(groupedFaqs).map(([category, items]) => (
            <div key={category} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className={`text-sm font-bold uppercase tracking-widest mb-4 px-2 ${category === 'Real-Time AI Explanation' ? 'text-primary flex items-center gap-2' : 'text-slate-500'}`}>
                {category === 'Real-Time AI Explanation' && <span className="text-base">✨</span>}
                {category}
              </h3>
              <div className={`bg-panel border rounded-3xl overflow-hidden shadow-sm ${category === 'Real-Time AI Explanation' ? 'border-primary/30' : 'border-border/60'}`}>
                {items.map((faq, idx) => {
                  const isOpen = openId === faq.id;
                  const isLast = idx === items.length - 1;
                  
                  return (
                    <div 
                      key={faq.id} 
                      className={`group transition-colors duration-200 ${!isLast ? 'border-b border-border/50' : ''}`}
                    >
                      <button
                        onClick={() => toggle(faq.id)}
                        className={`w-full text-left px-6 py-5 flex items-start sm:items-center justify-between gap-6 transition-colors ${isOpen ? 'bg-white/[0.02]' : 'hover:bg-white/[0.01]'}`}
                      >
                        <span className={`font-medium text-base leading-snug transition-colors ${isOpen ? 'text-primary' : 'text-slate-300 group-hover:text-slate-100'}`}>
                          {faq.text}
                        </span>
                        <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${isOpen ? 'bg-primary/10 border-primary/20 text-primary rotate-180' : 'bg-slate-800/50 border-slate-700/50 text-slate-500 group-hover:border-slate-600 group-hover:text-slate-300'}`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </button>
                      
                      <div 
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}
                      >
                        <div className="px-6 pb-6 pt-1 text-slate-400 text-sm leading-relaxed pr-16 prose prose-invert max-w-none">
                          <MarkdownMessage text={faq.feedback} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
