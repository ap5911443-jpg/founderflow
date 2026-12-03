import { NextResponse } from 'next/server';
import { localVerifyEmailToken } from '@/lib/auth/session';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');
  if (!token) {
    return NextResponse.json({ verified: false, error: 'Missing token.' }, { status: 400 });
  }
  const verified = localVerifyEmailToken(token);
  if (!verified) {
    return NextResponse.json({ verified: false, error: 'Invalid or expired verification token.' }, { status: 400 });
  }
  return NextResponse.json({ verified: true });
}
