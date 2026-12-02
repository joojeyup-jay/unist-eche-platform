-- ============================================================================
-- UNIST 에너지화학공학과(ECHE) 통합 3대 포털 플랫폼
-- Supabase (PostgreSQL 15+) 데이터베이스 스키마 & RLS 권한 정책 초안
-- 작성일: 2026-12-02
-- 포함 영역: RBAC(Lv.1~4), 연구실 안전(2D/3D/일일점검/아차사고),
--            예산(구글시트 연동), ECHE-PIMS(KPI), AI-X(프로젝트/칸반),
--            윤이 AI 챗봇(pgvector RAG), 감사로그(Audit Log)
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- ----------------------------------------------------------------------------
-- 1. 구성원 프로필 및 4단계 RBAC (Lv.1 최고권한 ~ Lv.4 학생 고정)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  member_group text not null check (member_group in ('교원', '직원', '학생', '외부')),
  dept_or_lab text,
  phone_ext text,
  perm_level smallint not null default 4 check (perm_level between 1 and 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- 핵심 정책: 학생 계정은 행정·실적·예산 권한 부여 불가 (Lv.4 고정)
  constraint chk_student_fixed_lv4 check (member_group <> '학생' or perm_level = 4)
);

-- 현재 로그인 사용자의 권한 레벨 조회 헬퍼 함수
create or replace function public.current_perm_level()
returns smallint
language sql
stable
security definer
as $$
  select coalesce((select perm_level from public.profiles where id = auth.uid()), 4::smallint);
$$;

-- ----------------------------------------------------------------------------
-- 2. 연구실 마스터 & 2D/3D 레이아웃 (대외 ↔ 내부 실시간 연동)
-- ----------------------------------------------------------------------------
create table if not exists public.labs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  region text not null default 'UNIST 본캠퍼스 (울산)',
  building text not null,
  prof_name text not null,
  lat double precision not null default 35.57433,
  lng double precision not null default 129.189703,
  cols smallint not null default 8 check (cols between 4 and 14),
  rows smallint not null default 6 check (rows between 4 and 10),
  high_chem_count smallint not null default 1,
  delay_days smallint not null default 0,
  prof_unchecked_days smallint not null default 0,
  last_check_date date,
  layout_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. 일일안전점검 과거 이력 (현장 제출 → 내부 통제 & PIMS 자동 집계)
-- ----------------------------------------------------------------------------
create table if not exists public.daily_safety_logs (
  id uuid primary key default gen_random_uuid(),
  lab_id uuid references public.labs(id) on delete set null,
  lab_name text not null,
  building text not null,
  inspector_name text not null,
  status text not null check (status in ('양호 (완료)', '불량조치', '미점검')),
  checklist_json jsonb not null default '{}'::jsonb,
  prof_signed boolean not null default false,
  prof_signed_by text,
  prof_signed_at timestamptz,
  note text,
  checked_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. 아차사고(Near-Miss) 익명 제보 처리함 (제보자 식별정보 미저장)
-- ----------------------------------------------------------------------------
create table if not exists public.near_miss_reports (
  id uuid primary key default gen_random_uuid(),
  location text not null,
  severity text not null check (severity in ('낮음', '보통', '높음')),
  description text not null,
  status text not null default '접수완료' check (status in ('접수완료', '조치중', '시정완료')),
  action_note text,
  reported_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ----------------------------------------------------------------------------
-- 5. 학과 예산 마스터 (구글 시트 양방향 동기화 · Lv.1 전용)
-- ----------------------------------------------------------------------------
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  fiscal_year smallint not null default 2026,
  category text not null,
  fund_source text not null,
  allocated_million numeric(12, 2) not null default 0,
  spent_million numeric(12, 2) not null default 0,
  dday integer,
  owner_part text,
  sheet_row_key text unique,
  synced_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. 통합 연구성과 (OpenAlex 자동 수집 + 교원/행정 등록)
-- ----------------------------------------------------------------------------
create table if not exists public.research_performances (
  id uuid primary key default gen_random_uuid(),
  pub_year smallint not null,
  perf_type text not null check (perf_type in ('논문', '특허', '과제', '수상')),
  title text not null,
  prof_name text not null,
  venue_or_number text,
  source_url text,
  openalex_id text unique,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. ECHE-PIMS (학과 성과지표·KPI 관리 시스템)
-- ----------------------------------------------------------------------------
create table if not exists public.pims_kpis (
  id uuid primary key default gen_random_uuid(),
  fiscal_year smallint not null default 2026,
  area text not null check (area in ('연구·산학', '안전·인프라', '예산·행정', '교육·인재')),
  name text not null,
  owner_part text not null,
  unit text not null default '%',
  target_value numeric(12, 2) not null,
  actual_value numeric(12, 2) not null default 0,
  weight_pct numeric(5, 2) not null default 10 check (weight_pct > 0 and weight_pct <= 100),
  auto_source text check (auto_source in ('budget_exec', 'safety_daily', 'safety_nm', 'research_pubs', 'aix_linked')),
  remark text,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. AI-X Engineering Campus (프로젝트별 매니징 & 3열 칸반)
-- ----------------------------------------------------------------------------
create table if not exists public.aix_projects (
  id uuid primary key default gen_random_uuid(),
  track text not null check (track in ('AI 활용', '바이브 코딩', '피지컬 AI')),
  status text not null default '모집중' check (status in ('모집중', '진행중', '완료')),
  title text not null,
  lead_name text not null,
  summary text,
  due_date date,
  pims_linked boolean not null default false,
  score_innovation smallint default 90 check (score_innovation between 0 and 100),
  score_ax_fit smallint default 90 check (score_ax_fit between 0 and 100),
  score_impact smallint default 90 check (score_impact between 0 and 100),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.aix_project_members (
  project_id uuid references public.aix_projects(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.aix_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.aix_projects(id) on delete cascade,
  title text not null,
  assignee_name text not null,
  assignee_id uuid references public.profiles(id),
  status text not null default 'todo' check (status in ('todo', 'prog', 'done')),
  priority text not null default '보통' check (priority in ('높음', '보통', '낮음')),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. 윤이 AI FAQ 챗봇 RAG 문서 저장소 (여비 규정 제370호 등)
-- ----------------------------------------------------------------------------
create table if not exists public.faq_documents (
  id uuid primary key default gen_random_uuid(),
  doc_title text not null,
  clause_ref text,
  content text not null,
  embedding vector(768),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. 감사 로그 (권한 변경 · 예산 · KPI 변경 이력)
-- ----------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action_type text not null,
  target_label text not null,
  detail text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) 정책 설정
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.labs enable row level security;
alter table public.daily_safety_logs enable row level security;
alter table public.near_miss_reports enable row level security;
alter table public.budgets enable row level security;
alter table public.research_performances enable row level security;
alter table public.pims_kpis enable row level security;
alter table public.aix_projects enable row level security;
alter table public.aix_project_members enable row level security;
alter table public.aix_tasks enable row level security;
alter table public.faq_documents enable row level security;
alter table public.audit_logs enable row level security;

-- [profiles] 본인 조회 + Lv.1 전체 조회/권한 변경
create policy "profiles_select_self_or_lv1" on public.profiles
  for select using (auth.uid() = id or public.current_perm_level() = 1);
create policy "profiles_update_lv1_only" on public.profiles
  for update using (public.current_perm_level() = 1);

-- [labs] 대외 포털 공개 조회 + Lv.1~3 수정/등록
create policy "labs_public_read" on public.labs
  for select using (true);
create policy "labs_internal_write" on public.labs
  for all using (public.current_perm_level() <= 3);

-- [daily_safety_logs] 누구나 현장 제출 가능, 이력 조회/서명은 Lv.1~3
create policy "daily_logs_anyone_insert" on public.daily_safety_logs
  for insert with check (true);
create policy "daily_logs_internal_read" on public.daily_safety_logs
  for select using (public.current_perm_level() <= 3);
create policy "daily_logs_internal_update" on public.daily_safety_logs
  for update using (public.current_perm_level() <= 3);

-- [near_miss_reports] 익명 제보 누구나 가능, 처리함 조회·조치는 Lv.1~3
create policy "nearmiss_anyone_insert" on public.near_miss_reports
  for insert with check (true);
create policy "nearmiss_internal_manage" on public.near_miss_reports
  for select using (public.current_perm_level() <= 3);
create policy "nearmiss_internal_update" on public.near_miss_reports
  for update using (public.current_perm_level() <= 3);

-- [budgets] Lv.1 학과장·PL·관리자 전용
create policy "budgets_lv1_only" on public.budgets
  for all using (public.current_perm_level() = 1);

-- [research_performances] 공개 조회 + Lv.1~3 등록/수정
create policy "research_public_read" on public.research_performances
  for select using (true);
create policy "research_internal_write" on public.research_performances
  for all using (public.current_perm_level() <= 3);

-- [pims_kpis] 조회는 Lv.1~3, 실적·코멘트 수정은 Lv.1 및 Lv.3, 신규/삭제는 Lv.1 전용
create policy "pims_internal_read" on public.pims_kpis
  for select using (public.current_perm_level() <= 3);
create policy "pims_lv1_all" on public.pims_kpis
  for all using (public.current_perm_level() = 1);
create policy "pims_lv3_update" on public.pims_kpis
  for update using (public.current_perm_level() = 3);

-- [aix_projects & aix_tasks] 인증된 UNIST 구성원(교원·직원·학생) 협업 허용
create policy "aix_projects_public_read" on public.aix_projects
  for select using (true);
create policy "aix_projects_auth_write" on public.aix_projects
  for all using (auth.uid() is not null);
create policy "aix_members_auth_all" on public.aix_project_members
  for all using (auth.uid() is not null);
create policy "aix_tasks_auth_all" on public.aix_tasks
  for all using (auth.uid() is not null);

-- [faq_documents] 챗봇 공개 검색 + Lv.1 문서 업데이트
create policy "faq_public_read" on public.faq_documents
  for select using (true);
create policy "faq_lv1_write" on public.faq_documents
  for all using (public.current_perm_level() = 1);

-- [audit_logs] Lv.1 전용 조회, 내부 시스템 기록 허용
create policy "audit_lv1_read" on public.audit_logs
  for select using (public.current_perm_level() = 1);
create policy "audit_auth_insert" on public.audit_logs
  for insert with check (auth.uid() is not null);

-- ============================================================================
-- REALTIME PUBLICATION 활성화 (3대 포털 실시간 양방향 동기화)
-- ============================================================================
alter publication supabase_realtime add table
  public.labs,
  public.daily_safety_logs,
  public.near_miss_reports,
  public.budgets,
  public.pims_kpis,
  public.aix_projects,
  public.aix_tasks;