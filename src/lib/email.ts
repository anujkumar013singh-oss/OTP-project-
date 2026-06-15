import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.BREVO_EMAIL,
    pass: process.env.BREVO_SMTP_KEY,
  },
})

const fromEmail = process.env.BREVO_FROM_EMAIL || process.env.BREVO_EMAIL

export async function sendOTPEmail(to: string, otp: string) {
  await transporter.sendMail({
    from: `"Vaultex Auth" <${fromEmail}>`,
    to,
    subject: 'Your OTP Code',
    html: `
      <div style="font-family:'Inter',Arial,sans-serif;background:#0A0F1E;padding:48px 24px;min-height:100vh;">
        <div style="max-width:480px;margin:0 auto;">

          <div style="text-align:center;margin-bottom:44px;">
            <div style="display:inline-block;background:rgba(248,250,252,0.05);border:1px solid rgba(248,250,252,0.1);border-radius:16px;padding:16px 32px;">
              <span style="font-family:'Space Grotesk',Arial,sans-serif;font-size:22px;font-weight:700;color:#F8FAFC;letter-spacing:-0.5px;">◆ Vaultex</span>
            </div>
          </div>

          <div style="background:linear-gradient(180deg,#111827 0%,#0D1425 100%);border:1px solid rgba(248,250,252,0.1);border-radius:24px;padding:44px 36px;position:relative;overflow:hidden;">

            <div style="position:absolute;top:-60px;right:-60px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(248,250,252,0.04) 0%,transparent 70%);"></div>
            <div style="position:absolute;bottom:-40px;left:-40px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(248,250,252,0.03) 0%,transparent 70%);"></div>

            <div style="position:relative;z-index:1;">
              <div style="display:inline-block;background:rgba(248,250,252,0.06);border-radius:6px;padding:4px 12px;margin-bottom:16px;">
                <span style="font-size:11px;font-weight:600;color:#94A3B8;letter-spacing:1.5px;text-transform:uppercase;">Security Verification</span>
              </div>

              <h1 style="font-family:'Space Grotesk',Arial,sans-serif;font-size:30px;font-weight:700;color:#F8FAFC;margin:0 0 10px;letter-spacing:-0.5px;line-height:1.2;">Verify your identity</h1>
              <p style="font-size:14px;color:#6B7280;margin:0 0 36px;line-height:1.7;">Use the code below to complete your request. It expires in <strong style="color:#9CA3AF;">10 minutes</strong>.</p>

              <div style="background:linear-gradient(135deg,#0A0F1E 0%,#111827 100%);border:1px solid rgba(248,250,252,0.15);border-radius:16px;padding:32px 24px;text-align:center;margin-bottom:32px;box-shadow:0 8px 32px rgba(0,0,0,0.3);">
                <p style="font-size:10px;font-weight:600;color:#6B7280;letter-spacing:4px;text-transform:uppercase;margin:0 0 18px;">One-Time Code</p>
                <div style="font-family:'Space Grotesk',Arial,sans-serif;font-size:52px;font-weight:700;color:#F8FAFC;letter-spacing:18px;line-height:1;margin-bottom:4px;">${otp}</div>
                <div style="width:60%;height:1px;background:linear-gradient(90deg,transparent,rgba(248,250,252,0.15),transparent);margin:16px auto 0;"></div>
              </div>

              <div style="background:rgba(248,250,252,0.03);border:1px solid rgba(248,250,252,0.08);border-radius:12px;padding:16px 20px;margin-bottom:32px;">
                <table style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td style="width:24px;vertical-align:top;padding:0;">
                      <span style="font-size:15px;color:#94A3B8;">⚠️</span>
                    </td>
                    <td style="padding:0 0 0 12px;">
                      <p style="font-size:13px;color:#9CA3AF;margin:0;line-height:1.6;">Never share this code with anyone. Vaultex will never ask for your OTP via phone, email, or chat.</p>
                    </td>
                  </tr>
                </table>
              </div>

              <div style="border-top:1px solid rgba(248,250,252,0.06);margin-bottom:24px;"></div>

              <p style="font-size:12px;color:#4B5563;text-align:center;margin:0;line-height:1.7;">If you didn't request this, you can safely ignore this email.<br>Your account remains secure.</p>
            </div>
          </div>

          <div style="text-align:center;margin-top:28px;">
            <p style="font-size:11px;color:#374151;margin:0 0 4px;">Sent by Vaultex · Secure Authentication</p>
            <p style="font-size:10px;color:#2A2A3E;margin:0;">This is an automated message, please do not reply.</p>
          </div>
        </div>
      </div>
    `,
  })
}
