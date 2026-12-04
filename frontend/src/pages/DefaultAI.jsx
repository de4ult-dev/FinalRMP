import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, TrendingUp, Package, Users, Lightbulb } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';

const suggestions = [
  { icon: TrendingUp, text: 'Show me sales trends for November', color: 'text-emerald-600 bg-emerald-50' },
  { icon: Package, text: 'Which products have low stock?', color: 'text-amber-600 bg-amber-50' },
  { icon: Users, text: 'List customers with overdue payments', color: 'text-red-600 bg-red-50' },
  { icon: Lightbulb, text: 'Suggest pricing strategy for top products', color: 'text-purple-600 bg-purple-50' },
];

export default function DefaultAI() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m DEFAULT AI, your business intelligence assistant. I can help you analyze sales data, inventory levels, customer insights, and more. What would you like to know?' },
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const { t } = useLanguage();

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post('/chat/ask', { message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', content: res.reply || res.message || res.answer || 'I received your request. This feature connects to your live business data in production.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'I\'m analyzing your request. In production, DEFAULT AI connects to your live business data to provide real-time insights and recommendations.' }]);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] opacity-0 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.defaultAI}</h1>
            <p className="text-sm text-gray-500">{t.businessIntelligence}</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          {t.online}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'assistant' ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {msg.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className={`max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'assistant' ? 'bg-white border border-gray-200 text-gray-700' : 'bg-teal-600 text-white'}`}>
              {msg.content.split('\n').map((line, j) => <p key={j} className={j > 0 ? 'mt-1' : ''}>{line}</p>)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white shrink-0"><Bot className="w-4 h-4" /></div>
            <div className="bg-white border border-gray-200 rounded-xl px-4 py-3"><div className="flex gap-1"><span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" /><span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} /><span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} /></div></div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length <= 1 && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          {suggestions.map((s, i) => (
            <button key={i} onClick={() => setInput(s.text)} className="flex items-center gap-2 p-3 bg-white border border-gray-200 rounded-xl text-left text-sm text-gray-700 hover:border-teal-300 hover:shadow-sm transition-all">
              <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center shrink-0`}><s.icon className="w-4 h-4" /></div>
              {s.text}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-2 shadow-sm">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={t.askDefaultAI} className="flex-1 px-3 py-2 text-sm outline-none bg-transparent" />
        <button onClick={handleSend} disabled={!input.trim() || loading} className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center hover:bg-teal-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
