import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const staffUsers = pgTable('staff_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('staff'), // 'admin' | 'staff'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const appointments = pgTable(
  'appointments',
  {
    id: serial('id').primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    patientName: text('patient_name').notNull(),
    mobile: text('mobile').notNull(),
    email: text('email').notNull().default(''),
    treatmentSlug: text('treatment_slug').notNull(),
    treatmentName: text('treatment_name').notNull(),
    preferredDate: text('preferred_date').notNull(), // YYYY-MM-DD
    preferredTime: text('preferred_time').notNull(), // e.g. 10:30 AM
    message: text('message').notNull().default(''),
    status: text('status').notNull().default('New'), // New | Confirmed | Completed | Cancelled
    adminNotes: text('admin_notes').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('appointments_date_status_idx').on(table.preferredDate, table.status),
    index('appointments_mobile_date_idx').on(table.mobile, table.preferredDate),
  ],
);

export const enquiries = pgTable(
  'enquiries',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    mobile: text('mobile').notNull(),
    email: text('email').notNull().default(''),
    subject: text('subject').notNull().default('General Enquiry'),
    concern: text('concern').notNull().default(''),
    preferredContactMethod: text('preferred_contact_method')
      .notNull()
      .default('Phone Call'),
    source: text('source').notNull().default('Contact Form'), // 'Contact Form' | 'Concern Selector'
    message: text('message').notNull(),
    status: text('status').notNull().default('New'), // New | Responded | Archived
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('enquiries_status_created_idx').on(table.status, table.createdAt)],
);

export const treatments = pgTable('treatments', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(), // Restorative | Orthodontics | Cosmetic | Preventive | Surgical | Pediatric
  shortDescription: text('short_description').notNull(),
  overview: text('overview').notNull(),
  benefitsJson: text('benefits_json').notNull().default('[]'), // JSON string[]
  optionsJson: text('options_json').notNull().default('[]'), // JSON { name, description }[]
  procedureStepsJson: text('procedure_steps_json').notNull(), // JSON { title, detail }[]
  recoveryNotes: text('recovery_notes').notNull().default(''),
  suitabilityNotes: text('suitability_notes').notNull(),
  faqsJson: text('faqs_json').notNull(), // JSON { q, a }[]
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const doctorProfiles = pgTable('doctor_profiles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  roleTitle: text('role_title').notNull(),
  qualifications: text('qualifications').notNull(),
  specialisation: text('specialisation').notNull(),
  experience: text('experience').notNull(),
  registrationNote: text('registration_note').notNull(),
  bio: text('bio').notNull(),
  portraitUrl: text('portrait_url').notNull().default(''),
  verificationNote: text('verification_note').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const galleryItems = pgTable('gallery_items', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  caption: text('caption').notNull(),
  beforeImageUrl: text('before_image_url').notNull().default(''),
  afterImageUrl: text('after_image_url').notNull().default(''),
  consentVerified: boolean('consent_verified').notNull().default(false),
  isIllustrative: boolean('is_illustrative').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  patientName: text('patient_name').notNull(),
  treatmentName: text('treatment_name').notNull().default(''),
  quote: text('quote').notNull(),
  visitDateLabel: text('visit_date_label').notNull().default(''),
  videoUrl: text('video_url').notNull().default(''),
  source: text('source').notNull().default('Verified Patient'),
  isPublished: boolean('is_published').notNull().default(false),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const campaigns = pgTable('campaigns', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  badgeLabel: text('badge_label').notNull().default('Hospital Notice'),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  ctaLabel: text('cta_label').notNull().default('Book Consultation'),
  ctaUrl: text('cta_url').notNull().default('#appointment'),
  startDate: text('start_date').notNull().default(''), // YYYY-MM-DD
  endDate: text('end_date').notNull().default(''), // YYYY-MM-DD
  isActive: boolean('is_active').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const blogPosts = pgTable(
  'blog_posts',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    category: text('category').notNull(), // Dental Implants | Oral Hygiene | Cosmetic Dentistry | Children's Dentistry | Dental Treatments
    excerpt: text('excerpt').notNull(),
    content: text('content').notNull(),
    featuredImageUrl: text('featured_image_url').notNull().default(''),
    readingTimeMinutes: integer('reading_time_minutes').notNull().default(4),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
    isPublished: boolean('is_published').notNull().default(true),
    publishedAt: timestamp('published_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('blog_posts_published_category_idx').on(table.isPublished, table.category),
  ],
);

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  businessName: text('business_name').notNull(),
  addressLine1: text('address_line_1').notNull(),
  addressLine2: text('address_line_2').notNull(),
  city: text('city').notNull(),
  pincode: text('pincode').notNull(),
  phone: text('phone').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  email: text('email').notNull().default(''),
  googleProfileUrl: text('google_profile_url').notNull(),
  timingsJson: text('timings_json').notNull(), // JSON array of { days, hours, note? }
  statsJson: text('stats_json').notNull().default('[]'), // JSON array of { label, value, note, isPublished }
  bookingSlotsJson: text('booking_slots_json').notNull().default('[]'), // JSON array of { time, period, isActive }
  blockedDatesJson: text('blocked_dates_json').notNull().default('[]'), // JSON array of { date, reason }
  homeFaqsJson: text('home_faqs_json').notNull().default('[]'), // JSON array of { q, a }
  cghsStatus: text('cghs_status').notNull(),
  cghsNote: text('cghs_note').notNull(),
  dgehsStatus: text('dgehs_status').notNull(),
  dgehsNote: text('dgehs_note').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
