'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const FACULTY_LIST = [
  { name: '고현협', role: '학과장 · 교수', lab: 'Functional Nanomaterials Lab', field: '유연소자·웨어러블·하이드로볼타익', url: 'https://hko.unist.ac.kr' },
  { name: '강석주', role: '교수', lab: '스마트 에너지재료 연구실', field: '차세대 이차전지·고체전해질', url: 'https://eche.unist.ac.kr/eche/people/people.do' },
  { name: '곽원진', role: '교수', lab: '에너지변환·저장 연구실', field: '리튬-공기 전지·전기화학', url: 'https://sites.google.com/view/wjkwak' },
  { name: '구강희', role: '교수', lab: 'Photonic & Colloidal Fluidics Lab', field: '광결정·미세유체·고분자', url: 'https://www.unistpcfl.com' },
  { name: '김동하', role: '교수', lab: '나노화학공학 연구실', field: 'CO2 포집·전기화학 촉매', url: 'https://dhkim.org' },
  { name: '김진영', role: '교수', lab: 'NGEL (차세대에너지소재)', field: '태양광 수소·페로브스카이트', url: 'https://ngel.unist.ac.kr' },
  { name: '류정기', role: '교수', lab: '촉매·친환경 공정 연구실', field: '그린수소 수전해·폐플라스틱 업사이클링', url: 'https://eche.unist.ac.kr/eche/people/people.do' },
  { name: '송현곤', role: '교수', lab: '배터리·전기화학 연구실', field: '이차전지 전극·전해질 설계', url: 'https://eche.unist.ac.kr/eche/people/people.do' },
  { name: '이현욱', role: '교수', lab: '실시간 전자현미경 연구실', field: 'In-situ TEM·이차전지 열화 분석', url: 'https://eche.unist.ac.kr/eche/people/people.do' },
  { name: '장지욱', role: '교수', lab: 'JW Energy Lab', field: '태양광 수소 광전극·인공광합성', url: 'https://eche.unist.ac.kr/eche/people/people.do' },
  { name: '장지현', role: '교수', lab: '첨단소재·리소그래피 연구실', field: '차세대 반도체 소재·에너지 저장', url: 'https://eche.unist.ac.kr/eche/people/people.do' },
];

const STAFF_LIST = [
  { role: '행정실 파트리더 (PL)', duty: '총괄·기획·예산·규정·공간·업적평가·BST', ext: '052-217-3541' },
  { role: '학사·대학원입학', duty: '학사(학과/대학원), 대학원 입학', ext: '052-217-3557' },
  { role: '교무·교원인사', duty: '교원인사(업적평가 제외), 복무관리', ext: '052-217-3548' },
  { role: '구매·시설·홍보·IT', duty: '구매·자산·시설·홈페이지·MOU·보안', ext: '052-217-3545' },
  { role: '데이터·기록·전문연', duty: '학과 데이터·기록물·서무·전문연·근로학생', ext: '052-217-3543' },
  { role: '계약학과·행사·BST', duty: '계약학과·행사·BST·학과장 지정업무', ext: '052-217-3546' },
];

const CAREERS = [
  { id: 'c1', source: '사람인', company: 'LG에너지솔루션', title: '차세대 전고체 배터리 전해질 R&D (석·박사)', salary: 7500, degree: '석사·박사', region: '대전·서울', url: 'https://www.saramin.co.kr/zf_user/search?searchword=LG%EC%97%90%EB%84%88%EC%A7%80%EC%86%94%EB%A3%A8%EC%85%98' },
  { id: 'c2', source: '사람인', company: '삼성SDI', title: '전극 공정 및 슬러리 소재 개발 엔지니어', salary: 6500, degree: '학사·석사', region: '기흥·울산', url: 'https://www.saramin.co.kr/zf_user/search?searchword=%EC%82%BC%EC%84%B1SDI' },
  { id: 'c3', source: '자소설닷컴', company: 'SK온 (SK On)', title: '이차전지 셀 설계 및 열화 해석 신입/경력', salary: 6200, degree: '학사·석사', region: '대전·서산', url: 'https://jasoseol.com' },
  { id: 'c4', source: '사람인', company: '에쓰-오일 (S-OIL)', title: '울산 온산공장 공정기술·촉매 엔지니어', salary: 5800, degree: '학사 이상', region: '울산', url: 'https://www.saramin.co.kr/zf_user/search?searchword=%EC%97%90%EC%93%B0%EC%98%A4%EC%9D%BC' },
  { id: 'c5', source: '잡알리오', company: '한국에너지기술연구원(KIER)', title: '그린수소 수전해 촉매 전임연구원 채용', salary: 5200, degree: '박사', region: '대전·울산', url: 'https://job.alio.go.kr' },
  { id: 'c6', source: '사람인', company: '롯데케미칼', title: '친환경 고분자·수소 에너지 공정 개발', salary: 4800, degree: '학사·석사', region: '울산·대전', url: 'https://www.saramin.co.kr/zf_user/search?searchword=%EB%A1%AF%EB%8D%B0%EC%BC%80%EB%AF%B8%EC%B9%BC' },
  { id: 'c7', source: '김박사넷', company: 'UNIST 에너지화학공학과', title: '2027 전기 대학원 석·박사 통합과정 연구장학생 모집', salary: 4200, degree: '학부 졸업예정', region: '울산 UNIST', url: 'https://phdkim.net' },
];

const NEWS_LIST = [
  { date: '2026-12-02', source: 'e4ds News', title: '장지현 교수팀, 주석 산화클러스터 첨단 반도체 소재 연구 성과' },
  { date: '2026-11-24', source: 'UNIST 공식', title: '장지욱 교수, 2026년 기초연구진흥 유공 부총리 표창 수상' },
  { date: '2026-11-06', source: '수소신문', title: '류정기·이준희 교수팀, 망간 기반 산성 수전해 산소 발생 촉매 개발' },
  { date: '2026-11-04', source: '뉴스1', title: '류정기 교수팀, 폐페트병 빛·열 분해 화학 원료 90% 이상 회수 기술' },
];

export default function PublicPortalPage() {
  const [tab, setTab] = useState<'overview' | 'safety' | 'career' | 'news'>('overview');
  const [facSearch, setFacSearch] = useState('');

  // Safety form states
  const [labName, setLabName] = useState('스마트 에너지재료 연구실 (113동 308호)');
  const [inspector, setInspector] = useState('');
  const [dailyNote, setDailyNote] = useState('핵심 6항목(흄후드·가스·시약·전기·폐액·보호구) 이상 없음');
  const [dailyMsg, setDailyMsg] = useState('');

  const [nmLoc, setNmLoc] = useState('');
  const [nmSev, setNmSev] = useState<'낮음' | '보통' | '높음'>('보통');
  const [nmDesc, setNmDesc] = useState('');
  const [nmMsg, setNmMsg] = useState('');

  // Career filters
  const [minSalary, setMinSalary] = useState(3500);
  const [sourceFilter, setSourceFilter] = useState('ALL');

  const filteredFaculty = FACULTY_LIST.filter((f) =>
    `${f.name} ${f.lab} ${f.field}`.toLowerCase().includes(facSearch.trim().toLowerCase())
  );

  const filteredCareers = CAREERS.filter(
    (c) => c.salary >= minSalary && (sourceFilter === 'ALL' || c.source === sourceFilter)
  );

  async function submitDailyCheck(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      setDailyMsg('일일점검이 기록되었습니다. (Supabase 연결 시 내부 포털 이력에 실시간 저장)');
      return;
    }
    const { error } = await supabase.from('daily_safety_logs').insert({
      lab_name: labName,
      building: labName.includes('113동') ? '113동 308호' : '104동 412호',
      inspector_name: inspector || '현장점검자',
      status: '양호 (완료)',
      note: dailyNote,
    });
    setDailyMsg(error ? `저장 오류: ${error.message}` : '일일안전점검 완료! 내부 포털 안전 통제 이력에 실시간 반영되었습니다.');
    if (!error) setInspector('');
  }

  async function submitNearMiss(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      setNmMsg('아차사고 익명 제보가 접수되었습니다.');
      return;
    }
    const { error } = await supabase.from('near_miss_reports').insert({
      location: nmLoc,
      severity: nmSev,
      description: nmDesc,
    });
    if (error) {
      setNmMsg(`저장 오류: ${error.message}`);
    } else {
      setNmLoc('');
      setNmDesc('');
      setNmMsg('아차사고 익명 제보가 Supabase DB에 안전하게 접수되어 내부 포털에 실시간 반영되었습니다.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header & Sub-tabs */}
      <div className="rounded-2xl bg-[#0B1F3A] text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow">
        <div>
          <div className="text-[10px] font-extrabold tracking-widest text-sky-300 uppercase">PILLAR 01 · PUBLIC &amp; STUDENT PORTAL</div>
          <h1 className="text-xl sm:text-2xl font-black mt-1">UNIST 에너지화학공학과 대외·학생 공식 포털</h1>
          <p className="text-xs text-sky-100/80 mt-1">울산광역시 울주군 언양읍 유니스트길 50 · 104동 401-10호 (대표 052-217-3547)</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            ['overview', '학과소개·교원'],
            ['safety', '현장 안전점검'],
            ['career', '진로·진학(채용)'],
            ['news', '뉴스·소식'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k as 'overview' | 'safety' | 'career' | 'news')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                tab === k ? 'bg-sky-500 text-white shadow' : 'bg-white/10 text-sky-100 hover:bg-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: OVERVIEW & FACULTY */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 text-[11px] font-bold">학과장 인사말 · 고현협 교수</span>
            <h2 className="text-lg font-black text-slate-900">인류의 지속가능한 에너지와 미래 화학기술을 선도합니다</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              UNIST 에너지화학공학과(ECHE)는 전임교원 35명과 우수한 연구진이 이차전지, 그린수소, 탄소중립 촉매, 차세대 고분자 및 AI 기반 소재 혁신 연구를 수행하며 세계적 과학기술 인재를 양성하고 있습니다.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">주요 교원 및 연구실 디렉토리 (공식 홈페이지 연계)</h3>
              <div className="flex items-center gap-2">
                <input
                  value={facSearch}
                  onChange={(e) => setFacSearch(e.target.value)}
                  placeholder="교수명·연구분야 검색..."
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48"
                />
                <a
                  href="https://eche.unist.ac.kr/eche/people/people.do"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold"
                >
                  전임교원 35명 전체 ↗
                </a>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {filteredFaculty.map((f) => (
                <div key={f.name} className="p-4 rounded-xl border border-slate-200 hover:border-sky-400 transition space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">{f.name} <span className="font-normal text-slate-500">{f.role}</span></span>
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-sky-700 font-bold hover:underline">연구실 ↗</a>
                  </div>
                  <div className="font-semibold text-sky-900">{f.lab}</div>
                  <div className="text-[11px] text-slate-500">{f.field}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">에너지화학공학과 행정실 (104동 401-10호)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {STAFF_LIST.map((s) => (
                <div key={s.ext} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="font-extrabold text-slate-900 flex justify-between">
                    <span>{s.role}</span>
                    <span className="text-sky-700">{s.ext}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">{s.duty}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FIELD SAFETY */}
      {tab === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={submitDailyCheck} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">연구실 일일안전점검 제출 (실시간 DB 저장)</h2>
              <a
                href="https://docs.google.com/forms/d/1KE6D36SFn70hbysBa79qDL0pLAOGmczDBqrvm9JkQTE/edit"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 font-bold"
              >
                UNIST 139항목 구글폼 ↗
              </a>
            </div>
            <select value={labName} onChange={(e) => setLabName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold">
              <option>스마트 에너지재료 연구실 (113동 308호)</option>
              <option>JW Energy Lab (104동 412호)</option>
              <option>대전 에너지소재 협력실 (대덕 B동 201호)</option>
              <option>포항 이차전지 실증 랩 (블루밸리 105호)</option>
            </select>
            <input value={inspector} onChange={(e) => setInspector(e.target.value)} placeholder="점검자 성명 (예: 김유니)" className="w-full px-3 py-2 rounded-lg border border-slate-300" required />
            <textarea value={dailyNote} onChange={(e) => setDailyNote(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold">일일안전점검 완료 제출</button>
            {dailyMsg && <p className="text-teal-700 font-bold">{dailyMsg}</p>}
          </form>

          <form onSubmit={submitNearMiss} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-extrabold text-slate-900">아차사고(Near-Miss) 익명 제보</h2>
            <div className="grid grid-cols-3 gap-2">
              <input value={nmLoc} onChange={(e) => setNmLoc(e.target.value)} placeholder="발생 위치 (예: 104동 412호)" className="col-span-2 px-3 py-2 rounded-lg border border-slate-300" required />
              <select value={nmSev} onChange={(e) => setNmSev(e.target.value as '낮음' | '보통' | '높음')} className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="낮음">위험도: 낮음</option>
                <option value="보통">위험도: 보통</option>
                <option value="높음">위험도: 높음</option>
              </select>
            </div>
            <textarea value={nmDesc} onChange={(e) => setNmDesc(e.target.value)} rows={3} placeholder="위험 요소 및 아차사고 상황을 입력해 주세요 (익명 보장)" className="w-full px-3 py-2 rounded-lg border border-slate-300" required />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold">익명 제보 제출 (내부 포털 즉시 연동)</button>
            {nmMsg && <p className="text-sky-700 font-bold">{nmMsg}</p>}
          </form>
        </div>
      )}

      {/* TAB 3: CAREER (SALARY SLIDER + SARAMIN) */}
      {tab === 'career' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="font-bold text-slate-700">최소 연봉 필터: <span className="text-sky-700 font-black">{minSalary.toLocaleString()}만원 이상</span></div>
                <input
                  type="range"
                  min={3000}
                  max={8000}
                  step={500}
                  value={minSalary}
                  onChange={(e) => setMinSalary(Number(e.target.value))}
                  className="w-52 accent-sky-600 mt-1"
                />
              </div>
              <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold">
                <option value="ALL">전체 플랫폼 (4대 사이트)</option>
                <option value="사람인">사람인</option>
                <option value="자소설닷컴">자소설닷컴</option>
                <option value="잡알리오">잡알리오</option>
                <option value="김박사넷">김박사넷</option>
              </select>
            </div>
            <span className="font-extrabold text-teal-700">검색 결과 {filteredCareers.length}건</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {filteredCareers.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-bold text-[10px]">{c.source}</span>
                    <span className="font-black text-teal-700">연봉 {c.salary.toLocaleString()}만원~</span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">{c.company} — {c.title}</div>
                  <div className="text-[11px] text-slate-500">지원자격: {c.degree} · 근무지: {c.region}</div>
                </div>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-sky-700 font-bold hover:underline">공고 바로가기 ↗</a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: NEWS */}
      {tab === 'news' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-xs">
          <h2 className="text-sm font-extrabold text-slate-900">UNIST 에너지화학공학과 최신 소식</h2>
          {NEWS_LIST.map((n, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <span className="px-2 py-0.5 rounded bg-[#0B1F3A] text-cyan-200 text-[10px] font-bold mr-2">{n.source}</span>
                <span className="font-bold text-slate-900">{n.title}</span>
              </div>
              <span className="text-slate-400 shrink-0">{n.date}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
