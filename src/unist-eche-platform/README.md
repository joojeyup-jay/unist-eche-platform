# UNIST 에너지화학공학과(ECHE) 통합 3대 포털 플랫폼

> **하나의 껍데기 · 3개의 알맹이** (Next.js 15 App Router + Supabase Realtime + Google Sheets)

## 포함 구성
- `/` — **통합 게이트웨이** (UNIST 마스코트 윤이 · 실시간 요약 지표 · 3대 포털 진입)
- `/public` — **① 대외·학생 공식 포털** (현장 일일안전점검 · 아차사고 익명 제보 → Supabase 실시간 저장)
- `/internal` — **② 내부·교원 관리 포털** (ECHE-PIMS 성과·KPI · 구글 시트 예산 동기화 · 실시간 안전 통제)
- `/aix` — **③ AI-X 프로젝트 캠퍼스** (`AI 활용 · 바이브 코딩 · 피지컬 AI` 프로젝트 탐색 · 3열 칸반 보드)
- `/api/budget-sync` — Lv.1 권한 검증 후 구글 시트 Apps Script와 동기화하는 서버 프록시
- `/api/chat-faq` — UNIST 여비 규정 제370호(25.01.03) & 여비업무 처리기준(25.1) 윤이 AI 챗봇 API

## 5분 시범 배포 가이드 (GitHub + Vercel + Supabase)
1. **Supabase DB 초기화**
   - [Supabase](https://supabase.com)에서 새 프로젝트 생성 → `SQL Editor` 열기
   - `supabase/migrations/001_init.sql` 내용을 붙여넣고 `Run` 클릭
2. **로컬 실행 테스트**
   ```bash
   cp .env.example .env.local
   # .env.local에 Supabase URL 및 Anon Key 입력
   npm install
   npm run dev
   ```
3. **GitHub 업로드 & Vercel 자동 배포**
   - 이 폴더를 GitHub 저장소에 `git push`
   - [Vercel](https://vercel.com)에서 해당 저장소 Import → `.env.example` 항목을 Environment Variables에 등록 → `Deploy` 클릭
   - 이후 코드를 수정해 `git push`할 때마다 1~2분 안에 자동 배포됩니다.
