'use strict';

const nodemailer = require('nodemailer');
const { createError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
}

/**
 * Send a 6-digit email verification code via Brevo SMTP during signup.
 * Never logs the verification code or SMTP credentials.
 */
async function sendVerificationCodeEmail(toEmail, name, code) {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const transporter = createTransporter();
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

  if (!transporter || !from) {
    logger.error('Brevo SMTP is not configured (missing SMTP_HOST/SMTP_USER/SMTP_PASS/EMAIL_FROM).');
    throw createError(
      503,
      'Email verification service is not configured. Please configure Brevo SMTP settings in .env.'
    );
  }

  const safeName = String(name || 'User').replace(/[<>]/g, '');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <h2 style="margin: 0 0 12px; color: #0f172a;">Verify your PassVault account</h2>
      <p style="color: #475569; font-size: 15px; line-height: 1.5;">
        Hi ${safeName},<br/>
        Use the verification code below to complete your registration:
      </p>
      <div style="margin: 24px 0; padding: 16px; text-align: center; background: #f1f5f9; border-radius: 10px;">
        <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #4f46e5;">${code}</span>
      </div>
      <p style="color: #64748b; font-size: 13px; line-height: 1.5;">
        This code expires in <strong>2 minutes</strong>. If you did not create a PassVault account, you can safely ignore this email.
      </p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from,
      to: toEmail,
      subject: 'Your PassVault Verification Code',
      text: `Hi ${safeName},\n\nYour PassVault verification code is: ${code}\n\nThis code expires in 2 minutes.`,
      html,
    });
    logger.info(`Verification email dispatched to ${toEmail}`);
  } catch (err) {
    logger.error('Failed to send verification email via Brevo SMTP', err);
    throw createError(502, 'Failed to send verification email. Please check SMTP configuration and try again.');
  }
}

module.exports = { sendVerificationCodeEmail };
