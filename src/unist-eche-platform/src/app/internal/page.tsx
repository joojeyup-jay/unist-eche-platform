'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type KpiItem = {
  id: string;
  year: number;
  area: '연구·산학' | '안전·인프라' | '예산·행정' | '교육·인재';
  name: string;
  owner: string;
  unit: string;
  target: number;
  actual: number;
  weight: number;
  remark: string;
};

type NearMissRow = {
  id: string;
  location: string;
  severity: string;
  description: string;
  status: string;
  reported_at: string;
};

type DailyLogRow = {
  id: string;
  lab_name: string;
  building: string;
  inspector_name: string;
  status: string;
  note: string;
  checked_at: string;
};

const INIT_KPIS: KpiItem[] = [
  { id: 'k1', year: 2026, area: '연구·산학', name: '학과 등재 SCI/상위저널 논문 실적', owner: '학과장·교원', unit: '편', target: 12, actual: 10, weight: 15, remark: 'OpenAlex 자동 동기화 기준' },
  { id: 'k2', year: 2026, area: '연구·산학', name: '대형 국책·산학 연구과제 수주액', owner: '교무·교원인사', unit: '억원', target: 180, actual: 164, weight: 15, remark: '이차전지·수소 대형과제 2건 협약' },
  { id: 'k3', year: 2026, area: '안전·인프라', name: '연구실 일일안전점검 준수율', owner: '구매·시설·안전', unit: '%', target: 95, actual: 92, weight: 15, remark: '현장 안전점검 이력 자동 집계' },
  { id: 'k4', year: 2026, area: '안전·인프라', name: '아차사고(Near-Miss) 시정완료율', owner: '구매·시설·안전', unit: '%', target: 95, actual: 75, weight: 10, remark: '조치중 건수 12월 재점검 예정' },
  { id: 'k5', year: 2026, area: '예산·행정', name: '연간 학과 예산 집행률', owner: '파트리더(PL)', unit: '%', target: 95, actual: 83.5, weight: 15, remark: '구글 시트 예산 마스터 실시간 연동' },
  { id: 'k6', year: 2026, area: '예산·행정', name: '구매·여비 정산 5영업일 이내 처리율', owner: '데이터·서무', unit: '%', target: 92, actual: 71, weight: 10, remark: '윤이 여비 AI 챗봇 도입으로 단축 추진' },
  { id: 'k7', year: 2026, area: '교육·인재', name: '대학원 신입생 충원율', owner: '학사·입학', unit: '%', target: 100, actual: 96, weight: 10, remark: '우수 학부생 진학 연계 강화' },
  { id: 'k8', year: 2026, area: '교육·인재', name: '졸업생 대기업·출연연·진학 취업률', owner: '계약학과·행사', unit: '%', target: 90, actual: 89, weight: 10, remark: 'LGES·삼성SDI·SK온 주요 채용 연계' },
];

const BUDGETS = [
  { cat: '연구장비·시설 유지', fund: '교비/산단', allocated: 420, spent: 355, owner: '구매·시설·IT(3545)' },
  { cat: '실험 시약·재료비', fund: '연구과제', allocated: 310, spent: 268, owner: '파트리더(3541)' },
  { cat: '연구실 안전관리 예산', fund: '안전기금', allocated: 150, spent: 112, owner: '파트리더(3541)' },
  { cat: '학생 인건비·Stipend', fund: '대학원/과제', allocated: 580, spent: 510, owner: '학사·입학(3557)' },
  { cat: '학과 운영·세미나·진로', fund: '교비', allocated: 120, spent: 74, owner: '계약학과·행사(3546)' },
];

const FALLBACK_NM: NearMissRow[] = [
  { id: 'nm1', location: '113동 308호 가스실', severity: '보통', description: 'Ar 가스 레귤레이터 압력계 미세 떨림 감지', status: '조치중', reported_at: '2026-12-01' },
  { id: 'nm2', location: '104동 412호 흄후드', severity: '높음', description: '폐액통 마개 미체결 냄새 감지 → 밀폐 완료', status: '시정완료', reported_at: '2026-11-29' },
  { id: 'nm3', location: '104동 601호 시약장', severity: '높음', description: '산화성·인화성 시약 인접 적재 → 분리 보관', status: '시정완료', reported_at: '2026-11-18' },
];

const FALLBACK_LOGS: DailyLogRow[] = [
  { id: 'dl1', lab_name: '스마트 에너지재료 연구실', building: '113동 308호', inspector_name: '김유니', status: '양호 (완료)', note: '핵심 6항목 이상 없음', checked_at: '2026-12-02 08:45' },
  { id: 'dl2', lab_name: 'JW Energy Lab', building: '104동 412호', inspector_name: '박안전', status: '불량조치', note: '수소 감지기 검교정 만료 → 교체 신청', checked_at: '2026-11-28 17:40' },
];

export default function InternalPortalPage() {
  const [tab, setTab] = useState<'pims' | 'safety' | 'budget'>('pims');
  const [kpis, setKpis] = useState<KpiItem[]>(INIT_KPIS);
  const [nearMisses, setNearMisses] = useState<NearMissRow[]>(FALLBACK_NM);
  const [dailyLogs, setDailyLogs] = useState<DailyLogRow[]>(FALLBACK_LOGS);
  const [syncResult, setSyncResult] = useState('');
  const [showReport, setShowReport] = useState(false);

  // Load live data from Supabase if available
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    void (async () => {
      const { data: nm } = await supabase.from('near_miss_reports').select('*').order('reported_at', { ascending: false }).limit(30);
      if (nm && nm.length > 0) setNearMisses(nm as NearMissRow[]);
      const { data: dl } = await supabase.from('daily_safety_logs').select('*').order('checked_at', { ascending: false }).limit(30);
      if (dl && dl.length > 0) setDailyLogs(dl as DailyLogRow[]);
    })();
  }, []);

  const totalWeight = kpis.reduce((a, k) => a + k.weight, 0);
  const weightedScore = totalWeight > 0
    ? Math.round((kpis.reduce((a, k) => a + Math.min(110, (k.actual / k.target) * 100) * k.weight, 0) / totalWeight) * 10) / 10
    : 0;
  const grade = weightedScore >= 95 ? 'S (탁월)' : weightedScore >= 88 ? 'A (우수)' : weightedScore >= 80 ? 'B (양호)' : 'C (집중개선)';
  const laggingKpis = kpis.filter((k) => (k.actual / k.target) * 100 < 80);

  function updateKpiActual(id: string, val: number) {
    setKpis((prev) => prev.map((k) => (k.id === id ? { ...k, actual: val } : k)));
  }

  async function syncGoogleSheetBudget() {
    setSyncResult('구글 시트 예산 마스터 동기화 중...');
    try {
      const res = await fetch('/api/budget-sync', { method: 'POST' });
      const data = await res.json();
      setSyncResult(data.message || '동기화 완료');
    } catch {
      setSyncResult('동기화 요청 오류가 발생했습니다.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#061428] to-[#0B1F3A] text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow">
        <div>
          <div className="text-[10px] font-extrabold tracking-widest text-amber-300 uppercase">PILLAR 02 · INTERNAL MANAGEMENT &amp; ECHE-PIMS</div>
          <h1 className="text-xl sm:text-2xl font-black mt-1">내부·교원 경영관리 포털</h1>
          <p className="text-xs text-sky-100/80 mt-1">ECHE-PIMS 학과 성과관리 · 안전 통제 과거 이력 · 구글 시트 예산 실시간 연동</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            ['pims', 'ECHE-PIMS 성과·KPI'],
            ['safety', '안전 통제·과거이력'],
            ['budget', '예산·구글시트'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k as 'pims' | 'safety' | 'budget')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                tab === k ? 'bg-amber-400 text-[#061428] shadow' : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: ECHE-PIMS */}
      {tab === 'pims' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#0B1F3A] p-4 shadow-sm">
              <div className="text-[11px] font-bold text-slate-500">2026 종합 가중 달성률</div>
              <div className="text-2xl font-black text-[#0B1F3A] mt-1">{weightedScore}% <span className="text-xs text-sky-700">{grade}</span></div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-emerald-500 p-4 shadow-sm">
              <div className="text-[11px] font-bold text-slate-500">관리 KPI 지표 수</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">{kpis.length}개</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-red-500 p-4 shadow-sm">
              <div className="text-[11px] font-bold text-slate-500">조기경보 (80% 미만)</div>
              <div className="text-2xl font-black text-red-600 mt-1">{laggingKpis.length}건</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-sky-500 p-4 shadow-sm flex flex-col justify-between">
              <div className="text-[11px] font-bold text-slate-500">본부 보고용 요약서</div>
              <button type="button" onClick={() => setShowReport((v) => !v)} className="mt-1 py-1.5 px-3 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold">
                {showReport ? '보고서 닫기' : '연말 성과보고서 보기'}
              </button>
            </div>
          </div>

          {showReport && (
            <div className="bg-sky-50/70 rounded-2xl border border-sky-200 p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0B1F3A]">2026학년도 에너지화학공학과 성과 요약 보고서 (Executive Summary)</h3>
                <button type="button" onClick={() => window.print()} className="px-3 py-1 rounded-lg bg-[#0B1F3A] text-white font-bold">인쇄 / PDF</button>
              </div>
              <p>종합 가중 달성률 <b>{weightedScore}% ({grade})</b> · 집중 개선 필요 지표: {laggingKpis.map((k) => `${k.name}(${Math.round((k.actual / k.target) * 100)}%)`).join(', ') || '없음'}</p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">영역</th>
                  <th className="py-2.5 px-3">KPI 지표명</th>
                  <th className="py-2.5 px-3">담당 파트</th>
                  <th className="py-2.5 px-2 text-right">가중치</th>
                  <th className="py-2.5 px-2 text-right">목표</th>
                  <th className="py-2.5 px-2 text-right">현재 실적 (수정 가능)</th>
                  <th className="py-2.5 px-3 text-right">달성률</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kpis.map((k) => {
                  const rate = Math.round((k.actual / k.target) * 1000) / 10;
                  const isWarn = rate < 80;
                  return (
                    <tr key={k.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-700">{k.area}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{k.name}</td>
                      <td className="py-2.5 px-3 text-slate-600">{k.owner}</td>
                      <td className="py-2.5 px-2 text-right">{k.weight}%</td>
                      <td className="py-2.5 px-2 text-right">{k.target}{k.unit}</td>
                      <td className="py-2.5 px-2 text-right">
                        <input
                          type="number"
                          step="0.1"
                          value={k.actual}
                          onChange={(e) => updateKpiActual(k.id, Number(e.target.value))}
                          className="w-20 px-2 py-1 rounded border border-sky-300 bg-sky-50/50 text-right font-bold"
                        />
                        <span className="ml-1">{k.unit}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className={`px-2 py-0.5 rounded font-black ${isWarn ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>
                          {rate}% {isWarn ? '경보' : '정상'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: SAFETY CONTROL & HISTORICAL ARCHIVE */}
      {tab === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">아차사고 제보 처리함 및 과거 이력 ({nearMisses.length}건)</h2>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {nearMisses.map((n) => (
                <div key={n.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-900">{n.location} <span className="text-red-600">[{n.severity}]</span></span>
                    <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 font-bold text-[10px]">{n.status}</span>
                  </div>
                  <p className="text-slate-700">{n.description}</p>
                  <div className="text-[10px] text-slate-400">{String(n.reported_at).slice(0, 16)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">일일안전점검 과거 이력 ({dailyLogs.length}건)</h2>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {dailyLogs.map((d) => (
                <div key={d.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-900">{d.lab_name}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">{d.status}</span>
                  </div>
                  <div className="text-slate-600">점검자: <b>{d.inspector_name}</b> · {d.note}</div>
                  <div className="text-[10px] text-slate-400">{String(d.checked_at).slice(0, 16)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BUDGET & GOOGLE SHEETS */}
      {tab === 'budget' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">UNIST ECHE 예산 집행 현황 (구글 시트 연동)</h2>
              <p className="text-slate-500">총 배정 1,580.0M · 집행 1,319.0M (83.5%)</p>
            </div>
            <div className="flex gap-2">
              <a
                href="https://docs.google.com/spreadsheets/d/1o7AVdniBuZo8i_ti9uT0fXMEeYYleaCg040S0KWJ5MY/edit"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold"
              >
                구글 시트 열기 ↗
              </a>
              <button type="button" onClick={syncGoogleSheetBudget} className="px-3 py-2 rounded-xl bg-[#0B1F3A] text-amber-300 font-bold">
                실시간 시트 동기화
              </button>
            </div>
          </div>
          {syncResult && <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold">{syncResult}</div>}
          <div className="space-y-3">
            {BUDGETS.map((b) => {
              const pct = Math.round((b.spent / b.allocated) * 1000) / 10;
              return (
                <div key={b.cat} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-900">{b.cat} <span className="text-slate-400 font-normal">({b.fund} · {b.owner})</span></span>
                    <span className="text-sky-800">{b.spent}M / {b.allocated}M ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-sky-500 to-teal-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
