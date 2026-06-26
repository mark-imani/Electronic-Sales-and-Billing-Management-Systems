import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || "587");
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const fromEmail = process.env.FROM_EMAIL || "no-reply@example.com";

export async function sendInvoiceEmail(to: string, subject: string, html: string, attachment?: { filename: string; content: Buffer }) {
  if (!smtpHost || !smtpUser || !smtpPass) {
    throw new Error("SMTP configuration is missing. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env.local.");
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const mailOptions: any = {
    from: fromEmail,
    to,
    subject,
    html,
  };

  if (attachment) {
    mailOptions.attachments = [attachment];
  }

  const info = await transporter.sendMail(mailOptions);
  return info;
}
