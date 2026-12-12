export type AppointmentStatus = 'New' | 'Confirmed' | 'Completed' | 'Cancelled';

export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'New',
  'Confirmed',
  'Completed',
  'Cancelled',
];

export const PATIENT_CONCERN_OPTIONS = [
  'Missing Teeth',
  'Tooth Pain',
  'Yellow Teeth',
  'Crooked Teeth',
  'Gum Problems',
  'Dental Check-up',
  'Other',
] as const;

export type PatientConcernOption = (typeof PATIENT_CONCERN_OPTIONS)[number];

export const CONTACT_METHOD_OPTIONS = ['Phone Call', 'WhatsApp', 'Email'] as const;

export const BLOG_CATEGORIES = [
  'Dental Implants',
  'Oral Hygiene',
  'Cosmetic Dentistry',
  "Children's Dentistry",
  'Dental Treatments',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface BookingSlotConfig {
  time: string;
  period: 'Morning' | 'Evening';
  isActive: boolean;
}

export interface BlockedDateConfig {
  date: string; // YYYY-MM-DD
  reason: string;
}

export const DEFAULT_BOOKING_SLOTS: BookingSlotConfig[] = [
  { time: '09:30 AM', period: 'Morning', isActive: true },
  { time: '10:00 AM', period: 'Morning', isActive: true },
  { time: '10:30 AM', period: 'Morning', isActive: true },
  { time: '11:00 AM', period: 'Morning', isActive: true },
  { time: '11:30 AM', period: 'Morning', isActive: true },
  { time: '12:00 PM', period: 'Morning', isActive: true },
  { time: '12:30 PM', period: 'Morning', isActive: true },
  { time: '04:00 PM', period: 'Evening', isActive: true },
  { time: '04:30 PM', period: 'Evening', isActive: true },
  { time: '05:00 PM', period: 'Evening', isActive: true },
  { time: '05:30 PM', period: 'Evening', isActive: true },
  { time: '06:00 PM', period: 'Evening', isActive: true },
  { time: '06:30 PM', period: 'Evening', isActive: true },
  { time: '07:00 PM', period: 'Evening', isActive: true },
  { time: '07:30 PM', period: 'Evening', isActive: true },
];

export const APPOINTMENT_TIME_SLOTS = DEFAULT_BOOKING_SLOTS.map((s) => s.time);

export interface AppointmentPayload {
  patientName: string;
  mobile: string;
  email?: string;
  treatmentSlug: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
}

export interface EnquiryPayload {
  name: string;
  mobile: string;
  email?: string;
  subject?: string;
  concern?: string;
  preferredContactMethod?: string;
  source?: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Normalizes an Indian mobile number by stripping whitespace, hyphens, and leading +91 / 0.
 */
export function normalizeMobileNumber(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  const normalized = normalizeMobileNumber(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function isValidEmail(raw: string): boolean {
  const trimmed = (raw || '').trim();
  if (!trimmed) return true; // optional field
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function slugifyText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function estimateReadingTimeMinutes(text: string): number {
  const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Resolves friendly treatment route aliases (e.g. /treatments/root-canal -> root-canal-treatment).
 */
export function resolveTreatmentSlugAlias(slug: string): string {
  const clean = (slug || '').trim().toLowerCase();
  const aliases: Record<string, string> = {
    'root-canal': 'root-canal-treatment',
    braces: 'dental-braces',
    'orthodontics-and-braces': 'dental-braces',
    'crowns-bridges': 'crowns-and-bridges',
    'scaling-polishing': 'scaling-and-polishing',
    'general-checkup': 'general-dental-check-up',
  };
  return aliases[clean] || clean;
}

/**
 * Returns today's date in YYYY-MM-DD format for local/IST date comparison.
 */
export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMaxBookingIsoDate(now: Date = new Date(), daysAhead = 90): string {
  const maxDate = new Date(now.getTime());
  maxDate.setDate(maxDate.getDate() + daysAhead);
  return getTodayIsoDate(maxDate);
}

export function isValidBookingDate(dateStr: string, now: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return false;
  }
  const todayStr = getTodayIsoDate(now);
  const maxStr = getMaxBookingIsoDate(now, 90);
  return dateStr >= todayStr && dateStr <= maxStr;
}

export function isDateBlocked(
  dateStr: string,
  blockedDates: BlockedDateConfig[],
): BlockedDateConfig | null {
  return blockedDates.find((b) => b.date === dateStr) || null;
}

export function computeAvailableSlotsForDate(params: {
  date: string;
  configuredSlots: BookingSlotConfig[];
  blockedDates: BlockedDateConfig[];
  bookedTimes: string[];
}): {
  isBlocked: boolean;
  blockedReason: string;
  slots: Array<{
    time: string;
    period: 'Morning' | 'Evening';
    available: boolean;
    reason?: 'booked' | 'closed';
  }>;
} {
  const blocked = isDateBlocked(params.date, params.blockedDates);
  if (blocked) {
    return {
      isBlocked: true,
      blockedReason: blocked.reason || 'Hospital closed on this date.',
      slots: [],
    };
  }

  const bookedSet = new Set(params.bookedTimes.map((t) => t.trim()));
  const activeSlots = params.configuredSlots.filter((s) => s.isActive);

  return {
    isBlocked: false,
    blockedReason: '',
    slots: activeSlots.map((slot) => {
      const isBooked = bookedSet.has(slot.time);
      return {
        time: slot.time,
        period: slot.period,
        available: !isBooked,
        reason: isBooked ? 'booked' : undefined,
      };
    }),
  };
}

export function isCampaignCurrentlyActive(
  campaign: { isActive: boolean; startDate: string; endDate: string },
  todayIso: string = getTodayIsoDate(),
): boolean {
  if (!campaign.isActive) return false;
  if (campaign.startDate && todayIso < campaign.startDate) return false;
  if (campaign.endDate && todayIso > campaign.endDate) return false;
  return true;
}

export function validateAppointmentInput(
  input: AppointmentPayload,
  now: Date = new Date(),
  blockedDates: BlockedDateConfig[] = [],
): ValidationResult {
  const errors: Record<string, string> = {};

  const name = (input.patientName || '').trim();
  if (name.length < 2) {
    errors.patientName = 'Please enter the patient full name (at least 2 characters).';
  } else if (name.length > 100) {
    errors.patientName = 'Patient name must be under 100 characters.';
  }

  if (!isValidIndianMobile(input.mobile || '')) {
    errors.mobile = 'Please enter a valid 10-digit Indian mobile number.';
  }

  if (input.email && !isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address or leave this field blank.';
  }

  if (!(input.treatmentSlug || '').trim()) {
    errors.treatmentSlug = 'Please select a dental treatment or check-up.';
  }

  if (!input.preferredDate) {
    errors.preferredDate = 'Please select a preferred appointment date.';
  } else if (!isValidBookingDate(input.preferredDate, now)) {
    errors.preferredDate = 'Please choose a valid date from today up to 90 days ahead.';
  } else {
    const blocked = isDateBlocked(input.preferredDate, blockedDates);
    if (blocked) {
      errors.preferredDate = `Selected date is unavailable (${blocked.reason || 'Clinic holiday'}). Please pick another date.`;
    }
  }

  if (!(input.preferredTime || '').trim()) {
    errors.preferredTime = 'Please select a preferred appointment time slot.';
  }

  if (input.message && input.message.trim().length > 600) {
    errors.message = 'Additional notes must be under 600 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateEnquiryInput(input: EnquiryPayload): ValidationResult {
  const errors: Record<string, string> = {};

  if ((input.name || '').trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!isValidIndianMobile(input.mobile || '')) {
    errors.mobile = 'Please enter a valid 10-digit mobile number.';
  }
  if (input.email && !isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  const msg = (input.message || '').trim();
  const hasConcern = Boolean((input.concern || '').trim());
  if (!hasConcern && msg.length < 5) {
    errors.message = 'Please enter a brief message (at least 5 characters).';
  } else if (msg.length > 1000) {
    errors.message = 'Message must be under 1000 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isValidSafeUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/')) return true;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 2_500_000;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = (phoneDigits || '919013257881').replace(/\D/g, '');
  const withCountry = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}

export function buildTreatmentWhatsAppMessage(treatmentTitle: string): string {
  return [
    'Hello Dr Pawar Dental Hospital,',
    `I would like to enquire about ${treatmentTitle} and consultation availability in Mayur Vihar Phase 3.`,
    'Please share suitable appointment timings. Thank you.',
  ].join('\n');
}

export function buildAppointmentWhatsAppMessage(params: {
  referenceCode: string;
  patientName: string;
  treatmentName: string;
  preferredDate: string;
  preferredTime: string;
}): string {
  return [
    'Hello Dr Pawar Dental Hospital,',
    `I have submitted an appointment request (Ref: ${params.referenceCode}).`,
    `Patient Name: ${params.patientName}`,
    `Treatment: ${params.treatmentName}`,
    `Preferred Date: ${params.preferredDate}`,
    `Preferred Time: ${params.preferredTime}`,
    'Please confirm my appointment slot. Thank you.',
  ].join('\n');
}

export function generateAppointmentReference(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DPDH-${yy}${mm}${dd}-${rand}`;
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function formatAppointmentsCsv(
  rows: Array<{
    referenceCode: string;
    patientName: string;
    mobile: string;
    email: string;
    treatmentName: string;
    preferredDate: string;
    preferredTime: string;
    status: string;
    message: string;
    createdAt: string | Date;
  }>,
): string {
  const headers = [
    'Reference',
    'Patient Name',
    'Mobile',
    'Email',
    'Treatment',
    'Preferred Date',
    'Preferred Time',
    'Status',
    'Patient Message',
    'Booked At',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.referenceCode,
        row.patientName,
        row.mobile,
        row.email,
        row.treatmentName,
        row.preferredDate,
        row.preferredTime,
        row.status,
        row.message,
        typeof row.createdAt === 'string'
          ? row.createdAt
          : row.createdAt.toISOString(),
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }
  return lines.join('\n');
}
