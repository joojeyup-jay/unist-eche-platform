import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'UNIST 에너지화학공학과 (ECHE) 통합 디지털 캠퍼스',
  description: '대외·학생 포털, 내부·교원 경영관리(ECHE-PIMS), AI-X 프로젝트 캠퍼스 통합 플랫폼',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="m-0 p-0 overflow-hidden bg-[#F4F6F9]">{children}</body>
    </html>
  );
}
