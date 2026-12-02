import Link from 'next/link';
import { Globe, ShieldCheck, Cpu } from 'lucide-react';

const PILLARS = [
  {
    href: '/public',
    badge: '01 · PUBLIC & STUDENT',
    title: '대외·학생 공식 포털',
    sub: '외부 방문자 · 학부생 · 대학원생',
    desc: '교원 35명 연구실 안내, 현장 일일안전점검 및 아차사고 익명 제보, 4대 채용플랫폼 진로·채용 정보를 제공합니다.',
    cta: '대외·학생 포털 입장하기',
    icon: Globe,
    accent: 'text-sky-700 bg-sky-50',
  },
  {
    href: '/internal',
    badge: '02 · MANAGEMENT & PIMS',
    title: '내부·교원 경영관리 포털',
    sub: '학과장 · PL · 교원 · 행정실',
    desc: '2D/3D 연구실 안전 통제, 구글 시트 양방향 예산 관리, ECHE-PIMS 학과 KPI 성과관리와 RBAC 권한 제어를 지원합니다.',
    cta: '내부·교원 포털 입장하기',
    icon: ShieldCheck,
    accent: 'text-amber-800 bg-amber-50',
  },
  {
    href: '/aix',
    badge: '03 · AI-X CAMPUS',
    title: 'AI-X 프로젝트 매니징 캠퍼스',
    sub: 'AI 활용 · 바이브 코딩 · 피지컬 AI',
    desc: 'AX 프로젝트 탐색, 팀 협업 3열 칸반 보드, 통합 할 일(My Tasks)과 ECHE-PIMS 성과 연계를 한곳에서 운영합니다.',
    cta: 'AI-X 프로젝트 포털 입장하기',
    icon: Cpu,
    accent: 'text-teal-700 bg-teal-50',
  },
];

export default function GatewayPage() {
  return (
    <div className="yuni-gateway-bg min-h-[calc(100vh-48px)] py-10 px-5 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-9">
        <section className="soft-glass rounded-[32px] p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-sky-200 text-[11px] font-bold text-sky-900">
              <span className="w-2 h-2 rounded-full bg-teal-400" />
              UNIST School of Energy &amp; Chemical Engineering
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-[#0B1F3A] leading-tight">
              에너지와 AI가 만나는 공간,<br />
              <span className="bg-gradient-to-r from-[#0B4F7A] via-[#0E7490] to-[#0D9488] bg-clip-text text-transparent">
                UNIST 에너지화학공학과
              </span>
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              하나의 통합 게이트웨이에서 <b>대외·학생 공식 포털</b>, <b>내부·교원 경영관리(PIMS)</b>,
              <b> AI-X 프로젝트 캠퍼스</b>까지 실시간 데이터 기반으로 연결됩니다.
            </p>
          </div>
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-60 h-60 sm:w-72 sm:h-72 rounded-[36px] bg-white/95 p-2.5 shadow-xl border border-white yuni-float overflow-hidden">
              <img
                src="/images/yuni-mascot.jpg"
                alt="UNIST 마스코트 윤이"
                className="w-full h-full object-cover rounded-[28px]"
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PILLARS.map(({ href, badge, title, sub, desc, cta, icon: Icon, accent }) => (
            <Link
              key={href}
              href={href}
              className="soft-glass rounded-3xl p-6 sm:p-7 flex flex-col justify-between hover:-translate-y-1 transition duration-300 group"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-extrabold text-slate-500">{badge}</span>
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#0B1F3A]">{title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
              <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-[#0B1F3A] group-hover:text-teal-700">
                <span>{cta}</span>
                <span>→</span>
              </div>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
