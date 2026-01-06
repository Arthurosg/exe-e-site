import { PrismaClient } from '@/generated/prisma/client';
import { encrypt } from '@/lib/session';
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { recoverTokenCVE } from "@/lib/dataAccessLayer";
import { updatePasswordAndTokenCVE, createSessionWithoutPassword } from '@/lib/dataAccessLayer';


const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get('token');
    
    if (!token) {
      return NextResponse.redirect(`${req.nextUrl.origin}/signIn?error=token_missing`, { status: 303 });
    }
    
    const tokenHashed = crypto.createHash("sha256").update(token).digest("hex");

    const dataTokenCVE = await recoverTokenCVE(tokenHashed);
    console.log('Data Token CVE:', dataTokenCVE);

    if (!await updatePasswordAndTokenCVE(dataTokenCVE)) {
      return NextResponse.json({ error: 'Failed to verify email.' }, { status: 500 });
    }

    const session = await createSessionWithoutPassword(dataTokenCVE.user.id);

    // Encripta e salva a sessão no cookie
    const cookieStore = await cookies();
    const encryptedSession = await encrypt({ 
      sessionId: session.sessionId.toString(), 
      email: dataTokenCVE.user.email, 
      userId: session.userId, 
      expiresAt: session.expiresAt 
    });
    
    cookieStore.set('sessionId', encryptedSession, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: Math.floor((session.expiresAt.getTime() - new Date().getTime()) / 1000),
    });

    // Redireciona para o dashboard já autenticado
    return NextResponse.redirect(`${req.nextUrl.origin}/dashboard`, { status: 303 });
    
  } catch (error) {
    console.log('Error in GET /api/auth/verifyEmail/verify:', error);
    return NextResponse.redirect(`${req.nextUrl.origin}/signIn?error=verification_failed`, { status: 303 });
  }
}