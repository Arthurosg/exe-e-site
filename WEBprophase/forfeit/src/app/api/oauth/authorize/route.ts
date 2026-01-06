import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';
import { decrypt } from '@/lib/session';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const prisma = new PrismaClient();

// Clientes OAuth válidos
const VALID_CLIENTS: Record<string, { redirectUris: string[] }> = {
  desktop_app: {
    redirectUris: ['prophase://callback']
  }
};

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const clientId = searchParams.get('client_id');
    const responseType = searchParams.get('response_type');
    const redirectUri = searchParams.get('redirect_uri');
    const codeChallenge = searchParams.get('code_challenge');
    const codeChallengeMethod = searchParams.get('code_challenge_method');

    // Validações básicas
    if (!clientId || !redirectUri || !codeChallenge || !responseType) {
      return NextResponse.json(
        { error: 'invalid_request', error_description: 'Missing required parameters' },
        { status: 400 }
      );
    }

    if (responseType !== 'code') {
      return NextResponse.json(
        { error: 'unsupported_response_type', error_description: 'Only code is supported' },
        { status: 400 }
      );
    }

    if (codeChallengeMethod !== 'S256') {
      return NextResponse.json(
        { error: 'invalid_request', error_description: 'Only S256 is supported' },
        { status: 400 }
      );
    }

    // Validar client_id e redirect_uri
    const client = VALID_CLIENTS[clientId];
    if (!client) {
      return NextResponse.json(
        { error: 'invalid_client', error_description: 'Unknown client' },
        { status: 400 }
      );
    }

    if (!client.redirectUris.includes(redirectUri)) {
      return NextResponse.json(
        { error: 'invalid_request', error_description: 'Invalid redirect_uri' },
        { status: 400 }
      );
    }

    // Verificar se o usuário está autenticado
    const cookieStore = await cookies();
    const encryptedSession = cookieStore.get('sessionId')?.value;

    if (!encryptedSession) {
      // Usuário não autenticado - redirecionar para login
      const loginUrl = new URL('/signIn/login', request.nextUrl.origin);
      loginUrl.searchParams.set('oauth_redirect', request.nextUrl.href);
      return NextResponse.redirect(loginUrl);
    }

    // Verificar sessão
    const sessionPayload = await decrypt(encryptedSession);
    if (!sessionPayload) {
      const loginUrl = new URL('/signIn/login', request.nextUrl.origin);
      loginUrl.searchParams.set('oauth_redirect', request.nextUrl.href);
      return NextResponse.redirect(loginUrl);
    }

    const session = await prisma.userSessions.findUnique({
      where: { sessionId: sessionPayload.sessionId },
    });

    if (!session || session.expiresAt < new Date()) {
      const loginUrl = new URL('/signIn/login', request.nextUrl.origin);
      loginUrl.searchParams.set('oauth_redirect', request.nextUrl.href);
      return NextResponse.redirect(loginUrl);
    }

    // Gerar authorization code
    const code = crypto.randomBytes(32).toString('hex');

    // Salvar no banco
    await prisma.oAuthCodes.create({
      data: {
        code,
        clientId,
        redirectUri,
        codeChallenge,
        expiresAt: new Date(Date.now() + 60 * 1000), // 60 segundos
        userId: session.userId,
      },
    });

    // Redirecionar com o code
    const callbackUrl = new URL(redirectUri);
    callbackUrl.searchParams.set('code', code);

    return NextResponse.redirect(callbackUrl.toString());
  } catch (error) {
    console.error('OAuth authorize error:', error);
    return NextResponse.json(
      { error: 'server_error', error_description: 'Internal server error' },
      { status: 500 }
    );
  }
}

