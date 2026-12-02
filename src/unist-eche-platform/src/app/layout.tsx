import type { Metadata } from 'next';
import './globals.css';
import GlobalPortalBar from '@/components/GlobalPortalBar';
import YuniChatbot from '@/components/YuniChatbot';

export const metadata: Metadata = {
  title: 'UNIST 에너지화학공학과 (ECHE) 통합 플랫폼',
  description: '대외·학생 포털, 내부·교원 경영관리(ECHE-PIMS), AI-X 프로젝트 캠퍼스 통합 게이트웨이',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen flex flex-col">
        <GlobalPortalBar />
        <main className="flex-1">{children}</main>
        <YuniChatbot />
      </body>
    </html>
  );
}
