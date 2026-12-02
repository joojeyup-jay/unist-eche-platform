'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function PublicPortalPage() {
  const [loc, setLoc] = useState('');
  const [severity, setSeverity] = useState<'낮음' | '보통' | '높음'>('보통');
  const [desc, setDesc] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  async function submitNearMiss(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      setStatusMsg('시범 모드: .env.local에 Supabase 키를 입력하면 DB(near_miss_reports)에 실시간 저장됩니다.');
      return;
    }
    const { error } = await supabase.from('near_miss_reports').insert({
      location: loc,
      severity,
      description: desc,
    });
    if (error) {
      setStatusMsg(`저장 오류: ${error.message}`);
    } else {
      setLoc('');
      setDesc('');
      setStatusMsg('아차사고 익명 제보가 접수되어 내부 포털 안전 통제함에 실시간 반영되었습니다.');
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-8 space-y-6">
      <div className="rounded-2xl bg-[#0B1F3A] text-white p-6">
        <div className="text-[11px] text-cyan-300 font-bold uppercase">PILLAR 01 · PUBLIC &amp; STUDENT PORTAL</div>
        <h1 className="text-2xl font-black mt-1">대외·학생 공식 포털</h1>
        <p className="text-xs text-sky-100/85 mt-1">현장 안전점검 및 아차사고 익명 제보 시 Supabase DB를 통해 내부 관리 포털에 실시간 동기화됩니다.</p>
      </div>

      <form onSubmit={submitNearMiss} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
        <h2 className="text-sm font-extrabold text-slate-900">아차사고(Near-Miss) 익명 제보</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input
            value={loc}
            onChange={(e) => setLoc(e.target.value)}
            placeholder="발생 위치 (예: 104동 412호 흄후드)"
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300"
            required
          />
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value as '낮음' | '보통' | '높음')}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
          >
            <option value="낮음">위험도: 낮음</option>
            <option value="보통">위험도: 보통</option>
            <option value="높음">위험도: 높음</option>
          </select>
        </div>
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          rows={3}
          placeholder="발견한 위험 요소나 아차사고 내용을 입력해 주세요 (제보자 정보는 저장되지 않습니다)."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
          required
        />
        <button type="submit" className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold">
          익명 제보 제출
        </button>
        {statusMsg && <p className="text-xs font-semibold text-teal-700">{statusMsg}</p>}
      </form>
    </div>
  );
}
