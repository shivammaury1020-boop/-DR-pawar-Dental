import { and, asc, desc, eq, ne } from 'drizzle-orm';
import { db } from './index.ts';
import {
  appointments,
  blogPosts,
  campaigns,
  doctorProfiles,
  enquiries,
  galleryItems,
  siteSettings,
  staffUsers,
  testimonials,
  treatments,
} from './schema.ts';
import {
  HOME_FAQS,
  INITIAL_BLOG_POSTS,
  INITIAL_CLINIC_STATS,
  INITIAL_DOCTOR,
  INITIAL_GALLERY_ITEMS,
  INITIAL_SITE_SETTINGS,
  INITIAL_TREATMENTS,
  type ClinicStat,
  type ClinicTiming,
  type ProcedureStep,
  type TreatmentFaq,
  type TreatmentOption,
} from '../shared/seedData.ts';
import {
  computeAvailableSlotsForDate,
  DEFAULT_BOOKING_SLOTS,
  estimateReadingTimeMinutes,
  generateAppointmentReference,
  isCampaignCurrentlyActive,
  normalizeMobileNumber,
  slugifyText,
  type AppointmentStatus,
  type BlockedDateConfig,
  type BookingSlotConfig,
} from '../shared/validation.ts';

let seedPromise: Promise<void> | null = null;

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export async function ensureSeedData(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        // 1. Treatments: seed if empty, or backfill newly added clinical detail columns on existing rows without overwriting custom edits
        const existingTreatments = await db.select().from(treatments);

        if (existingTreatments.length === 0) {
          for (const t of INITIAL_TREATMENTS) {
            await db
              .insert(treatments)
              .values({
                slug: t.slug,
                title: t.title,
                category: t.category,
                shortDescription: t.shortDescription,
                overview: t.overview,
                benefitsJson: JSON.stringify(t.benefits),
                optionsJson: JSON.stringify(t.options),
                procedureStepsJson: JSON.stringify(t.procedureSteps),
                recoveryNotes: t.recoveryNotes,
                suitabilityNotes: t.suitabilityNotes,
                faqsJson: JSON.stringify(t.faqs),
                seoTitle: t.seoTitle,
                seoDescription: t.seoDescription,
                imageUrl: t.imageUrl,
                displayOrder: t.displayOrder,
                isActive: true,
              })
              .onConflictDoNothing({ target: treatments.slug });
          }
        } else {
          for (const row of existingTreatments) {
            const seedMatch = INITIAL_TREATMENTS.find((s) => s.slug === row.slug);
            if (!seedMatch) continue;
            const existingBenefits = safeJsonParse<string[]>(row.benefitsJson, []);
            const existingOptions = safeJsonParse<TreatmentOption[]>(row.optionsJson, []);
            const needsBackfill =
              existingBenefits.length === 0 ||
              existingOptions.length === 0 ||
              !row.recoveryNotes ||
              !row.seoTitle;

            if (needsBackfill) {
              await db
                .update(treatments)
                .set({
                  benefitsJson:
                    existingBenefits.length > 0
                      ? row.benefitsJson
                      : JSON.stringify(seedMatch.benefits),
                  optionsJson:
                    existingOptions.length > 0
                      ? row.optionsJson
                      : JSON.stringify(seedMatch.options),
                  recoveryNotes: row.recoveryNotes || seedMatch.recoveryNotes,
                  seoTitle: row.seoTitle || seedMatch.seoTitle,
                  seoDescription: row.seoDescription || seedMatch.seoDescription,
                })
                .where(eq(treatments.id, row.id));
            }
          }
        }

        // 2. Doctor profile
        const existingDoctors = await db
          .select({ id: doctorProfiles.id })
          .from(doctorProfiles)
          .limit(1);

        if (existingDoctors.length === 0) {
          await db.insert(doctorProfiles).values({
            name: INITIAL_DOCTOR.name,
            roleTitle: INITIAL_DOCTOR.roleTitle,
            qualifications: INITIAL_DOCTOR.qualifications,
            specialisation: INITIAL_DOCTOR.specialisation,
            experience: INITIAL_DOCTOR.experience,
            registrationNote: INITIAL_DOCTOR.registrationNote,
            bio: INITIAL_DOCTOR.bio,
            portraitUrl: INITIAL_DOCTOR.portraitUrl,
            verificationNote: INITIAL_DOCTOR.verificationNote,
          });
        }

        // 3. Gallery items
        const existingGallery = await db
          .select({ id: galleryItems.id })
          .from(galleryItems)
          .limit(1);

        if (existingGallery.length === 0) {
          for (const item of INITIAL_GALLERY_ITEMS) {
            await db.insert(galleryItems).values({
              title: item.title,
              category: item.category,
              caption: item.caption,
              beforeImageUrl: item.beforeImageUrl,
              afterImageUrl: item.afterImageUrl,
              consentVerified: item.consentVerified,
              isIllustrative: item.isIllustrative,
              displayOrder: item.displayOrder,
            });
          }
        }

        // 4. Blog education posts
        const existingPosts = await db
          .select({ id: blogPosts.id })
          .from(blogPosts)
          .limit(1);

        if (existingPosts.length === 0) {
          for (const post of INITIAL_BLOG_POSTS) {
            await db
              .insert(blogPosts)
              .values({
                slug: post.slug,
                title: post.title,
                category: post.category,
                excerpt: post.excerpt,
                content: post.content,
                featuredImageUrl: post.featuredImageUrl,
                readingTimeMinutes: post.readingTimeMinutes,
                seoTitle: post.seoTitle,
                seoDescription: post.seoDescription,
                isPublished: post.isPublished,
              })
              .onConflictDoNothing({ target: blogPosts.slug });
          }
        }

        // 5. Site settings: seed or backfill newly added stats/slots/FAQs without altering saved phone/contact info
        const existingSettings = await db
          .select()
          .from(siteSettings)
          .where(eq(siteSettings.key, 'primary'))
          .limit(1);

        if (existingSettings.length === 0) {
          await db
            .insert(siteSettings)
            .values({
              key: INITIAL_SITE_SETTINGS.key,
              businessName: INITIAL_SITE_SETTINGS.businessName,
              addressLine1: INITIAL_SITE_SETTINGS.addressLine1,
              addressLine2: INITIAL_SITE_SETTINGS.addressLine2,
              city: INITIAL_SITE_SETTINGS.city,
              pincode: INITIAL_SITE_SETTINGS.pincode,
              phone: INITIAL_SITE_SETTINGS.phone,
              whatsappNumber: INITIAL_SITE_SETTINGS.whatsappNumber,
              email: INITIAL_SITE_SETTINGS.email,
              googleProfileUrl: INITIAL_SITE_SETTINGS.googleProfileUrl,
              timingsJson: JSON.stringify(INITIAL_SITE_SETTINGS.timings),
              statsJson: JSON.stringify(INITIAL_CLINIC_STATS),
              bookingSlotsJson: JSON.stringify(DEFAULT_BOOKING_SLOTS),
              blockedDatesJson: JSON.stringify([]),
              homeFaqsJson: JSON.stringify(HOME_FAQS),
              cghsStatus: INITIAL_SITE_SETTINGS.cghsStatus,
              cghsNote: INITIAL_SITE_SETTINGS.cghsNote,
              dgehsStatus: INITIAL_SITE_SETTINGS.dgehsStatus,
              dgehsNote: INITIAL_SITE_SETTINGS.dgehsNote,
            })
            .onConflictDoNothing({ target: siteSettings.key });
        } else {
          const row = existingSettings[0];
          const existingStats = safeJsonParse<ClinicStat[]>(row.statsJson, []);
          const existingSlots = safeJsonParse<BookingSlotConfig[]>(row.bookingSlotsJson, []);
          const existingFaqs = safeJsonParse<TreatmentFaq[]>(row.homeFaqsJson, []);
          if (
            existingStats.length === 0 ||
            existingSlots.length === 0 ||
            existingFaqs.length === 0
          ) {
            await db
              .update(siteSettings)
              .set({
                statsJson:
                  existingStats.length > 0
                    ? row.statsJson
                    : JSON.stringify(INITIAL_CLINIC_STATS),
                bookingSlotsJson:
                  existingSlots.length > 0
                    ? row.bookingSlotsJson
                    : JSON.stringify(DEFAULT_BOOKING_SLOTS),
                homeFaqsJson:
                  existingFaqs.length > 0 ? row.homeFaqsJson : JSON.stringify(HOME_FAQS),
              })
              .where(eq(siteSettings.id, row.id));
          }
        }
      } catch (error) {
        seedPromise = null;
        console.error('Failed to ensure seed data:', error);
        throw new Error('Unable to initialize hospital data.', { cause: error });
      }
    })();
  }
  return seedPromise;
}

function mapTreatmentRow(row: typeof treatments.$inferSelect) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    shortDescription: row.shortDescription,
    overview: row.overview,
    benefits: safeJsonParse<string[]>(row.benefitsJson, []),
    options: safeJsonParse<TreatmentOption[]>(row.optionsJson, []),
    procedureSteps: safeJsonParse<ProcedureStep[]>(row.procedureStepsJson, []),
    recoveryNotes: row.recoveryNotes,
    suitabilityNotes: row.suitabilityNotes,
    faqs: safeJsonParse<TreatmentFaq[]>(row.faqsJson, []),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    imageUrl: row.imageUrl,
    displayOrder: row.displayOrder,
    isActive: row.isActive,
  };
}

function mapSettingsRow(row: typeof siteSettings.$inferSelect) {
  const stats = safeJsonParse<ClinicStat[]>(row.statsJson, INITIAL_CLINIC_STATS);
  const bookingSlots = safeJsonParse<BookingSlotConfig[]>(
    row.bookingSlotsJson,
    DEFAULT_BOOKING_SLOTS,
  );
  const blockedDates = safeJsonParse<BlockedDateConfig[]>(row.blockedDatesJson, []);
  const homeFaqs = safeJsonParse<TreatmentFaq[]>(row.homeFaqsJson, HOME_FAQS);

  return {
    id: row.id,
    businessName: row.businessName,
    addressLine1: row.addressLine1,
    addressLine2: row.addressLine2,
    city: row.city,
    pincode: row.pincode,
    phone: row.phone,
    whatsappNumber: row.whatsappNumber,
    email: row.email,
    googleProfileUrl: row.googleProfileUrl,
    timings: safeJsonParse<ClinicTiming[]>(row.timingsJson, INITIAL_SITE_SETTINGS.timings),
    stats: stats.length > 0 ? stats : INITIAL_CLINIC_STATS,
    bookingSlots: bookingSlots.length > 0 ? bookingSlots : DEFAULT_BOOKING_SLOTS,
    blockedDates,
    homeFaqs: homeFaqs.length > 0 ? homeFaqs : HOME_FAQS,
    cghsStatus: row.cghsStatus,
    cghsNote: row.cghsNote,
    dgehsStatus: row.dgehsStatus,
    dgehsNote: row.dgehsNote,
  };
}

export async function syncStaffUser(params: {
  uid: string;
  email: string;
  displayName: string;
  defaultRole: 'admin' | 'staff';
}) {
  try {
    const existing = await db
      .select()
      .from(staffUsers)
      .where(eq(staffUsers.uid, params.uid))
      .limit(1);

    if (existing.length > 0) {
      const nextRole = params.defaultRole === 'admin' ? 'admin' : existing[0].role;
      const updated = await db
        .update(staffUsers)
        .set({
          email: params.email,
          displayName: params.displayName || existing[0].displayName,
          role: nextRole,
        })
        .where(eq(staffUsers.uid, params.uid))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(staffUsers)
      .values({
        uid: params.uid,
        email: params.email,
        displayName: params.displayName,
        role: params.defaultRole,
      })
      .onConflictDoUpdate({
        target: staffUsers.uid,
        set: {
          email: params.email,
          displayName: params.displayName,
        },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database staff upsert failed:', error);
    throw new Error('Unable to verify staff account.', { cause: error });
  }
}

export async function getPublicSiteData() {
  try {
    await ensureSeedData();

    const [
      treatmentRows,
      doctorRows,
      galleryRows,
      testimonialRows,
      campaignRows,
      blogRows,
      settingsRows,
    ] = await Promise.all([
      db
        .select()
        .from(treatments)
        .where(eq(treatments.isActive, true))
        .orderBy(asc(treatments.displayOrder), asc(treatments.id)),
      db.select().from(doctorProfiles).orderBy(asc(doctorProfiles.id)).limit(1),
      db
        .select()
        .from(galleryItems)
        .orderBy(asc(galleryItems.displayOrder), desc(galleryItems.id)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(asc(testimonials.displayOrder), desc(testimonials.id)),
      db
        .select()
        .from(campaigns)
        .where(eq(campaigns.isActive, true))
        .orderBy(desc(campaigns.updatedAt)),
      db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.isPublished, true))
        .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id)),
      db.select().from(siteSettings).where(eq(siteSettings.key, 'primary')).limit(1),
    ]);

    const activeCampaigns = campaignRows.filter((c) => isCampaignCurrentlyActive(c));
    const settingsRow = settingsRows[0];

    return {
      treatments: treatmentRows.map(mapTreatmentRow),
      doctor: doctorRows[0] || { id: 0, ...INITIAL_DOCTOR },
      gallery: galleryRows,
      testimonials: testimonialRows,
      campaigns: activeCampaigns,
      blogPosts: blogRows,
      settings: settingsRow ? mapSettingsRow(settingsRow) : INITIAL_SITE_SETTINGS,
    };
  } catch (error) {
    console.error('Failed to load public site data:', error);
    throw new Error('Unable to load hospital information.', { cause: error });
  }
}

export async function getSlotAvailabilityForDate(dateStr: string) {
  await ensureSeedData();
  const [settingsRows, existingBookings] = await Promise.all([
    db.select().from(siteSettings).where(eq(siteSettings.key, 'primary')).limit(1),
    db
      .select({ preferredTime: appointments.preferredTime })
      .from(appointments)
      .where(
        and(eq(appointments.preferredDate, dateStr), ne(appointments.status, 'Cancelled')),
      ),
  ]);

  const settings = settingsRows[0] ? mapSettingsRow(settingsRows[0]) : INITIAL_SITE_SETTINGS;
  return computeAvailableSlotsForDate({
    date: dateStr,
    configuredSlots: settings.bookingSlots,
    blockedDates: settings.blockedDates,
    bookedTimes: existingBookings.map((b) => b.preferredTime),
  });
}

export async function createAppointment(input: {
  patientName: string;
  mobile: string;
  email?: string;
  treatmentSlug: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
}) {
  try {
    await ensureSeedData();
    const normalizedMobile = normalizeMobileNumber(input.mobile);

    // Check hospital schedule & blocked date first
    const availability = await getSlotAvailabilityForDate(input.preferredDate);
    if (availability.isBlocked) {
      return {
        blocked: true as const,
        reason: availability.blockedReason,
      };
    }

    // Duplicate booking prevention: same mobile + date + time (non-cancelled)
    const duplicates = await db
      .select({ id: appointments.id, referenceCode: appointments.referenceCode })
      .from(appointments)
      .where(
        and(
          eq(appointments.mobile, normalizedMobile),
          eq(appointments.preferredDate, input.preferredDate),
          eq(appointments.preferredTime, input.preferredTime),
          ne(appointments.status, 'Cancelled'),
        ),
      )
      .limit(1);

    if (duplicates.length > 0) {
      return {
        duplicate: true as const,
        existingReference: duplicates[0].referenceCode,
      };
    }

    const treatmentRow = await db
      .select({ title: treatments.title, slug: treatments.slug })
      .from(treatments)
      .where(eq(treatments.slug, input.treatmentSlug))
      .limit(1);

    const treatmentName =
      treatmentRow[0]?.title ||
      INITIAL_TREATMENTS.find((t) => t.slug === input.treatmentSlug)?.title ||
      input.treatmentSlug;

    const referenceCode = generateAppointmentReference();

    const inserted = await db
      .insert(appointments)
      .values({
        referenceCode,
        patientName: input.patientName.trim(),
        mobile: normalizedMobile,
        email: (input.email || '').trim(),
        treatmentSlug: input.treatmentSlug,
        treatmentName,
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime,
        message: (input.message || '').trim(),
        status: 'New',
      })
      .returning();

    return {
      duplicate: false as const,
      blocked: false as const,
      appointment: inserted[0],
    };
  } catch (error) {
    console.error('Database appointment creation failed:', error);
    throw new Error('Unable to save appointment request. Please try again.', {
      cause: error,
    });
  }
}

export async function createEnquiry(input: {
  name: string;
  mobile: string;
  email?: string;
  subject?: string;
  concern?: string;
  preferredContactMethod?: string;
  source?: string;
  message: string;
}) {
  try {
    await ensureSeedData();
    const normalizedMobile = normalizeMobileNumber(input.mobile);
    const concern = (input.concern || '').trim();
    const subject =
      (input.subject || '').trim() ||
      (concern ? `Patient Concern: ${concern}` : 'General Enquiry');
    const message =
      (input.message || '').trim() ||
      (concern
        ? `Patient requested follow-up regarding ${concern} via ${input.preferredContactMethod || 'Phone Call'}.`
        : '');

    const inserted = await db
      .insert(enquiries)
      .values({
        name: input.name.trim(),
        mobile: normalizedMobile,
        email: (input.email || '').trim(),
        subject,
        concern,
        preferredContactMethod: (input.preferredContactMethod || 'Phone Call').trim(),
        source: (input.source || (concern ? 'Concern Selector' : 'Contact Form')).trim(),
        message,
        status: 'New',
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database enquiry creation failed:', error);
    throw new Error('Unable to submit enquiry. Please try again.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    await ensureSeedData();
    const [
      allAppointments,
      allEnquiries,
      allTreatments,
      doctorRows,
      allGallery,
      allTestimonials,
      allCampaigns,
      allBlogPosts,
      settingsRows,
    ] = await Promise.all([
      db.select().from(appointments).orderBy(desc(appointments.createdAt)),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
      db.select().from(treatments).orderBy(asc(treatments.displayOrder), asc(treatments.id)),
      db.select().from(doctorProfiles).orderBy(asc(doctorProfiles.id)).limit(1),
      db
        .select()
        .from(galleryItems)
        .orderBy(asc(galleryItems.displayOrder), desc(galleryItems.id)),
      db
        .select()
        .from(testimonials)
        .orderBy(asc(testimonials.displayOrder), desc(testimonials.createdAt)),
      db.select().from(campaigns).orderBy(desc(campaigns.createdAt)),
      db.select().from(blogPosts).orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id)),
      db.select().from(siteSettings).where(eq(siteSettings.key, 'primary')).limit(1),
    ]);

    const stats = {
      totalAppointments: allAppointments.length,
      newBookings: allAppointments.filter((a) => a.status === 'New').length,
      confirmedAppointments: allAppointments.filter((a) => a.status === 'Confirmed').length,
      completedAppointments: allAppointments.filter((a) => a.status === 'Completed').length,
      cancelledAppointments: allAppointments.filter((a) => a.status === 'Cancelled').length,
      totalEnquiries: allEnquiries.length,
      newEnquiries: allEnquiries.filter((e) => e.status === 'New').length,
      publishedTestimonials: allTestimonials.filter((t) => t.isPublished).length,
      activeCampaigns: allCampaigns.filter((c) => isCampaignCurrentlyActive(c)).length,
      publishedPosts: allBlogPosts.filter((p) => p.isPublished).length,
    };

    return {
      stats,
      appointments: allAppointments,
      enquiries: allEnquiries,
      treatments: allTreatments.map(mapTreatmentRow),
      doctor: doctorRows[0] || null,
      gallery: allGallery,
      testimonials: allTestimonials,
      campaigns: allCampaigns,
      blogPosts: allBlogPosts,
      settings: settingsRows[0] ? mapSettingsRow(settingsRows[0]) : null,
    };
  } catch (error) {
    console.error('Database admin overview fetch failed:', error);
    throw new Error('Unable to load administration dashboard data.', { cause: error });
  }
}

export async function updateAppointmentStatus(
  id: number,
  status: AppointmentStatus,
  adminNotes?: string,
) {
  const updatePayload: { status: string; updatedAt: Date; adminNotes?: string } = {
    status,
    updatedAt: new Date(),
  };
  if (typeof adminNotes === 'string') {
    updatePayload.adminNotes = adminNotes.trim();
  }
  const updated = await db
    .update(appointments)
    .set(updatePayload)
    .where(eq(appointments.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteAppointmentById(id: number) {
  const deleted = await db.delete(appointments).where(eq(appointments.id, id)).returning();
  return deleted[0] || null;
}

export async function updateEnquiryStatus(
  id: number,
  status: 'New' | 'Responded' | 'Archived',
) {
  const updated = await db
    .update(enquiries)
    .set({ status })
    .where(eq(enquiries.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteEnquiryById(id: number) {
  const deleted = await db.delete(enquiries).where(eq(enquiries.id, id)).returning();
  return deleted[0] || null;
}

export async function createTreatment(data: {
  title: string;
  slug?: string;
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
  isActive: boolean;
}) {
  const baseSlug = slugifyText(data.slug || data.title) || `treatment-${Date.now()}`;
  const existingCount = await db.select({ id: treatments.id }).from(treatments);
  const inserted = await db
    .insert(treatments)
    .values({
      slug: baseSlug,
      title: data.title.trim(),
      category: data.category.trim(),
      shortDescription: data.shortDescription.trim(),
      overview: data.overview.trim(),
      benefitsJson: JSON.stringify(data.benefits),
      optionsJson: JSON.stringify(data.options),
      procedureStepsJson: JSON.stringify(data.procedureSteps),
      recoveryNotes: data.recoveryNotes.trim(),
      suitabilityNotes: data.suitabilityNotes.trim(),
      faqsJson: JSON.stringify(data.faqs),
      seoTitle: data.seoTitle.trim(),
      seoDescription: data.seoDescription.trim(),
      imageUrl: data.imageUrl.trim(),
      displayOrder: existingCount.length + 1,
      isActive: data.isActive,
    })
    .returning();
  return mapTreatmentRow(inserted[0]);
}

export async function updateTreatmentById(
  id: number,
  data: {
    title: string;
    category: string;
    shortDescription: string;
    overview: string;
    benefits?: string[];
    options?: TreatmentOption[];
    procedureSteps?: ProcedureStep[];
    recoveryNotes?: string;
    suitabilityNotes: string;
    faqs?: TreatmentFaq[];
    seoTitle?: string;
    seoDescription?: string;
    imageUrl: string;
    isActive: boolean;
  },
) {
  const patch: Record<string, unknown> = {
    title: data.title.trim(),
    category: data.category.trim(),
    shortDescription: data.shortDescription.trim(),
    overview: data.overview.trim(),
    suitabilityNotes: data.suitabilityNotes.trim(),
    imageUrl: data.imageUrl.trim(),
    isActive: data.isActive,
    updatedAt: new Date(),
  };
  if (Array.isArray(data.benefits)) patch.benefitsJson = JSON.stringify(data.benefits);
  if (Array.isArray(data.options)) patch.optionsJson = JSON.stringify(data.options);
  if (Array.isArray(data.procedureSteps)) {
    patch.procedureStepsJson = JSON.stringify(data.procedureSteps);
  }
  if (typeof data.recoveryNotes === 'string') patch.recoveryNotes = data.recoveryNotes.trim();
  if (Array.isArray(data.faqs)) patch.faqsJson = JSON.stringify(data.faqs);
  if (typeof data.seoTitle === 'string') patch.seoTitle = data.seoTitle.trim();
  if (typeof data.seoDescription === 'string') patch.seoDescription = data.seoDescription.trim();

  const updated = await db
    .update(treatments)
    .set(patch)
    .where(eq(treatments.id, id))
    .returning();
  return updated[0] ? mapTreatmentRow(updated[0]) : null;
}

export async function deleteTreatmentById(id: number) {
  const deleted = await db.delete(treatments).where(eq(treatments.id, id)).returning();
  return deleted[0] || null;
}

export async function updateDoctorProfile(
  id: number,
  data: {
    name: string;
    roleTitle: string;
    qualifications: string;
    specialisation: string;
    experience: string;
    registrationNote: string;
    bio: string;
    portraitUrl: string;
    verificationNote: string;
  },
) {
  const updated = await db
    .update(doctorProfiles)
    .set({
      name: data.name.trim(),
      roleTitle: data.roleTitle.trim(),
      qualifications: data.qualifications.trim(),
      specialisation: data.specialisation.trim(),
      experience: data.experience.trim(),
      registrationNote: data.registrationNote.trim(),
      bio: data.bio.trim(),
      portraitUrl: data.portraitUrl.trim(),
      verificationNote: data.verificationNote.trim(),
      updatedAt: new Date(),
    })
    .where(eq(doctorProfiles.id, id))
    .returning();
  return updated[0] || null;
}

export async function createGalleryItem(data: {
  title: string;
  category: string;
  caption: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  consentVerified: boolean;
  isIllustrative: boolean;
}) {
  const inserted = await db
    .insert(galleryItems)
    .values({
      title: data.title.trim(),
      category: data.category.trim(),
      caption: data.caption.trim(),
      beforeImageUrl: data.beforeImageUrl.trim(),
      afterImageUrl: data.afterImageUrl.trim(),
      consentVerified: data.consentVerified,
      isIllustrative: data.isIllustrative,
      displayOrder: 50,
    })
    .returning();
  return inserted[0];
}

export async function updateGalleryItemById(
  id: number,
  data: {
    title: string;
    category: string;
    caption: string;
    beforeImageUrl: string;
    afterImageUrl: string;
    consentVerified: boolean;
    isIllustrative: boolean;
  },
) {
  const updated = await db
    .update(galleryItems)
    .set({
      title: data.title.trim(),
      category: data.category.trim(),
      caption: data.caption.trim(),
      beforeImageUrl: data.beforeImageUrl.trim(),
      afterImageUrl: data.afterImageUrl.trim(),
      consentVerified: data.consentVerified,
      isIllustrative: data.isIllustrative,
    })
    .where(eq(galleryItems.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteGalleryItemById(id: number) {
  const deleted = await db.delete(galleryItems).where(eq(galleryItems.id, id)).returning();
  return deleted[0] || null;
}

// Testimonials CRUD
export async function createTestimonial(data: {
  patientName: string;
  treatmentName: string;
  quote: string;
  visitDateLabel: string;
  videoUrl: string;
  source: string;
  isPublished: boolean;
}) {
  const inserted = await db
    .insert(testimonials)
    .values({
      patientName: data.patientName.trim(),
      treatmentName: data.treatmentName.trim(),
      quote: data.quote.trim(),
      visitDateLabel: data.visitDateLabel.trim(),
      videoUrl: data.videoUrl.trim(),
      source: data.source.trim() || 'Verified Patient',
      isPublished: data.isPublished,
    })
    .returning();
  return inserted[0];
}

export async function updateTestimonialById(
  id: number,
  data: {
    patientName: string;
    treatmentName: string;
    quote: string;
    visitDateLabel: string;
    videoUrl: string;
    source: string;
    isPublished: boolean;
  },
) {
  const updated = await db
    .update(testimonials)
    .set({
      patientName: data.patientName.trim(),
      treatmentName: data.treatmentName.trim(),
      quote: data.quote.trim(),
      visitDateLabel: data.visitDateLabel.trim(),
      videoUrl: data.videoUrl.trim(),
      source: data.source.trim() || 'Verified Patient',
      isPublished: data.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(testimonials.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteTestimonialById(id: number) {
  const deleted = await db.delete(testimonials).where(eq(testimonials.id, id)).returning();
  return deleted[0] || null;
}

// Campaigns CRUD
export async function createCampaign(data: {
  title: string;
  badgeLabel: string;
  summary: string;
  description: string;
  ctaLabel: string;
  ctaUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}) {
  const inserted = await db
    .insert(campaigns)
    .values({
      title: data.title.trim(),
      badgeLabel: data.badgeLabel.trim() || 'Hospital Notice',
      summary: data.summary.trim(),
      description: data.description.trim(),
      ctaLabel: data.ctaLabel.trim() || 'Book Consultation',
      ctaUrl: data.ctaUrl.trim() || '#appointment',
      startDate: data.startDate.trim(),
      endDate: data.endDate.trim(),
      isActive: data.isActive,
    })
    .returning();
  return inserted[0];
}

export async function updateCampaignById(
  id: number,
  data: {
    title: string;
    badgeLabel: string;
    summary: string;
    description: string;
    ctaLabel: string;
    ctaUrl: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
  },
) {
  const updated = await db
    .update(campaigns)
    .set({
      title: data.title.trim(),
      badgeLabel: data.badgeLabel.trim() || 'Hospital Notice',
      summary: data.summary.trim(),
      description: data.description.trim(),
      ctaLabel: data.ctaLabel.trim() || 'Book Consultation',
      ctaUrl: data.ctaUrl.trim() || '#appointment',
      startDate: data.startDate.trim(),
      endDate: data.endDate.trim(),
      isActive: data.isActive,
      updatedAt: new Date(),
    })
    .where(eq(campaigns.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteCampaignById(id: number) {
  const deleted = await db.delete(campaigns).where(eq(campaigns.id, id)).returning();
  return deleted[0] || null;
}

// Blog Posts CRUD
export async function createBlogPost(data: {
  title: string;
  slug?: string;
  category: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
}) {
  const slug = slugifyText(data.slug || data.title) || `article-${Date.now()}`;
  const readingTimeMinutes = estimateReadingTimeMinutes(data.content);
  const inserted = await db
    .insert(blogPosts)
    .values({
      slug,
      title: data.title.trim(),
      category: data.category.trim(),
      excerpt: data.excerpt.trim(),
      content: data.content.trim(),
      featuredImageUrl: data.featuredImageUrl.trim(),
      readingTimeMinutes,
      seoTitle: data.seoTitle.trim(),
      seoDescription: data.seoDescription.trim(),
      isPublished: data.isPublished,
    })
    .returning();
  return inserted[0];
}

export async function updateBlogPostById(
  id: number,
  data: {
    title: string;
    category: string;
    excerpt: string;
    content: string;
    featuredImageUrl: string;
    seoTitle: string;
    seoDescription: string;
    isPublished: boolean;
  },
) {
  const readingTimeMinutes = estimateReadingTimeMinutes(data.content);
  const updated = await db
    .update(blogPosts)
    .set({
      title: data.title.trim(),
      category: data.category.trim(),
      excerpt: data.excerpt.trim(),
      content: data.content.trim(),
      featuredImageUrl: data.featuredImageUrl.trim(),
      readingTimeMinutes,
      seoTitle: data.seoTitle.trim(),
      seoDescription: data.seoDescription.trim(),
      isPublished: data.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(blogPosts.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteBlogPostById(id: number) {
  const deleted = await db.delete(blogPosts).where(eq(blogPosts.id, id)).returning();
  return deleted[0] || null;
}

export async function updatePrimarySettings(data: {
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
  stats?: ClinicStat[];
  bookingSlots?: BookingSlotConfig[];
  blockedDates?: BlockedDateConfig[];
  homeFaqs?: TreatmentFaq[];
  cghsStatus: string;
  cghsNote: string;
  dgehsStatus: string;
  dgehsNote: string;
}) {
  const patch: Record<string, unknown> = {
    businessName: data.businessName.trim(),
    addressLine1: data.addressLine1.trim(),
    addressLine2: data.addressLine2.trim(),
    city: data.city.trim(),
    pincode: data.pincode.trim(),
    phone: data.phone.trim(),
    whatsappNumber: data.whatsappNumber.trim(),
    email: data.email.trim(),
    googleProfileUrl: data.googleProfileUrl.trim(),
    timingsJson: JSON.stringify(data.timings),
    cghsStatus: data.cghsStatus.trim(),
    cghsNote: data.cghsNote.trim(),
    dgehsStatus: data.dgehsStatus.trim(),
    dgehsNote: data.dgehsNote.trim(),
    updatedAt: new Date(),
  };

  if (Array.isArray(data.stats)) patch.statsJson = JSON.stringify(data.stats);
  if (Array.isArray(data.bookingSlots)) {
    patch.bookingSlotsJson = JSON.stringify(data.bookingSlots);
  }
  if (Array.isArray(data.blockedDates)) {
    patch.blockedDatesJson = JSON.stringify(data.blockedDates);
  }
  if (Array.isArray(data.homeFaqs)) patch.homeFaqsJson = JSON.stringify(data.homeFaqs);

  const updated = await db
    .update(siteSettings)
    .set(patch)
    .where(eq(siteSettings.key, 'primary'))
    .returning();
  return updated[0] ? mapSettingsRow(updated[0]) : null;
}
