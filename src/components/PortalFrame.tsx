'use client';

type PortalType = 'gateway' | 'public' | 'internal' | 'aix';

export default function PortalFrame({ portal }: { portal: PortalType }) {
  return (
    <iframe
      src={`/eche-platform.html?portal=${portal}`}
      title="UNIST 에너지화학공학과 통합 플랫폼"
      className="w-screen h-screen border-0 block"
      allow="geolocation; clipboard-write"
    />
  );
}
