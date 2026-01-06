import { logger } from '@/utils/logger';
import { SignUp } from '@/lib/dataAccessLayer';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
      
      const {
        email,
        password,
        username,
        fullName,
        age,
        cpf,
        phone,
        // acceptTerms
      } = await req.json();

      const result = await SignUp(email, password, username, fullName, age, cpf, phone);
      console.log('User registered:', result);
      
      const sendEmailVerification = await fetch(`${req.nextUrl.origin}/api/auth/verifyEmail/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      
      if (!sendEmailVerification.ok) {
        logger.error('Failed to send verification email');
      }

      return NextResponse.json( { status: 200 });

      // const response = await fetch(`${req.nextUrl.origin}/api/auth/signIn`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify({ email, password })
      // });
      
      // if (!response.ok) {
      //   return NextResponse.redirect(`${req.nextUrl.origin}/signIn`, { status: 303 });
      // }



      // return response;
    } catch (error: any) {
        if (error.code === 'P2002') {
          return NextResponse.json({ error: 'Esse usuário já existe!' }, { status: 400 });
        }
        logger.error(error);
        console.log('Error during sign up:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }

}