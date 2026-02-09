import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password } = body;

  
  const res = await fetch('https://fe-hiring-rest-api.vercel.app/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    headers: { 'Content-Type': 'application/json' },
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json({ error: 'Login failed' }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set('access_token', data.token, {
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24, // 1일
  });

  return NextResponse.json({ success: true });
}