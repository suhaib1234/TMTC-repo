import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { IItinerary } from '../models/Itinerary';

/**
 * Lightweight email service for notifications. No-op when EMAIL_ENABLED=false.
 */
class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  private ensureTransporter(): void {
    if (this.transporter) return;
    this.transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: env.smtpUser
        ? {
            user: env.smtpUser,
            pass: env.smtpPass
          }
        : undefined
    });
  }

  async sendItineraryCreated(to: string, itinerary: IItinerary): Promise<void> {
    if (!env.emailEnabled) return;
    try {
      this.ensureTransporter();
      await this.transporter!.sendMail({
        from: env.emailFrom,
        to,
        subject: `Itinerary created: ${itinerary.title}`,
        text: `Your itinerary "${itinerary.title}" to ${itinerary.destination} is created from ${itinerary.startDate.toISOString()} to ${itinerary.endDate.toISOString()}.`,
        html: `<p>Your itinerary "<strong>${itinerary.title}</strong>" to <strong>${itinerary.destination}</strong> is created from <strong>${itinerary.startDate.toISOString()}</strong> to <strong>${itinerary.endDate.toISOString()}</strong>.</p>`
      });
    } catch (error) {
      // Do not fail the request if email sending fails.
      console.warn('Email send failed', error);
    }
  }
}

export const emailService = new EmailService();


