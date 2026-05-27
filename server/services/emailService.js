const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = null;
    this.init();
  }

  init() {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
      logger.info('Email service initialized');
    } else {
      logger.warn('Email credentials not configured. Emails will not be sent.');
    }
  }

  isAvailable() {
    return !!this.transporter;
  }

  async sendMail({ to, subject, text, html }) {
    if (!this.isAvailable()) {
      logger.warn(`Email not sent (service unavailable): ${to} - ${subject}`);
      return false;
    }

    try {
      await this.transporter.sendMail({
        from: `"FinTrack AI" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html,
      });
      logger.info(`Email sent: ${to} - ${subject}`);
      return true;
    } catch (error) {
      logger.error(`Email error: ${error.message}`);
      return false;
    }
  }

  async sendWelcomeEmail(email, name) {
    return this.sendMail({
      to: email,
      subject: 'Welcome to FinTrack AI!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #6366f1;">Welcome to FinTrack AI! 🎉</h1>
          <p>Hi ${name},</p>
          <p>Thank you for joining FinTrack AI! We're excited to help you take control of your finances.</p>
          <p>With FinTrack AI you can:</p>
          <ul>
            <li>Track income and expenses</li>
            <li>Set and manage budgets</li>
            <li>Get AI-powered financial insights</li>
            <li>Export reports</li>
          </ul>
          <p>Start tracking your finances today!</p>
          <p>Best regards,<br/>The FinTrack AI Team</p>
        </div>
      `,
    });
  }

  async sendPasswordResetEmail(email, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    return this.sendMail({
      to: email,
      subject: 'FinTrack AI - Password Reset',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #6366f1;">Password Reset Request</h1>
          <p>You requested a password reset. Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #6366f1; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 8px; font-size: 16px;">
              Reset Password
            </a>
          </div>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <p>Best regards,<br/>The FinTrack AI Team</p>
        </div>
      `,
    });
  }

  async sendBudgetAlertEmail(email, name, category, limit, spent) {
    return this.sendMail({
      to: email,
      subject: `⚠️ Budget Alert: ${category} limit reached`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #f59e0b;">Budget Alert ⚠️</h1>
          <p>Hi ${name},</p>
          <p>Your <strong>${category}</strong> budget is running low:</p>
          <ul>
            <li>Budget Limit: $${limit.toFixed(2)}</li>
            <li>Spent: $${spent.toFixed(2)}</li>
            <li>Remaining: $${Math.max(0, limit - spent).toFixed(2)}</li>
          </ul>
          <p>Review your spending and adjust if needed.</p>
          <p>Best regards,<br/>The FinTrack AI Team</p>
        </div>
      `,
    });
  }
}

module.exports = new EmailService();
