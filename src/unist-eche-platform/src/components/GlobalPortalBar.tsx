'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Globe, ShieldCheck, Cpu } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: '통합 게이트웨이', icon: LayoutGrid },
  { href: '/public', label: '① 대외·학생', icon: Globe },
  { href: '/internal', label: '② 내부·교원(PIMS)', icon: ShieldCheck },
  { href: '/aix', label: '③ AI-X 프로젝트', icon: Cpu },
];

export default function GlobalPortalBar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 bg-[#040D1B] text-white border-b border-sky-500/25 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" /> LIVE
          </span>
          <span>UNIST 에너지화학공학과 (ECHE)</span>
        </Link>
        <nav className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  active ? 'bg-white text-[#061428] shadow' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
