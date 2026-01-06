import { getEmailVerificationHtml as EmailTemplate } from '@/utils/email/templates/templateEmailVerifyAccount';
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { tokenCVE } from "@/lib/dataAccessLayer";

const resend = new Resend(process.env.RESEND_API_KEY);
console.log('Resend API Key:', process.env.RESEND_API_KEY);
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    const tokenCVEValue = await tokenCVE(email);

    const { data, error } = await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>',
      to: ['uriel.andrade@autopapo.com.br'],
      subject: 'verifique seu e-mail',
      html: EmailTemplate(`${req.nextUrl.origin}/api/auth/verifyEmail/verify?token=${tokenCVEValue}`),
    });

    if (error) {
      console.log('Error sending email verification:', error);
      return NextResponse.json(error, { status: 400 });
    }

    return NextResponse.json({ status: 200 });
  }catch (error) {
    console.log('Error in POST /api/auth/verifyEmail/send:', error);
    throw error;
  }
}