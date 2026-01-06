import { PrismaClient } from '@/generated/prisma/client';
import { decrypt } from '@/lib/session';
import crypto from "crypto";
import { cookies } from "next/headers";

const prisma = new PrismaClient();

export async function verifySession() {
  try {
    const cookieStore = await cookies();
    const encryptedSession = cookieStore.get('sessionId')?.value;
    console.log('Encrypted session from cookie:', encryptedSession);
    if (!encryptedSession) {
      console.log('No sessionId cookie found');
        const error: any = new Error('No session.');
        error.type = 'NoSession';
        throw error;
    }

    const sessionPayload = await decrypt(encryptedSession);
    const sessionId = sessionPayload!.sessionId;


    const exist = await prisma.userSessions.findUnique({
        where: { sessionId },
        // include: { user: true },
    })
    // console.log('Session exists:', exist);
    if (!exist) {
      console.log('No session found');
        const error: any = new Error('No session.');
        error.type = 'NoSession';
        throw error;
    }

    return exist
  }catch (error) {
    throw error;
  }
}

export async function SignUp(email: string, password: string, username: string, fullName: string, age: number, cpf: string, phone: string) {
    try {
        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHashed = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
        const passwordToStore = `${salt}:${passwordHashed}`;

        return await prisma.$transaction(async (tx) => {
          const user = await tx.users.create({
                  data: {
                      email,
                      password: passwordToStore,
                      userName: username,
                      fullName,
                      age,
                      cpf,
                      phone,
                      createdAt: new Date(),
                  }
              });

          await tx.usersWallet.create({
              data: {
                  balance: '0.00',
                  currency: 'BRL',
                  createdAt: new Date(),
                  updatedAt: new Date(),
                  version: 1,
                  is_locked: false,
                  user: {
                      connect: { email }
                  }
              }
          });
          return user;
        });

    } catch (error) {
        throw error;
    }
}

export async function signIn(type: string, { email, password }: { email: string, password: string }) {
  console.log(`SignIn called with type: ${email}`);
  try {
    const user = await prisma.users.findUnique({
      where: { email }
    });
    
    if (!user) {
      const error: any = new Error('Invalid credentials.');
      error.type = 'CredentialsSignin';
      throw error;
    }
    console.log(password, user.password);
    const [salt, hashSalvo] = user.password.split(':');
    const hashDigitado = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
    if (hashDigitado !== hashSalvo) {
      const error: any = new Error('Invalid credentials.');
      error.type = 'CredentialsSignin';
      throw error;
    }

    const session = await prisma.userSessions.create({
      data: {
        userId: user.id,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) // 7 days
      }
    }); 
    console.log(session);
    return {sessionId: session.sessionId, userId: session.userId, expiry: session.expiresAt};
  }catch (error) {
    throw error;
  }
}

// token create to password change
export async function tokenCPC(email : string): Promise<string> {

  const token = crypto.randomBytes(64).toString("hex");
  const tokenHashed = crypto.createHash("sha256").update(token).digest("hex");

  await prisma.usersPasswordChange.create({
    data: {
      token: tokenHashed,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24 horas
      user: {
        connect: { email } 
      }
    }
  });

  return token

}

export async function recoverTokenCPC(tokenHashed: string): Promise<any> {
  try {
    const dataTokenCPC = await prisma.usersPasswordChange.findUnique({
      where: { token: tokenHashed },
      include: { user: true }
    });

    if (!dataTokenCPC) {
      throw new Error('Invalid token.');
    }
    if (dataTokenCPC.usedAt) {
      throw new Error('Token has already been used.');
    }
    if (dataTokenCPC.expiresAt < new Date()) {
      throw new Error('Token has expired.');
    }

    return dataTokenCPC;
  } catch (error) {
    throw error;
  }
}

export async function updatePasswordAndTokenCPC(dataTokenCPC: any, passwordToUpdate: string): Promise<boolean> {
  try {

    await prisma.users.update({
      where: { id: dataTokenCPC.userId },
      data: { password: passwordToUpdate }
    });

    await prisma.usersPasswordChange.update({
      where: { ChangeId: dataTokenCPC.ChangeId },
      data: { usedAt: new Date() }
    });

    return true;
  } catch (error) {
    throw error;
  }
}

// token create to verify email
export async function tokenCVE(email : string): Promise<string> {
  try {
    const token = crypto.randomBytes(64).toString("hex");
    const tokenHashed = crypto.createHash("sha256").update(token).digest("hex");

    await prisma.usersEmailVerifications.create({
      data: {
        token: tokenHashed,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24 horas
        user: {
          connect: { email } 
        }
      }
    });
    
    return token
  } catch (error) {
    throw error;
  }
}

export async function recoverTokenCVE(tokenHashed: string): Promise<any> {
  try {
    const dataTokenCVE = await prisma.usersEmailVerifications.findUnique({
      where: { token: tokenHashed },
      include: { user: true }
    });

    if (!dataTokenCVE) {
      throw new Error('Invalid token.');
    }
    if (dataTokenCVE.usedAt) {
      throw new Error('Token has already been used.');
    }
    if (dataTokenCVE.expiresAt < new Date()) {
      throw new Error('Token has expired.');
    }

    return dataTokenCVE;
  } catch (error) {
    throw error;
  }
}

export async function updatePasswordAndTokenCVE(dataTokenCVE: any): Promise<boolean> {
  try {
    await prisma.users.update({
      where: { id: dataTokenCVE.userId },
      data: { isVerified: true }
    });

    await prisma.usersEmailVerifications.update({
      where: { verificationId: dataTokenCVE.verificationId },
      data: { usedAt: new Date() },
    });

    return true;
  } catch (error) {
    throw error;
  }
}

export async function createSessionWithoutPassword(userId: number) {
  try {
    const session = await prisma.userSessions.create({
      data: {
        userId: userId,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) // 7 dias
      }
    });
    
    return session
  } catch (error) {
    throw error;
  }
}