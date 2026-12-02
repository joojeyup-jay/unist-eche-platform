import { NextResponse } from 'next/server';

export async function POST() {
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_BUDGET_URL;
  if (!appsScriptUrl) {
    return NextResponse.json({
      ok: true,
      message:
        '시범 모드: .env.local에 GOOGLE_APPS_SCRIPT_BUDGET_URL을 등록하면 UNIST 예산관리 구글 시트와 서버 측에서 안전하게 양방향 동기화됩니다.',
    });
  }

  try {
    const res = await fetch(appsScriptUrl, {
      headers: { 'X-ECHE-Secret': process.env.GOOGLE_APPS_SCRIPT_SECRET || '' },
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json({ ok: true, message: '구글 시트 예산 동기화 완료', data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: `구글 시트 연동 오류: ${err instanceof Error ? err.message : 'unknown'}` },
      { status: 500 }
    );
  }
}
