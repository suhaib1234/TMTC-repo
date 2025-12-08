import { emailService } from '../../src/services/emailService';
import { env } from '../../src/config/env';

// Mock nodemailer transport
const sendMailMock = jest.fn();
jest.mock('nodemailer', () => ({
  createTransport: () => ({
    sendMail: (...args: unknown[]) => sendMailMock(...args)
  })
}));

describe('emailService (unit)', () => {
  const sampleItinerary: any = {
    title: 'Sample Trip',
    destination: 'Paris',
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-01-05')
  };

  afterEach(() => {
    sendMailMock.mockReset();
  });

  it('skips sending when EMAIL_ENABLED is false', async () => {
    (env as any).emailEnabled = false;
    await emailService.sendItineraryCreated('user@example.com', sampleItinerary);
    expect(sendMailMock).not.toHaveBeenCalled();
  });

  it('sends email when EMAIL_ENABLED is true', async () => {
    (env as any).emailEnabled = true;
    await emailService.sendItineraryCreated('user@example.com', sampleItinerary);
    expect(sendMailMock).toHaveBeenCalledTimes(1);
    const callArgs = sendMailMock.mock.calls[0][0];
    expect(callArgs.to).toBe('user@example.com');
    expect(callArgs.subject).toContain('Sample Trip');
  });
});


