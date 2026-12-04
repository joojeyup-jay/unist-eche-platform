'use client';

import { useEffect, useState } from 'react';

type PortalType = 'gateway' | 'public' | 'internal' | 'aix';

export default function PortalFrame({ portal }: { portal: PortalType }) {
  const [iframeSrc, setIframeSrc] = useState(`/eche-platform.html?portal=${portal}`);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('portal')) params.set('portal', portal);
    const hash = window.location.hash || '';
    setIframeSrc(`/eche-platform.html?${params.toString()}${hash}`);
  }, [portal]);

  return (
    <iframe
      src={iframeSrc}
      title="UNIST 에너지화학공학과 통합 플랫폼"
      className="w-screen h-screen border-0 block"
      allow="geolocation; clipboard-write"
    />
  );
}
