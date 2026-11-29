import nodemailer from 'nodemailer';
import { env, smtpReady } from '../config/env.js';
import { HttpError } from '../lib/errors.js';

export interface OutgoingMail {
  to: string;
  subject: string;
  text: string;
  messageId?: string;
}
export interface MailReply extends OutgoingMail {
  messageId: string;
}
export async function sendMail(mail: OutgoingMail) {
  if (!smtpReady) throw new HttpError(503, 'Email is unavailable. Contact your administrator.');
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
    ...(mail.messageId ? { messageId: `<${mail.messageId}@thutanyana.org>` } : {}),
  });
}
export const sendReply = (mail: MailReply) => sendMail(mail);
