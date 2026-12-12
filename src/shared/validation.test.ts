import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeMobileNumber,
  isValidIndianMobile,
  isValidBookingDate,
  validateAppointmentInput,
  validateEnquiryInput,
  buildWhatsAppUrl,
  buildTreatmentWhatsAppMessage,
  isValidSafeUrl,
  formatAppointmentsCsv,
  computeAvailableSlotsForDate,
  DEFAULT_BOOKING_SLOTS,
  isCampaignCurrentlyActive,
  resolveTreatmentSlugAlias,
  slugifyText,
  estimateReadingTimeMinutes,
} from './validation';

const FIXED_NOW = new Date(2026, 11, 11, 10, 0, 0); // 2026-12-11

test('normalizes Indian mobile numbers cleanly', () => {
  assert.equal(normalizeMobileNumber('+91 90132-57881'), '9013257881');
  assert.equal(normalizeMobileNumber('09013257881'), '9013257881');
  assert.equal(normalizeMobileNumber('9013257881'), '9013257881');
  assert.equal(isValidIndianMobile('+91 9013257881'), true);
  assert.equal(isValidIndianMobile('1234567890'), false);
  assert.equal(isValidIndianMobile('90132'), false);
});

test('validates appointment booking date boundaries and blocked dates', () => {
  assert.equal(isValidBookingDate('2026-12-10', FIXED_NOW), false);
  assert.equal(isValidBookingDate('2026-12-11', FIXED_NOW), true);
  assert.equal(isValidBookingDate('2027-01-15', FIXED_NOW), true);
  assert.equal(isValidBookingDate('2027-06-01', FIXED_NOW), false);
  assert.equal(isValidBookingDate('2026-02-30', FIXED_NOW), false);

  const blockedCheck = validateAppointmentInput(
    {
      patientName: 'Ananya Verma',
      mobile: '9811234567',
      treatmentSlug: 'dental-implants',
      preferredDate: '2026-12-25',
      preferredTime: '10:30 AM',
    },
    FIXED_NOW,
    [{ date: '2026-12-25', reason: 'Public Holiday' }],
  );
  assert.equal(blockedCheck.valid, false);
  assert.ok(blockedCheck.errors.preferredDate?.includes('Public Holiday'));
});

test('computeAvailableSlotsForDate handles blocked dates, inactive slots, and booked slots', () => {
  const blocked = computeAvailableSlotsForDate({
    date: '2026-12-25',
    configuredSlots: DEFAULT_BOOKING_SLOTS,
    blockedDates: [{ date: '2026-12-25', reason: 'Holiday' }],
    bookedTimes: [],
  });
  assert.equal(blocked.isBlocked, true);
  assert.equal(blocked.slots.length, 0);

  const normal = computeAvailableSlotsForDate({
    date: '2026-12-15',
    configuredSlots: [
      { time: '09:30 AM', period: 'Morning', isActive: true },
      { time: '10:00 AM', period: 'Morning', isActive: false },
      { time: '10:30 AM', period: 'Morning', isActive: true },
    ],
    blockedDates: [],
    bookedTimes: ['10:30 AM'],
  });
  assert.equal(normal.isBlocked, false);
  assert.equal(normal.slots.length, 2);
  assert.equal(normal.slots[0].available, true);
  assert.equal(normal.slots[1].available, false);
  assert.equal(normal.slots[1].reason, 'booked');
});

test('validateAppointmentInput rejects incomplete and invalid submissions', () => {
  const empty = validateAppointmentInput(
    {
      patientName: '',
      mobile: '123',
      email: 'bad-email',
      treatmentSlug: '',
      preferredDate: '2025-01-01',
      preferredTime: '',
    },
    FIXED_NOW,
  );
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.patientName);
  assert.ok(empty.errors.mobile);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.treatmentSlug);
  assert.ok(empty.errors.preferredDate);
  assert.ok(empty.errors.preferredTime);

  const good = validateAppointmentInput(
    {
      patientName: 'Ananya Verma',
      mobile: '+91 98112 34567',
      email: 'ananya@example.com',
      treatmentSlug: 'dental-implants',
      preferredDate: '2026-12-15',
      preferredTime: '10:30 AM',
      message: 'First consultation for single tooth implant.',
    },
    FIXED_NOW,
  );
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('validateEnquiryInput supports both contact form and patient concern selector', () => {
  const bad = validateEnquiryInput({ name: 'A', mobile: '555', message: 'Hi' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.mobile);
  assert.ok(bad.errors.message);

  const concernSubmission = validateEnquiryInput({
    name: 'Rohan Mehta',
    mobile: '9876543210',
    concern: 'Tooth Pain',
    preferredContactMethod: 'WhatsApp',
    message: '',
  });
  assert.equal(concernSubmission.valid, true);
});

test('isCampaignCurrentlyActive respects active flag and date boundaries', () => {
  assert.equal(
    isCampaignCurrentlyActive(
      { isActive: false, startDate: '2026-12-01', endDate: '2026-12-31' },
      '2026-12-12',
    ),
    false,
  );
  assert.equal(
    isCampaignCurrentlyActive(
      { isActive: true, startDate: '2026-12-01', endDate: '2026-12-31' },
      '2026-12-12',
    ),
    true,
  );
  assert.equal(
    isCampaignCurrentlyActive(
      { isActive: true, startDate: '2026-12-15', endDate: '2026-12-31' },
      '2026-12-12',
    ),
    false,
  );
  assert.equal(
    isCampaignCurrentlyActive(
      { isActive: true, startDate: '2026-12-01', endDate: '2026-12-10' },
      '2026-12-12',
    ),
    false,
  );
});

test('resolves treatment route aliases, slugs, and reading times accurately', () => {
  assert.equal(resolveTreatmentSlugAlias('root-canal'), 'root-canal-treatment');
  assert.equal(resolveTreatmentSlugAlias('braces'), 'dental-braces');
  assert.equal(resolveTreatmentSlugAlias('dental-implants'), 'dental-implants');
  assert.equal(slugifyText("Children's First Dental Visit!"), 'childrens-first-dental-visit');
  assert.equal(estimateReadingTimeMinutes('word '.repeat(450)), 3);
});

test('buildWhatsAppUrl and treatment message builders construct proper links', () => {
  const url = buildWhatsAppUrl('9013257881', 'Hello clinic');
  assert.equal(url, 'https://wa.me/919013257881?text=Hello%20clinic');
  const msg = buildTreatmentWhatsAppMessage('Dental Implants');
  assert.ok(msg.includes('Dental Implants'));
});

test('isValidSafeUrl blocks javascript and unsafe schemes', () => {
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
  assert.equal(isValidSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isValidSafeUrl('//evil.example/path'), false);
  assert.equal(isValidSafeUrl('https://share.google/iVEN4daDcwW9xX6g'), true);
  assert.equal(isValidSafeUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isValidSafeUrl('#appointment'), true);
});

test('formatAppointmentsCsv escapes commas and neutralizes formula cells', () => {
  const csv = formatAppointmentsCsv([
    {
      referenceCode: 'DPDH-261211-1001',
      patientName: '=CMD()',
      mobile: '9876543210',
      email: '',
      treatmentName: 'Scaling, Polishing',
      preferredDate: '2026-12-15',
      preferredTime: '10:30 AM',
      status: 'New',
      message: 'Sensitive tooth',
      createdAt: '2026-12-11T10:00:00.000Z',
    },
  ]);
  assert.ok(csv.includes("'=CMD()"));
  assert.ok(csv.includes('"Scaling, Polishing"'));
});
