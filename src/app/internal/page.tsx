'use client';

import { useState } from 'react';

export default function InternalPortalPage() {
  const [syncResult, setSyncResult] = useState('');

  async function syncGoogleSheetBudget() {
    setSyncResult('구글 시트 예산 마스터 동기화 중...');
    try {
      const res = await fetch('/api/budget-sync', { method: 'POST' });
      const data = await res.json();
      setSyncResult(data.message || '동기화 응답을 받았습니다.');
    } catch {
      setSyncResult('동기화 요청 중 오류가 발생했습니다.');
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-8 space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#061428] to-[#0B1F3A] text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] text-amber-300 font-bold uppercase">PILLAR 02 · INTERNAL MANAGEMENT &amp; ECHE-PIMS</div>
          <h1 className="text-2xl font-black mt-1">내부·교원 경영관리 포털</h1>
          <p className="text-xs text-sky-100/85 mt-1">Supabase RLS(Lv.1~Lv.3)로 보호되는 예산·ECHE-PIMS KPI·안전 통제 공간입니다.</p>
        </div>
        <button
          type="button"
          onClick={syncGoogleSheetBudget}
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#061428] text-xs font-extrabold"
        >
          구글 시트 예산 동기화
        </button>
      </div>
      {syncResult && (
        <div className="p-4 rounded-xl bg-white border border-amber-200 text-xs font-semibold text-amber-900">
          {syncResult}
        </div>
      )}
    </div>
  );
}
