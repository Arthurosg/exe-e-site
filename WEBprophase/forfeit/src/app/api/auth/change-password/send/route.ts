import { tokenCPC } from '@/lib/dataAccessLayer';
import { getPasswordChangeHtml as EmailTemplate } from '@/utils/email/templates/templateEmailChangePassword';
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
try {
    const { email } = await req.json();
    const tokenCPCValue = await tokenCPC(email);

    const { data, error } = await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>',
      to: [email],
      subject: 'verifique seu e-mail',
      html: EmailTemplate(`${req.nextUrl.origin}/change-password/verify?token=${tokenCPCValue}`),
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