import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // 시범 테스트 시 환경변수 미설정 상태에서도 화면 미리보기 허용
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();

  // 정식 운영 시 아래 주석을 해제하여 /internal 경로 비로그인 차단 활성화
  // if (!user && request.nextUrl.pathname.startsWith('/internal')) {
  //   return NextResponse.redirect(new URL('/?login=required', request.url));
  // }
  void user;
  return response;
}

export const config = {
  matcher: ['/internal/:path*', '/aix/:path*'],
};
