import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';
import { SignJWT } from 'jose';
import crypto from 'crypto';

const prisma = new PrismaClient();

const secretKey = process.env.JWT_SECRET || process.env.CRYPT_KEY;
const encodedKey = new TextEncoder().encode(secretKey);

// Gerar access token JWT
async function generateAccessToken(userId: number, expiresIn: number = 3600) {
  const expiresAt = new Date(Date.now() + expiresIn * 1000);
  
  return new SignJWT({ userId, type: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(encodedKey);
}

// Gerar refresh token
async function generateRefreshToken(userId: number) {
  const token = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 dias

  await prisma.oAuthRefreshTokens.create({
    data: {
      token,
      userId,
      expiresAt,
    },
  });

  return token;
}

// SHA256 Base64URL
function sha256Base64Url(input: string): string {
  const hash = crypto.createHash('sha256').update(input).digest('base64');
  return hash
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type');
    
    let body: Record<string, string>;
    
    if (contentType?.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData();
      body = Object.fromEntries(formData.entries()) as Record<string, string>;
    } else {
      body = await request.json();
    }

    const { grant_type, code, redirect_uri, client_id, code_verifier } = body;

    // Validação de grant_type
    if (grant_type !== 'authorization_code') {
      return NextResponse.json(
        { error: 'unsupported_grant_type', error_description: 'Only authorization_code is supported' },
        { status: 400 }
      );
    }

    // Validações básicas
    if (!code || !redirect_uri || !client_id || !code_verifier) {
      return NextResponse.json(
        { error: 'invalid_request', error_description: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Buscar o código
    const codeData = await prisma.oAuthCodes.findUnique({
      where: { code },
    });

    if (!codeData) {
      return NextResponse.json(
        { error: 'invalid_grant', error_description: 'Invalid authorization code' },
        { status: 400 }
      );
    }

    // Verificar se já foi usado
    if (codeData.used) {
      return NextResponse.json(
        { error: 'invalid_grant', error_description: 'Authorization code already used' },
        { status: 400 }
      );
    }

    // Verificar se expirou
    if (codeData.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'invalid_grant', error_description: 'Authorization code expired' },
        { status: 400 }
      );
    }

    // Verificar client_id e redirect_uri
    if (codeData.clientId !== client_id || codeData.redirectUri !== redirect_uri) {
      return NextResponse.json(
        { error: 'invalid_grant', error_description: 'Client mismatch' },
        { status: 400 }
      );
    }

    // Validar PKCE
    const calculatedChallenge = sha256Base64Url(code_verifier);
    if (calculatedChallenge !== codeData.codeChallenge) {
      return NextResponse.json(
        { error: 'invalid_grant', error_description: 'Invalid code verifier' },
        { status: 400 }
      );
    }

    // Marcar como usado
    await prisma.oAuthCodes.update({
      where: { code },
      data: { used: true },
    });

    // Gerar tokens
    if (!codeData.userId) {
      return NextResponse.json(
        { error: 'server_error', error_description: 'No user associated with code' },
        { status: 500 }
      );
    }

    const expiresIn = 3600; // 1 hora
    const accessToken = await generateAccessToken(codeData.userId, expiresIn);
    const refreshToken = await generateRefreshToken(codeData.userId);

    // Buscar dados do usuário
    const user = await prisma.users.findUnique({
      where: { id: codeData.userId },
      select: { id: true, email: true, userName: true, fullName: true }
    });

    return NextResponse.json({
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: expiresIn,
      refresh_token: refreshToken,
      user: user,
    });
  } catch (error) {
    console.error('OAuth token error:', error);
    return NextResponse.json(
      { error: 'server_error', error_description: 'Internal server error' },
      { status: 500 }
    );
  }
}

