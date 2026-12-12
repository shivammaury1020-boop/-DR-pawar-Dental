import type {
  ClinicStat,
  ClinicTiming,
  ProcedureStep,
  TreatmentFaq,
  TreatmentOption,
} from '../shared/seedData';
import type {
  AppointmentStatus,
  BlockedDateConfig,
  BookingSlotConfig,
} from '../shared/validation';

export interface TreatmentItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  overview: string;
  benefits: string[];
  options: TreatmentOption[];
  procedureSteps: ProcedureStep[];
  recoveryNotes: string;
  suitabilityNotes: string;
  faqs: TreatmentFaq[];
  seoTitle: string;
  seoDescription: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
}

export interface DoctorProfile {
  id: number;
  name: string;
  roleTitle: string;
  qualifications: string;
  specialisation: string;
  experience: string;
  registrationNote: string;
  bio: string;
  portraitUrl: string;
  verificationNote: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  caption: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  consentVerified: boolean;
  isIllustrative: boolean;
  displayOrder: number;
}

export interface TestimonialItem {
  id: number;
  patientName: string;
  treatmentName: string;
  quote: string;
  visitDateLabel: string;
  videoUrl: string;
  source: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt?: string;
}

export interface CampaignItem {
  id: number;
  title: string;
  badgeLabel: string;
  summary: string;
  description: string;
  ctaLabel: string;
  ctaUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt?: string;
}

export interface BlogPostItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  readingTimeMinutes: number;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  publishedAt: string;
  updatedAt?: string;
}

export interface SiteSettings {
  id?: number;
  businessName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pincode: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  googleProfileUrl: string;
  timings: ClinicTiming[];
  stats: ClinicStat[];
  bookingSlots: BookingSlotConfig[];
  blockedDates: BlockedDateConfig[];
  homeFaqs: TreatmentFaq[];
  cghsStatus: string;
  cghsNote: string;
  dgehsStatus: string;
  dgehsNote: string;
}

export interface SiteData {
  treatments: TreatmentItem[];
  doctor: DoctorProfile;
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  campaigns: CampaignItem[];
  blogPosts: BlogPostItem[];
  settings: SiteSettings;
}

export interface AppointmentRecord {
  id: number;
  referenceCode: string;
  patientName: string;
  mobile: string;
  email: string;
  treatmentSlug: string;
  treatmentName: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  status: AppointmentStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryRecord {
  id: number;
  name: string;
  mobile: string;
  email: string;
  subject: string;
  concern: string;
  preferredContactMethod: string;
  source: string;
  message: string;
  status: 'New' | 'Responded' | 'Archived';
  createdAt: string;
}
