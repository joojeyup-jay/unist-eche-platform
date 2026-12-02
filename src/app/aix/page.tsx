'use client';

import { useState } from 'react';

type Task = { id: string; projId: string; title: string; assignee: string; status: 'todo' | 'prog' | 'done'; priority: '높음' | '보통'; due: string };
type Project = { id: string; track: 'AI 활용' | '바이브 코딩' | '피지컬 AI'; status: '모집중' | '진행중' | '완료'; title: string; lead: string; summary: string; joined: boolean };

const INIT_PROJECTS: Project[] = [
  { id: 'p1', track: 'AI 활용', status: '진행중', title: 'LLM·GNN 기반 차세대 이차전지 전해질 조성 예측 모델', lead: '송현곤 교수팀', summary: '문헌·실험 데이터 학습으로 고전압 리튬이온 전해질 첨가제 자동 스크리닝.', joined: true },
  { id: 'p2', track: '바이브 코딩', status: '진행중', title: '에너지화학공학과 행정·안전·여비 통합 AX 포털 구축', lead: '행정실 PL · AX TF', summary: '3대 포털 게이트웨이, 구글 시트 예산 연동, 윤이 여비 규정 AI 챗봇 구현.', joined: true },
  { id: 'p3', track: '피지컬 AI', status: '진행중', title: '자율실험실(Self-Driving Lab) 수전해 촉매 합성 로봇팔 제어', lead: '장지욱·류정기 교수팀', summary: '베이지안 최적화와 협동로봇 연동으로 비귀금속 산소발생 촉매 무인 탐색.', joined: true },
  { id: 'p4', track: '피지컬 AI', status: '모집중', title: '이차전지 전극 슬러리 코팅 실시간 비전 불량 탐지', lead: '강석주 교수팀', summary: '엣지 AI 카메라로 코팅 핀홀·줄무늬 결함 실시간 검출 및 속도 보정.', joined: false },
];

const INIT_TASKS: Task[] = [
  { id: 't1', projId: 'p2', title: 'UNIST 여비 규정 제370호 AI FAQ 챗봇 배포', assignee: '나', status: 'done', priority: '높음', due: '2026-12-02' },
  { id: 't2', projId: 'p1', title: '상위 10개 후보 전해질 코인셀 교차 검증', assignee: '나', status: 'prog', priority: '높음', due: '2026-12-14' },
  { id: 't3', projId: 'p3', title: '24시간 연속 무인 합성 1차 파일럿 테스트', assignee: '박안전', status: 'todo', priority: '높음', due: '2026-12-22' },
  { id: 't4', projId: 'p2', title: 'UNIST SSO 및 모바일 PWA 배포 검토', assignee: '파트리더(PL)', status: 'todo', priority: '보통', due: '2026-12-28' },
];

export default function AixCampusPage() {
  const [tab, setTab] = useState<'dashboard' | 'explore' | 'kanban' | 'tasks' | 'resources'>('dashboard');
  const [projects, setProjects] = useState<Project[]>(INIT_PROJECTS);
  const [tasks, setTasks] = useState<Task[]>(INIT_TASKS);
  const [activeProjId, setActiveProjId] = useState('p2');
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  function moveTask(id: string, status: Task['status']) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks((prev) => [
      { id: 't-' + Date.now(), projId: activeProjId, title: newTaskTitle.trim(), assignee: '나', status: 'todo', priority: '보통', due: '2026-12-20' },
      ...prev,
    ]);
    setNewTaskTitle('');
  }

  const filteredProjs = projects.filter((p) => trackFilter === 'ALL' || p.track === trackFilter);
  const activeTasks = tasks.filter((t) => t.projId === activeProjId);

  return (
    <div className="max-w-[1440px] mx-auto min-h-[calc(100vh-48px)] flex flex-col lg:flex-row">
      {/* Dark Navy/Teal Sidebar */}
      <aside className="lg:w-64 bg-gradient-to-b from-[#061428] via-[#091E36] to-[#0A2B3C] text-white shrink-0 p-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="pb-4 border-b border-white/10">
            <div className="text-lg font-black italic">UNIST <span className="text-xs font-bold not-italic text-teal-300">에너지화학공학과</span></div>
            <div className="text-[10px] font-extrabold tracking-widest text-cyan-300 mt-1">AI-X ENGINEERING CAMPUS</div>
          </div>
          <nav className="space-y-1 text-xs">
            {[
              ['dashboard', '대시보드'],
              ['explore', '프로젝트 탐색'],
              ['kanban', '나의 프로젝트 · 칸반'],
              ['tasks', '나의 할 일'],
              ['resources', 'AX 리소스 · 프롬프트 킷'],
            ].map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k as 'dashboard' | 'explore' | 'kanban' | 'tasks' | 'resources')}
                className={`w-full text-left px-3 py-2.5 rounded-lg font-bold transition ${
                  tab === k ? 'bg-teal-500/25 text-teal-200 border-l-2 border-teal-400' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-3.5 rounded-xl bg-white/5 border border-teal-400/20 text-[11px] text-slate-300 mt-6">
          <div className="font-black text-teal-300">AI-X</div>
          아이디어에서 성과까지 함께 만드는 연구의 다음 단계
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-7 space-y-6 bg-[#F4F7FA]">
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-[#061428] via-[#0B233D] to-[#0D4A54] text-white p-7 space-y-3 shadow-lg">
              <div className="text-[11px] font-extrabold text-teal-300 tracking-widest">UNIST ENERGY &amp; CHEMICAL ENGINEERING</div>
              <h1 className="text-2xl sm:text-3xl font-black">아이디어를 실험하고, AI로 가능성을 넓히다.</h1>
              <p className="text-xs text-sky-100/85">AI 활용 · 바이브 코딩 · 피지컬 AI 프로젝트 탐색부터 팀 협업 칸반, ECHE-PIMS 성과 연계까지 한곳에서 운영합니다.</p>
              <div className="flex flex-wrap gap-2 pt-2 text-xs">
                <button type="button" onClick={() => setTab('explore')} className="px-4 py-2 rounded-xl bg-teal-400 text-[#061428] font-extrabold">프로젝트 탐색하기</button>
                <button type="button" onClick={() => setTab('kanban')} className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 font-bold">칸반 보드 열기</button>
                <a href="https://unist-energy-safety.joojeyup.chatgpt.site/news" target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-xl bg-white/5 border border-teal-400/30 text-teal-200 font-bold">InnoCORE 최신 소식 ↗</a>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {projects.map((p) => (
                <div key={p.id} onClick={() => { setActiveProjId(p.id); setTab('kanban'); }} className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-400 cursor-pointer transition space-y-2">
                  <div className="flex justify-between">
                    <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 font-bold text-[10px]">{p.track}</span>
                    <span className="text-slate-400 font-bold">{p.status}</span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">{p.title}</div>
                  <p className="text-slate-600">{p.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'explore' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200">
              <select value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold">
                <option value="ALL">전체 트랙</option>
                <option value="AI 활용">AI 활용</option>
                <option value="바이브 코딩">바이브 코딩</option>
                <option value="피지컬 AI">피지컬 AI</option>
              </select>
              <span className="font-bold text-teal-700">{filteredProjs.length}개 프로젝트</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProjs.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-900 text-[10px] font-extrabold">{p.track}</span>
                  <div className="text-sm font-extrabold text-slate-900">{p.title}</div>
                  <p className="text-slate-600">{p.summary}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, joined: !x.joined } : x)))}
                      className={`flex-1 py-1.5 rounded-lg font-bold ${p.joined ? 'bg-slate-100 text-slate-700' : 'bg-teal-600 text-white'}`}
                    >
                      {p.joined ? '참여중 ✓' : '참여 신청'}
                    </button>
                    <button type="button" onClick={() => { setActiveProjId(p.id); setTab('kanban'); }} className="flex-1 py-1.5 rounded-lg bg-[#0B1F3A] text-white font-bold">
                      칸반 열기 →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'kanban' && (
          <div className="space-y-4 text-xs">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <select value={activeProjId} onChange={(e) => setActiveProjId(e.target.value)} className="px-3 py-1.5 rounded-lg border border-teal-400 font-extrabold text-[#0B1F3A]">
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>[{p.track}] {p.title}</option>
                ))}
              </select>
              <form onSubmit={addTask} className="flex gap-2 flex-1 max-w-md">
                <input value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="새 칸반 작업 추가..." className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300" />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-teal-600 text-white font-bold">+ 추가</button>
              </form>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['todo', 'prog', 'done'] as const).map((col) => (
                <div key={col} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <div className="font-extrabold text-slate-800">
                    {col === 'todo' ? '📋 할 일 (To Do)' : col === 'prog' ? '⚡ 진행 중 (In Progress)' : '✅ 완료 (Done)'}
                  </div>
                  {activeTasks.filter((t) => t.status === col).map((t) => (
                    <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-bold text-slate-900">{t.title}</div>
                      <div className="text-[10px] text-slate-500">담당: {t.assignee} · 마감: {t.due}</div>
                      <div className="flex gap-1">
                        {col !== 'todo' && <button type="button" onClick={() => moveTask(t.id, 'todo')} className="px-2 py-0.5 rounded bg-slate-200 text-[10px] font-bold">할 일</button>}
                        {col !== 'prog' && <button type="button" onClick={() => moveTask(t.id, 'prog')} className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 text-[10px] font-bold">진행 중</button>}
                        {col !== 'done' && <button type="button" onClick={() => moveTask(t.id, 'done')} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold">완료 ✓</button>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'tasks' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 text-xs">
            <h2 className="text-sm font-extrabold text-slate-900">전체 AX 프로젝트 통합 할 일</h2>
            {tasks.map((t) => (
              <label key={t.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input type="checkbox" checked={t.status === 'done'} onChange={(e) => moveTask(t.id, e.target.checked ? 'done' : 'prog')} className="w-4 h-4 accent-teal-600" />
                  <span className={t.status === 'done' ? 'line-through text-slate-400 font-bold' : 'font-bold text-slate-900'}>{t.title}</span>
                </span>
                <span className="text-slate-400">{t.due}</span>
              </label>
            ))}
          </div>
        )}

        {tab === 'resources' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="font-extrabold text-teal-800">AI 연구 프롬프트 킷</div>
              <p className="text-slate-600">EIS/XRD 실험 로그 요약, 논문 메타분석, 선행특허 조사 템플릿을 제공합니다.</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="font-extrabold text-sky-800">바이브 코딩 보안 수칙</div>
              <p className="text-slate-600">미출원 특허·기업 공동과제 원본 데이터 외부 모델 입력 금지 및 IT 담당(3545) 사전 검토.</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="font-extrabold text-indigo-800">피지컬 AI · GPU 연계</div>
              <p className="text-slate-600">자율실험실 안전 인터록 심의 연계 및 UNIST 슈퍼컴퓨팅 GPU 자원 신청 안내.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
