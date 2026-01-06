import { signIn } from '@/lib/dataAccessLayer';
import { encrypt } from '@/lib/session';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const session = await signIn('credentials', { email, password });
    console.log('Login session:', session);

    const response = NextResponse.json({ sucesso: true }, { status: 200 });
    const encryptedSession = await encrypt({ sessionId: session.sessionId, email: email, userId: session.userId, expiresAt: session.expiry });
    
    response.cookies.set('sessionId', encryptedSession, {
      httpOnly: true,
      path: '/',
      maxAge: Math.floor((session.expiry.getTime() - new Date().getTime()) / 1000),
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return response;
  } catch (error: any) {
    if (error.type === 'CredentialsSignin') {
      console.log(error)
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    } else {
      console.log('SignIn error:', error);
      return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
    }
  }
}