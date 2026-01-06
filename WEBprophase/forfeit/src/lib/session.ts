import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { SessionPayload } from '@/types/users'
import { cookies } from "next/headers";

const secretKey = process.env.CRYPT_KEY
const encodedKey = new TextEncoder().encode(secretKey)
 
export async function encrypt(payload: {sessionId: string, email: string, userId: number, expiresAt: Date}) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(Math.floor(payload.expiresAt.getTime() / 1000))
    .sign(encodedKey)
}
 
export async function decrypt(session: string | undefined = '') {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload as SessionPayload
  } catch (error) {
    console.log('Failed to verify session')
  }
}

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('sessionId')
}