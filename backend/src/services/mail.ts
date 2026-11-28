import nodemailer from 'nodemailer';
import { env, smtpReady } from '../config/env.js';
import { HttpError } from '../lib/errors.js';

export interface MailReply {
  to: string;
  subject: string;
  text: string;
  messageId: string;
}
export async function sendReply(mail: MailReply) {
  if (!smtpReady) throw new HttpError(503, 'Email replies are disabled until SMTP is configured.');
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE === 'true',
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 15000,
    socketTimeout: 30000,
  });
  await transport.sendMail({
    from: env.SMTP_FROM,
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
    messageId: `<${mail.messageId}@thutanyana.org>`,
  });
}
