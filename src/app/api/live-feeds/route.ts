import { NextResponse } from 'next/server';

export async function GET() {
  const newsItems: { id: string; cat: string; source: string; title: string; date: string; url: string; body: string }[] = [];
  const pubItems: { id: string; year: number; type: string; title: string; prof: string; journal: string; url: string }[] = [];

  // 1) Live News RSS (Google News KR search for UNIST 에너지화학공학과)
  try {
    const rssUrl =
      'https://news.google.com/rss/search?q=' +
      encodeURIComponent('UNIST 에너지화학공학과') +
      '&hl=ko&gl=KR&ceid=KR:ko';
    const res = await fetch(rssUrl, { next: { revalidate: 1800 } });
    if (res.ok) {
      const xml = await res.text();
      const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
      items.slice(0, 8).forEach((raw, idx) => {
        const titleMatch = raw.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/);
        const linkMatch = raw.match(/<link>([\s\S]*?)<\/link>/);
        const dateMatch = raw.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
        const srcMatch = raw.match(/<source[^>]*>([\s\S]*?)<\/source>/);
        const title = (titleMatch?.[1] || titleMatch?.[2] || '').replace(/<[^>]+>/g, '').trim();
        const url = (linkMatch?.[1] || '').trim();
        const source = (srcMatch?.[1] || '실시간 뉴스').trim();
        const dt = dateMatch?.[1] ? new Date(dateMatch[1]).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
        if (title) {
          newsItems.push({
            id: 'live-news-' + idx,
            cat: source.includes('UNIST') ? 'UNIST 공식' : '언론·포털',
            source,
            title,
            date: dt,
            url,
            body: '실시간 뉴스 수집기(/api/live-feeds)를 통해 자동 동기화된 최신 기사입니다.',
          });
        }
      });
    }
  } catch {
    // fallback handled on client
  }

  // 2) Live OpenAlex Papers (UNIST Energy & Chemical Engineering)
  try {
    const oaUrl =
      'https://api.openalex.org/works?search=' +
      encodeURIComponent('UNIST Energy Chemical Engineering') +
      '&sort=publication_date:desc&per-page=6';
    const res = await fetch(oaUrl, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      (data.results || []).forEach((w: { id?: string; title?: string; publication_year?: number; primary_location?: { source?: { display_name?: string } }; doi?: string; authorships?: { author?: { display_name?: string } }[] }, idx: number) => {
        if (!w.title) return;
        const firstAuthor = w.authorships?.[0]?.author?.display_name || 'UNIST ECHE';
        pubItems.push({
          id: 'oa-live-' + idx,
          year: w.publication_year || 2026,
          type: '논문',
          title: w.title,
          prof: firstAuthor,
          journal: w.primary_location?.source?.display_name || 'International Journal',
          url: w.doi || w.id || '',
        });
      });
    }
  } catch {
    // fallback handled on client
  }

  return NextResponse.json({
    ok: true,
    syncedAt: new Date().toISOString(),
    news: newsItems,
    papers: pubItems,
  });
}
