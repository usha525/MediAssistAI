import React, { useState, useRef, useEffect, useCallback } from 'react';
import MarkdownMessage from './MarkdownMessage';

const AGENTS = [
  { id: 'research', name: 'Research Agent', icon: '🔍', desc: 'Synthesizes & summarizes literature.' },
  { id: 'learning', name: 'Learning Agent', icon: '🧠', desc: 'Explains complex topics with analogies.' },
  { id: 'innovation', name: 'Innovation Agent', icon: '🚀', desc: 'Brainstorms startup & research ideas.' },
  { id: 'planning', name: 'Planning Agent', icon: '📅', desc: 'Designs personalized study schedules.' },
  { id: 'analysis', name: 'Analysis Agent', icon: '🔬', desc: 'Critiques paper methodologies & data.' },
];

const QUICK = [
  "Explain Dark Matter using an analogy",
  "Brainstorm a climate tech startup idea",
  "Design a syllabus for Quantum Computing",
  "What are the limitations of CRISPR editing?",
  "How does nuclear fusion generate energy?",
  "Why is the speed of light a constant?",
];

const WELCOME = {
  id: 0,
  role: 'bot',
  agent: 'system',
  text: "Hello! I'm the **ScienceVerse Agent System**.\n\nI operate an autonomous network of intelligent agents to serve your research and learning goals. You can:\n- Toggle between specific specialist agents in the sidebar.\n- Activate **Cooperative Session** to prompt multiple agents to collaborate on a single question concurrently.\n\nSelect an agent or ask any scientific question below to start!",
};

export default function AskAI({ backendStatus }) {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [copied, setCopied]     = useState(null);
  const [selectedAgent, setSelectedAgent] = useState('research');
  const [cooperative, setCooperative] = useState(false);
  
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  let msgId = useRef(1);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    inputRef.current?.focus();

    const userMsg = { id: ++msgId.current, role: 'user', text };
    setMessages(prev => [...prev, userMsg]);

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: text,
          agent: selectedAgent,
          cooperative: cooperative
        }),
        signal: AbortSignal.timeout(35000),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        id: ++msgId.current,
        role: 'bot',
        agent: cooperative ? 'cooperative' : selectedAgent,
        isError: !res.ok,
        text: data.response || data.error || 'No response received.',
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: ++msgId.current,
        role: 'bot',
        agent: 'system',
        isError: true,
        text: err.name === 'TimeoutError'
          ? '⚠️ Request timed out. The agent network is busy — please retry.'
          : '⚠️ Could not connect to the ScienceVerse agent backend. Check Flask terminal.',
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, selectedAgent, cooperative]);

  const copyText = (id, text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const clearChat = () => {
    setMessages([WELCOME]);
    setInput('');
  };

  const getAgentHeader = (agentId) => {
    if (agentId === 'cooperative') return { name: 'Cooperative Agent Team', icon: '🤖' };
    if (agentId === 'system') return { name: 'Ecosystem Core', icon: '⚙️' };
    const found = AGENTS.find(a => a.id === agentId);
    return found ? { name: found.name, icon: found.icon } : { name: 'Science Agent', icon: '🔬' };
  };

  return (
    <div className="flex flex-col h-full animate-fade-in" style={{ maxHeight: 'calc(100vh - 3.5rem)' }}>
      {/* Page header */}
      <div className="flex items-start justify-between mb-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Ask AI Specialist Agents</h2>
          <p className="text-slate-500 text-sm mt-0.5">Converse with individual agents or trigger cooperative discussion.</p>
        </div>
        <button onClick={clearChat} className="btn-ghost text-xs px-3 py-2 shrink-0">
          🗑 Clear Chat
        </button>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Chat panel */}
        <div className="flex-1 flex flex-col panel overflow-hidden min-h-0">
          {/* Chat header */}
          <div className="px-4 py-3 border-b border-border flex items-center gap-3 shrink-0 bg-slate-900/50">
            <div className="text-lg">🤖</div>
            <div>
              <p className="text-sm font-semibold text-slate-200">AI ScienceVerse Agent Network</p>
              <p className="text-[10px] text-slate-500">
                {cooperative ? 'Collaborative Multi-Agent Session' : `Specialist: ${AGENTS.find(a => a.id === selectedAgent)?.name}`}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              {backendStatus === 'offline' && (
                <span className="text-[10px] px-2 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 font-bold uppercase tracking-wider">
                  Backend Offline
                </span>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background pb-12">
            {messages.map((m) => {
              const header = m.role === 'user' ? { name: 'You', icon: '👤' } : getAgentHeader(m.agent);
              return (
                <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''} group mb-2`}>
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-sm font-bold border transition-colors ${
                    m.role === 'user'
                      ? 'bg-slate-800 border-slate-600 text-slate-300'
                      : m.isError
                      ? 'bg-red-950/80 border-red-500/30 text-red-400'
                      : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                  }`}>
                    {header.icon}
                  </div>

                  {/* Bubble */}
                  <div className={`relative max-w-[78%] rounded-2xl px-4 py-3 shadow-sm ${
                    m.role === 'user'
                      ? 'rounded-tr-sm bg-primary text-white'
                      : m.isError
                      ? 'rounded-tl-sm bg-slate-900 border border-orange-500/30 text-orange-300'
                      : 'rounded-tl-sm bg-slate-900 border border-border text-slate-300'
                  }`}>
                    {m.role !== 'user' && (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                        {header.name}
                      </span>
                    )}
                    {m.role === 'user'
                      ? <p className="text-sm leading-relaxed">{m.text}</p>
                      : <MarkdownMessage text={m.text} />
                    }
                    {/* Copy button */}
                    {m.role === 'bot' && m.id !== 0 && (
                      <div className="absolute -bottom-3 right-2 opacity-0 group-hover:opacity-100 flex gap-2 transition-all">
                        <button
                          onClick={() => copyText(m.id, m.text)}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 border border-border text-slate-500 hover:text-slate-300 shadow-md"
                        >
                          {copied === m.id ? '✓ Copied' : 'Copy'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-sm">🤖</div>
                <div className="bg-slate-900 border border-border rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                  {[0, 150, 300].map(d => (
                    <span key={d} className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div className="px-4 py-3 border-t border-border bg-panel shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder="Ask any scientific question or deconstruction goal..."
                className="input flex-1"
              />
              <button
                onClick={send}
                disabled={!input.trim() || loading}
                className="btn-primary w-11 h-11 !p-0 rounded-lg shrink-0"
                aria-label="Send"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
            <p className="text-[10px] text-slate-600 mt-2 text-center">Press Enter to send · Agents generate scientific descriptions and deconstructions</p>
          </div>
        </div>

        {/* Side panel */}
        <div className="w-64 shrink-0 flex flex-col gap-3">
          {/* Cooperative Session toggle */}
          <div className="panel p-4 flex flex-col gap-2 border-indigo-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>🤖</span> Co-op Session
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={cooperative} 
                  onChange={() => setCooperative(!cooperative)} 
                  className="sr-only peer"
                />
                <div className="w-8 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white peer-checked:after:border-primary"></div>
              </label>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
              When enabled, multiple agents (Research, Learning, Innovation) collaborate sequentially to solve your question.
            </p>
          </div>

          {/* Agent Persona Selector */}
          {!cooperative && (
            <div className="panel p-4">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Select Agent Specialist</p>
              <div className="space-y-1">
                {AGENTS.map(agent => {
                  const isActive = selectedAgent === agent.id;
                  return (
                    <button
                      key={agent.id}
                      onClick={() => setSelectedAgent(agent.id)}
                      className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-start gap-2.5 ${
                        isActive
                          ? 'bg-primary/10 border-primary/30 text-primary shadow-sm'
                          : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="text-sm shrink-0 mt-0.5">{agent.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold leading-tight">{agent.name}</p>
                        <p className="text-[9px] text-slate-500 leading-normal mt-0.5">{agent.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick prompts */}
          <div className="panel p-4 overflow-y-auto max-h-[300px]">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Quick Prompts</p>
            <div className="space-y-1.5">
              {QUICK.map(q => (
                <button
                  key={q}
                  onClick={() => { setInput(q); inputRef.current?.focus(); }}
                  className="w-full text-left text-[11px] text-slate-400 hover:text-slate-200 hover:bg-slate-800 px-2.5 py-2 rounded-lg border border-border hover:border-slate-600 transition-all leading-relaxed"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
