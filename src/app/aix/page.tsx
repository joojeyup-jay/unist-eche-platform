'use client';

import { useState } from 'react';

type Task = { id: string; title: string; status: 'todo' | 'prog' | 'done'; track: string };

const INIT_TASKS: Task[] = [
  { id: '1', title: 'UNIST 여비 규정 제370호 AI 챗봇 RAG 인덱싱', status: 'done', track: '바이브 코딩' },
  { id: '2', title: '이차전지 전해질 GNN 예측 모델 코인셀 교차 검증', status: 'prog', track: 'AI 활용' },
  { id: '3', title: '자율실험실 촉매 합성 로봇팔 비전 센서 연동', status: 'todo', track: '피지컬 AI' },
];

export default function AixCampusPage() {
  const [tasks, setTasks] = useState<Task[]>(INIT_TASKS);

  function moveTask(id: string, status: Task['status']) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-8 space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#061428] via-[#0B233D] to-[#0D4A54] text-white p-6">
        <div className="text-[11px] text-teal-300 font-bold uppercase">PILLAR 03 · AI-X ENGINEERING CAMPUS</div>
        <h1 className="text-2xl font-black mt-1">AI-X 프로젝트 매니징 캠퍼스</h1>
        <p className="text-xs text-sky-100/85 mt-1">AI 활용 · 바이브 코딩 · 피지컬 AI 프로젝트 칸반 보드 (Supabase aix_tasks 테이블 연동 준비 완료)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['todo', 'prog', 'done'] as const).map((col) => (
          <div key={col} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="text-xs font-extrabold text-slate-800">
              {col === 'todo' ? '📋 할 일 (To Do)' : col === 'prog' ? '⚡ 진행 중 (In Progress)' : '✅ 완료 (Done)'}
            </div>
            {tasks
              .filter((t) => t.status === col)
              .map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-900 text-[10px] font-bold">{t.track}</span>
                  <div className="font-bold text-slate-900">{t.title}</div>
                  <div className="flex gap-1 pt-1">
                    {col !== 'todo' && (
                      <button type="button" onClick={() => moveTask(t.id, 'todo')} className="px-2 py-0.5 rounded bg-slate-200 text-[10px] font-bold">
                        할 일
                      </button>
                    )}
                    {col !== 'prog' && (
                      <button type="button" onClick={() => moveTask(t.id, 'prog')} className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 text-[10px] font-bold">
                        진행 중
                      </button>
                    )}
                    {col !== 'done' && (
                      <button type="button" onClick={() => moveTask(t.id, 'done')} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                        완료
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
