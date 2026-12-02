'use client';

import { useState } from 'react';
import { Bot, X, Send } from 'lucide-react';

type Msg = { role: 'user' | 'bot'; text: string };

export default function YuniChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'bot',
      text: '안녕하세요, UNIST 윤이예요! 규정 제370호 여비 규정(25.01.03)과 여비업무 처리기준(25.1)을 학습했습니다. 관내출장, 국내·국외 여비, 자가용 연료비, 공동숙박, 연구년 파견 등 무엇이든 물어보세요.',
    },
  ]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await fetch('/api/chat-faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'bot', text: data.answer || '응답을 불러오지 못했습니다.' }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'bot', text: '네트워크 오류가 발생했습니다.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#061428] via-[#0B1F3A] to-[#0E7490] text-white shadow-2xl border border-cyan-400/40 hover:scale-[1.02] transition"
      >
        <Bot className="w-4 h-4 text-cyan-300" />
        <div className="text-left leading-tight">
          <div className="text-xs font-extrabold">윤이 여비·행정 AI 챗봇</div>
          <div className="text-[10px] text-cyan-200">여비 규정 제370호 학습</div>
        </div>
      </button>

      {open && (
        <section className="fixed bottom-20 right-5 z-50 w-[min(92vw,410px)] h-[520px] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
          <div className="bg-[#0B1F3A] text-white px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-extrabold">UNIST 윤이 규정·FAQ 챗봇</div>
              <div className="text-[10px] text-cyan-200">규정 제370호(25.01.03) · 처리기준(25.1)</div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="p-1 rounded hover:bg-white/10">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-slate-50 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[88%] px-3 py-2 rounded-2xl whitespace-pre-line leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#0B1F3A] text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-200 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="예: 관내출장 / 뉴욕 부교수 / 자가용 200km"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold hover:bg-sky-800 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
