export function getEmailVerificationHtml(verificationUrl: string) {
  return `
    <div style="font-family: Arial, sans-serif; background-color: #f9fafb; padding: 24px;">
      <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
        <h2 style="margin-bottom: 8px;">
          Olá,! 👋
        </h2>
        <p style="margin-bottom: 16px;">
          Para ativar sua conta, clique no botão abaixo para verificar o seu e-mail:
        </p>
        <a href="${verificationUrl}" style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-bottom: 24px;">
          Verificar E-mail
        </a>
        <p style="font-size: 14px; color: #6b7280;">
          Se o botão não funcionar, copie e cole o link abaixo no seu navegador:
        </p>
        <p style="word-break: break-all; font-size: 14px; color: #2563eb;">
          ${verificationUrl}
        </p>
        <p style="margin-top: 32px; font-size: 12px; color: #9ca3af;">
          Se você não criou uma conta, ignore este e-mail.
        </p>
      </div>
    </div>
  `;
}