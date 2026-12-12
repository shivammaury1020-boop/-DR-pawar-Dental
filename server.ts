import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { requireAdmin, type AuthRequest } from './src/middleware/auth.ts';
import {
  createAppointment,
  createBlogPost,
  createCampaign,
  createEnquiry,
  createGalleryItem,
  createTestimonial,
  createTreatment,
  deleteAppointmentById,
  deleteBlogPostById,
  deleteCampaignById,
  deleteEnquiryById,
  deleteGalleryItemById,
  deleteTestimonialById,
  deleteTreatmentById,
  getAdminOverview,
  getPublicSiteData,
  getSlotAvailabilityForDate,
  updateAppointmentStatus,
  updateBlogPostById,
  updateCampaignById,
  updateDoctorProfile,
  updateEnquiryStatus,
  updateGalleryItemById,
  updatePrimarySettings,
  updateTestimonialById,
  updateTreatmentById,
} from './src/db/repository.ts';
import {
  APPOINTMENT_STATUSES,
  buildAppointmentWhatsAppMessage,
  buildWhatsAppUrl,
  isValidBookingDate,
  isValidSafeUrl,
  validateAppointmentInput,
  validateEnquiryInput,
  type AppointmentStatus,
} from './src/shared/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env['PORT'] || 3000);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // SEO: robots.txt
  app.get('/robots.txt', (_req, res) => {
    const baseUrl = (process.env['APP_URL'] || 'http://localhost:3000').replace(/\/$/, '');
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n'),
    );
  });

  // SEO: dynamic XML sitemap
  app.get('/sitemap.xml', (_req, res) => {
    const baseUrl = (process.env['APP_URL'] || 'http://localhost:3000').replace(/\/$/, '');
    const urls = ['/', '/privacy-policy', '/terms-and-conditions'];
    const lastMod = new Date().toISOString().split('T')[0];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url><loc>${baseUrl}${u}</loc><lastmod>${lastMod}</lastmod><changefreq>${
            u === '/' ? 'weekly' : 'monthly'
          }</changefreq></url>`,
      ),
      '</urlset>',
    ].join('\n');

    res.type('application/xml').send(xml);
  });

  // Public site content API
  app.get('/api/site-data', async (_req, res) => {
    try {
      const data = await getPublicSiteData();
      res.json(data);
    } catch (error: unknown) {
      console.error('GET /api/site-data failed:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to load hospital data.';
      res.status(500).json({ error: message });
    }
  });

  // Public appointment slot availability API
  app.get('/api/availability', async (req, res) => {
    try {
      const dateStr = String(req.query['date'] || '').trim();
      if (!isValidBookingDate(dateStr)) {
        res.status(400).json({ error: 'Please select a valid upcoming appointment date.' });
        return;
      }
      const availability = await getSlotAvailabilityForDate(dateStr);
      res.json({ date: dateStr, ...availability });
    } catch (error: unknown) {
      console.error('GET /api/availability failed:', error);
      res.status(500).json({ error: 'Unable to verify slot availability.' });
    }
  });

  // Public appointment booking API
  app.post('/api/appointments', async (req, res) => {
    try {
      const payload = {
        patientName: String(req.body?.patientName || ''),
        mobile: String(req.body?.mobile || ''),
        email: String(req.body?.email || ''),
        treatmentSlug: String(req.body?.treatmentSlug || ''),
        preferredDate: String(req.body?.preferredDate || ''),
        preferredTime: String(req.body?.preferredTime || ''),
        message: String(req.body?.message || ''),
      };

      const siteData = await getPublicSiteData().catch(() => null);
      const blockedDates = siteData?.settings.blockedDates || [];

      const validation = validateAppointmentInput(payload, new Date(), blockedDates);
      if (!validation.valid) {
        res.status(400).json({
          error: 'Please review the highlighted booking fields.',
          fieldErrors: validation.errors,
        });
        return;
      }

      const result = await createAppointment(payload);
      if ('blocked' in result && result.blocked) {
        res.status(409).json({
          error: `Selected date is unavailable (${result.reason}). Please choose another appointment date.`,
        });
        return;
      }
      if ('duplicate' in result && result.duplicate) {
        res.status(409).json({
          error: `An active appointment request already exists for this mobile number on ${payload.preferredDate} at ${payload.preferredTime} (Ref: ${result.existingReference}). Please choose another time or call reception to modify your booking.`,
          existingReference: result.existingReference,
        });
        return;
      }

      const whatsappNum = siteData?.settings.whatsappNumber || '919013257881';
      const whatsappMessage = buildAppointmentWhatsAppMessage({
        referenceCode: result.appointment.referenceCode,
        patientName: result.appointment.patientName,
        treatmentName: result.appointment.treatmentName,
        preferredDate: result.appointment.preferredDate,
        preferredTime: result.appointment.preferredTime,
      });

      res.status(201).json({
        appointment: result.appointment,
        whatsappUrl: buildWhatsAppUrl(whatsappNum, whatsappMessage),
      });
    } catch (error: unknown) {
      console.error('POST /api/appointments failed:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to submit appointment request.';
      res.status(500).json({ error: message });
    }
  });

  // Public contact & concern selector enquiry API
  app.post('/api/enquiries', async (req, res) => {
    try {
      const payload = {
        name: String(req.body?.name || ''),
        mobile: String(req.body?.mobile || ''),
        email: String(req.body?.email || ''),
        subject: String(req.body?.subject || ''),
        concern: String(req.body?.concern || ''),
        preferredContactMethod: String(req.body?.preferredContactMethod || 'Phone Call'),
        source: String(req.body?.source || ''),
        message: String(req.body?.message || ''),
      };

      const validation = validateEnquiryInput(payload);
      if (!validation.valid) {
        res.status(400).json({
          error: 'Please check the required enquiry fields.',
          fieldErrors: validation.errors,
        });
        return;
      }

      const enquiry = await createEnquiry(payload);
      res.status(201).json({ enquiry });
    } catch (error: unknown) {
      console.error('POST /api/enquiries failed:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to submit enquiry.';
      res.status(500).json({ error: message });
    }
  });

  // Protected Admin Routes (Firebase Auth + PostgreSQL Admin RBAC)
  app.get('/api/admin/overview', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const overview = await getAdminOverview();
      res.json({
        ...overview,
        adminUser: {
          email: req.user?.email || '',
          name: req.user?.name || req.user?.email || 'Hospital Admin',
          role: req.staffRole || 'admin',
        },
      });
    } catch (error: unknown) {
      console.error('GET /api/admin/overview failed:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to load dashboard data.';
      res.status(500).json({ error: message });
    }
  });

  // Appointments admin routes
  app.patch('/api/admin/appointments/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid appointment ID.' });
        return;
      }
      const status = String(req.body?.status || '') as AppointmentStatus;
      if (!APPOINTMENT_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid appointment status.' });
        return;
      }
      const adminNotes =
        typeof req.body?.adminNotes === 'string' ? req.body.adminNotes : undefined;

      const updated = await updateAppointmentStatus(id, status, adminNotes);
      if (!updated) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }
      res.json({ appointment: updated });
    } catch (error: unknown) {
      console.error('PATCH /api/admin/appointments/:id failed:', error);
      res.status(500).json({ error: 'Unable to update appointment.' });
    }
  });

  app.delete('/api/admin/appointments/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid appointment ID.' });
        return;
      }
      const deleted = await deleteAppointmentById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/appointments/:id failed:', error);
      res.status(500).json({ error: 'Unable to delete appointment.' });
    }
  });

  // Enquiries admin routes
  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid enquiry ID.' });
        return;
      }
      const status = String(req.body?.status || '');
      if (!['New', 'Responded', 'Archived'].includes(status)) {
        res.status(400).json({ error: 'Invalid enquiry status.' });
        return;
      }
      const updated = await updateEnquiryStatus(
        id,
        status as 'New' | 'Responded' | 'Archived',
      );
      if (!updated) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ enquiry: updated });
    } catch (error: unknown) {
      console.error('PATCH /api/admin/enquiries/:id failed:', error);
      res.status(500).json({ error: 'Unable to update enquiry.' });
    }
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid enquiry ID.' });
        return;
      }
      const deleted = await deleteEnquiryById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/enquiries/:id failed:', error);
      res.status(500).json({ error: 'Unable to delete enquiry.' });
    }
  });

  // Treatments admin CRUD
  const parseTreatmentArrays = (body: Record<string, unknown>) => {
    const benefits = Array.isArray(body.benefits)
      ? body.benefits.map((b) => String(b || '').trim()).filter(Boolean)
      : undefined;
    const options = Array.isArray(body.options)
      ? body.options
          .filter((o): o is Record<string, unknown> => Boolean(o && typeof o === 'object'))
          .map((o) => ({
            name: String(o.name || '').trim(),
            description: String(o.description || '').trim(),
          }))
          .filter((o) => o.name)
      : undefined;
    const procedureSteps = Array.isArray(body.procedureSteps)
      ? body.procedureSteps
          .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
          .map((s) => ({
            title: String(s.title || '').trim(),
            detail: String(s.detail || '').trim(),
          }))
          .filter((s) => s.title)
      : undefined;
    const faqs = Array.isArray(body.faqs)
      ? body.faqs
          .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === 'object'))
          .map((f) => ({
            q: String(f.q || '').trim(),
            a: String(f.a || '').trim(),
          }))
          .filter((f) => f.q && f.a)
      : undefined;

    return { benefits, options, procedureSteps, faqs };
  };

  app.post('/api/admin/treatments', requireAdmin, async (req, res) => {
    try {
      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || 'General').trim();
      const shortDescription = String(req.body?.shortDescription || '').trim();
      const overview = String(req.body?.overview || '').trim();
      const imageUrl = String(req.body?.imageUrl || '').trim();

      if (!title || !shortDescription || !overview) {
        res.status(400).json({ error: 'Title, short description, and overview are required.' });
        return;
      }
      if (!isValidSafeUrl(imageUrl)) {
        res.status(400).json({ error: 'Invalid image URL provided.' });
        return;
      }

      const parsed = parseTreatmentArrays(req.body || {});
      const created = await createTreatment({
        title,
        slug: String(req.body?.slug || ''),
        category,
        shortDescription,
        overview,
        benefits: parsed.benefits || [],
        options: parsed.options || [],
        procedureSteps: parsed.procedureSteps || [],
        recoveryNotes: String(req.body?.recoveryNotes || ''),
        suitabilityNotes: String(req.body?.suitabilityNotes || ''),
        faqs: parsed.faqs || [],
        seoTitle: String(req.body?.seoTitle || ''),
        seoDescription: String(req.body?.seoDescription || ''),
        imageUrl,
        isActive: Boolean(req.body?.isActive ?? true),
      });
      res.status(201).json({ treatment: created });
    } catch (error: unknown) {
      console.error('POST /api/admin/treatments failed:', error);
      res.status(500).json({ error: 'Unable to create treatment.' });
    }
  });

  app.put('/api/admin/treatments/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid treatment ID.' });
        return;
      }
      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || '').trim();
      const shortDescription = String(req.body?.shortDescription || '').trim();
      const overview = String(req.body?.overview || '').trim();
      const suitabilityNotes = String(req.body?.suitabilityNotes || '').trim();
      const imageUrl = String(req.body?.imageUrl || '').trim();
      const isActive = Boolean(req.body?.isActive ?? true);

      if (!title || !shortDescription || !overview) {
        res.status(400).json({ error: 'Title, short description, and overview are required.' });
        return;
      }
      if (!isValidSafeUrl(imageUrl)) {
        res.status(400).json({ error: 'Invalid image URL provided.' });
        return;
      }

      const parsed = parseTreatmentArrays(req.body || {});
      const updated = await updateTreatmentById(id, {
        title,
        category: category || 'General',
        shortDescription,
        overview,
        benefits: parsed.benefits,
        options: parsed.options,
        procedureSteps: parsed.procedureSteps,
        recoveryNotes:
          typeof req.body?.recoveryNotes === 'string' ? req.body.recoveryNotes : undefined,
        suitabilityNotes,
        faqs: parsed.faqs,
        seoTitle: typeof req.body?.seoTitle === 'string' ? req.body.seoTitle : undefined,
        seoDescription:
          typeof req.body?.seoDescription === 'string' ? req.body.seoDescription : undefined,
        imageUrl,
        isActive,
      });
      if (!updated) {
        res.status(404).json({ error: 'Treatment not found.' });
        return;
      }
      res.json({ treatment: updated });
    } catch (error: unknown) {
      console.error('PUT /api/admin/treatments/:id failed:', error);
      res.status(500).json({ error: 'Unable to update treatment.' });
    }
  });

  app.delete('/api/admin/treatments/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid treatment ID.' });
        return;
      }
      const deleted = await deleteTreatmentById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Treatment not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/treatments/:id failed:', error);
      res.status(500).json({ error: 'Unable to delete treatment.' });
    }
  });

  // Doctor profile admin route
  app.put('/api/admin/doctor/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid doctor profile ID.' });
        return;
      }
      const portraitUrl = String(req.body?.portraitUrl || '').trim();
      if (!isValidSafeUrl(portraitUrl)) {
        res.status(400).json({ error: 'Invalid portrait image URL.' });
        return;
      }
      const name = String(req.body?.name || '').trim();
      if (!name) {
        res.status(400).json({ error: 'Doctor name is required.' });
        return;
      }

      const updated = await updateDoctorProfile(id, {
        name,
        roleTitle: String(req.body?.roleTitle || 'Lead Dental Clinician'),
        qualifications: String(req.body?.qualifications || ''),
        specialisation: String(req.body?.specialisation || ''),
        experience: String(req.body?.experience || ''),
        registrationNote: String(req.body?.registrationNote || ''),
        bio: String(req.body?.bio || ''),
        portraitUrl,
        verificationNote: String(req.body?.verificationNote || ''),
      });
      if (!updated) {
        res.status(404).json({ error: 'Doctor profile not found.' });
        return;
      }
      res.json({ doctor: updated });
    } catch (error: unknown) {
      console.error('PUT /api/admin/doctor/:id failed:', error);
      res.status(500).json({ error: 'Unable to update doctor profile.' });
    }
  });

  // Gallery admin routes
  app.post('/api/admin/gallery', requireAdmin, async (req, res) => {
    try {
      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || 'Clinic Case').trim();
      const caption = String(req.body?.caption || '').trim();
      const beforeImageUrl = String(req.body?.beforeImageUrl || '').trim();
      const afterImageUrl = String(req.body?.afterImageUrl || '').trim();
      const consentVerified = Boolean(req.body?.consentVerified);
      const isIllustrative = Boolean(req.body?.isIllustrative);

      if (!title || !beforeImageUrl || !afterImageUrl) {
        res
          .status(400)
          .json({ error: 'Title, before/primary image, and after image are required.' });
        return;
      }
      if (!isValidSafeUrl(beforeImageUrl) || !isValidSafeUrl(afterImageUrl)) {
        res.status(400).json({ error: 'Invalid image URL or unsupported file format.' });
        return;
      }

      const created = await createGalleryItem({
        title,
        category,
        caption,
        beforeImageUrl,
        afterImageUrl,
        consentVerified,
        isIllustrative,
      });
      res.status(201).json({ item: created });
    } catch (error: unknown) {
      console.error('POST /api/admin/gallery failed:', error);
      res.status(500).json({ error: 'Unable to save gallery item.' });
    }
  });

  app.put('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid gallery item ID.' });
        return;
      }

      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || 'Before & After Comparison').trim();
      const caption = String(req.body?.caption || '').trim();
      const beforeImageUrl = String(req.body?.beforeImageUrl || '').trim();
      const afterImageUrl = String(req.body?.afterImageUrl || '').trim();
      const consentVerified = Boolean(req.body?.consentVerified);
      const isIllustrative = Boolean(req.body?.isIllustrative);

      if (!title || !beforeImageUrl || !afterImageUrl) {
        res
          .status(400)
          .json({ error: 'Title, before/primary image, and after image are required.' });
        return;
      }
      if (!isValidSafeUrl(beforeImageUrl) || !isValidSafeUrl(afterImageUrl)) {
        res.status(400).json({ error: 'Invalid image URL or unsupported file format.' });
        return;
      }

      const updated = await updateGalleryItemById(id, {
        title,
        category,
        caption,
        beforeImageUrl,
        afterImageUrl,
        consentVerified,
        isIllustrative,
      });
      if (!updated) {
        res.status(404).json({ error: 'Gallery item not found.' });
        return;
      }
      res.json({ item: updated });
    } catch (error: unknown) {
      console.error('PUT /api/admin/gallery/:id failed:', error);
      res.status(500).json({ error: 'Unable to update gallery item.' });
    }
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid gallery item ID.' });
        return;
      }
      const deleted = await deleteGalleryItemById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Gallery item not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/gallery/:id failed:', error);
      res.status(500).json({ error: 'Unable to delete gallery item.' });
    }
  });

  // Testimonials admin CRUD
  app.post('/api/admin/testimonials', requireAdmin, async (req, res) => {
    try {
      const patientName = String(req.body?.patientName || '').trim();
      const quote = String(req.body?.quote || '').trim();
      const videoUrl = String(req.body?.videoUrl || '').trim();
      if (!patientName || !quote) {
        res.status(400).json({ error: 'Patient name and verified quote are required.' });
        return;
      }
      if (!isValidSafeUrl(videoUrl)) {
        res.status(400).json({ error: 'Invalid video link URL.' });
        return;
      }
      const created = await createTestimonial({
        patientName,
        treatmentName: String(req.body?.treatmentName || ''),
        quote,
        visitDateLabel: String(req.body?.visitDateLabel || ''),
        videoUrl,
        source: String(req.body?.source || 'Verified Patient'),
        isPublished: Boolean(req.body?.isPublished ?? false),
      });
      res.status(201).json({ testimonial: created });
    } catch (error: unknown) {
      console.error('POST /api/admin/testimonials failed:', error);
      res.status(500).json({ error: 'Unable to save testimonial.' });
    }
  });

  app.put('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid testimonial ID.' });
        return;
      }
      const patientName = String(req.body?.patientName || '').trim();
      const quote = String(req.body?.quote || '').trim();
      const videoUrl = String(req.body?.videoUrl || '').trim();
      if (!patientName || !quote) {
        res.status(400).json({ error: 'Patient name and quote are required.' });
        return;
      }
      if (!isValidSafeUrl(videoUrl)) {
        res.status(400).json({ error: 'Invalid video link URL.' });
        return;
      }
      const updated = await updateTestimonialById(id, {
        patientName,
        treatmentName: String(req.body?.treatmentName || ''),
        quote,
        visitDateLabel: String(req.body?.visitDateLabel || ''),
        videoUrl,
        source: String(req.body?.source || 'Verified Patient'),
        isPublished: Boolean(req.body?.isPublished ?? false),
      });
      if (!updated) {
        res.status(404).json({ error: 'Testimonial not found.' });
        return;
      }
      res.json({ testimonial: updated });
    } catch (error: unknown) {
      console.error('PUT /api/admin/testimonials/:id failed:', error);
      res.status(500).json({ error: 'Unable to update testimonial.' });
    }
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid testimonial ID.' });
        return;
      }
      const deleted = await deleteTestimonialById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Testimonial not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/testimonials/:id failed:', error);
      res.status(500).json({ error: 'Unable to delete testimonial.' });
    }
  });

  // Campaigns admin CRUD
  app.post('/api/admin/campaigns', requireAdmin, async (req, res) => {
    try {
      const title = String(req.body?.title || '').trim();
      const summary = String(req.body?.summary || '').trim();
      const description = String(req.body?.description || '').trim();
      const ctaUrl = String(req.body?.ctaUrl || '#appointment').trim();
      if (!title || !summary || !description) {
        res.status(400).json({ error: 'Title, summary, and description are required.' });
        return;
      }
      if (!isValidSafeUrl(ctaUrl)) {
        res.status(400).json({ error: 'Invalid CTA URL.' });
        return;
      }
      const created = await createCampaign({
        title,
        badgeLabel: String(req.body?.badgeLabel || 'Hospital Offer'),
        summary,
        description,
        ctaLabel: String(req.body?.ctaLabel || 'Book Consultation'),
        ctaUrl,
        startDate: String(req.body?.startDate || ''),
        endDate: String(req.body?.endDate || ''),
        isActive: Boolean(req.body?.isActive ?? false),
      });
      res.status(201).json({ campaign: created });
    } catch (error: unknown) {
      console.error('POST /api/admin/campaigns failed:', error);
      res.status(500).json({ error: 'Unable to create campaign.' });
    }
  });

  app.put('/api/admin/campaigns/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid campaign ID.' });
        return;
      }
      const title = String(req.body?.title || '').trim();
      const summary = String(req.body?.summary || '').trim();
      const description = String(req.body?.description || '').trim();
      const ctaUrl = String(req.body?.ctaUrl || '#appointment').trim();
      if (!title || !summary || !description) {
        res.status(400).json({ error: 'Title, summary, and description are required.' });
        return;
      }
      if (!isValidSafeUrl(ctaUrl)) {
        res.status(400).json({ error: 'Invalid CTA URL.' });
        return;
      }
      const updated = await updateCampaignById(id, {
        title,
        badgeLabel: String(req.body?.badgeLabel || 'Hospital Offer'),
        summary,
        description,
        ctaLabel: String(req.body?.ctaLabel || 'Book Consultation'),
        ctaUrl,
        startDate: String(req.body?.startDate || ''),
        endDate: String(req.body?.endDate || ''),
        isActive: Boolean(req.body?.isActive ?? false),
      });
      if (!updated) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      res.json({ campaign: updated });
    } catch (error: unknown) {
      console.error('PUT /api/admin/campaigns/:id failed:', error);
      res.status(500).json({ error: 'Unable to update campaign.' });
    }
  });

  app.delete('/api/admin/campaigns/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid campaign ID.' });
        return;
      }
      const deleted = await deleteCampaignById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/campaigns/:id failed:', error);
      res.status(500).json({ error: 'Unable to delete campaign.' });
    }
  });

  // Blog admin CRUD
  app.post('/api/admin/blog', requireAdmin, async (req, res) => {
    try {
      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || 'Dental Treatments').trim();
      const excerpt = String(req.body?.excerpt || '').trim();
      const content = String(req.body?.content || '').trim();
      const featuredImageUrl = String(req.body?.featuredImageUrl || '').trim();

      if (!title || !excerpt || !content) {
        res.status(400).json({ error: 'Title, excerpt, and article content are required.' });
        return;
      }
      if (!isValidSafeUrl(featuredImageUrl)) {
        res.status(400).json({ error: 'Invalid featured image URL.' });
        return;
      }
      const created = await createBlogPost({
        title,
        slug: String(req.body?.slug || ''),
        category,
        excerpt,
        content,
        featuredImageUrl,
        seoTitle: String(req.body?.seoTitle || ''),
        seoDescription: String(req.body?.seoDescription || ''),
        isPublished: Boolean(req.body?.isPublished ?? true),
      });
      res.status(201).json({ post: created });
    } catch (error: unknown) {
      console.error('POST /api/admin/blog failed:', error);
      res.status(500).json({ error: 'Unable to publish blog post.' });
    }
  });

  app.put('/api/admin/blog/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid article ID.' });
        return;
      }
      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || 'Dental Treatments').trim();
      const excerpt = String(req.body?.excerpt || '').trim();
      const content = String(req.body?.content || '').trim();
      const featuredImageUrl = String(req.body?.featuredImageUrl || '').trim();

      if (!title || !excerpt || !content) {
        res.status(400).json({ error: 'Title, excerpt, and content are required.' });
        return;
      }
      if (!isValidSafeUrl(featuredImageUrl)) {
        res.status(400).json({ error: 'Invalid featured image URL.' });
        return;
      }
      const updated = await updateBlogPostById(id, {
        title,
        category,
        excerpt,
        content,
        featuredImageUrl,
        seoTitle: String(req.body?.seoTitle || ''),
        seoDescription: String(req.body?.seoDescription || ''),
        isPublished: Boolean(req.body?.isPublished ?? true),
      });
      if (!updated) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      res.json({ post: updated });
    } catch (error: unknown) {
      console.error('PUT /api/admin/blog/:id failed:', error);
      res.status(500).json({ error: 'Unable to update article.' });
    }
  });

  app.delete('/api/admin/blog/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid article ID.' });
        return;
      }
      const deleted = await deleteBlogPostById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      res.json({ deleted });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/blog/:id failed:', error);
      res.status(500).json({ error: 'Unable to delete article.' });
    }
  });

  // Settings, stats, schedule slots, blocked dates & homepage FAQs admin route
  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    try {
      const googleProfileUrl = String(req.body?.googleProfileUrl || '').trim();
      if (!isValidSafeUrl(googleProfileUrl)) {
        res.status(400).json({ error: 'Invalid Google Business Profile URL.' });
        return;
      }

      const timings = Array.isArray(req.body?.timings) ? req.body.timings : [];
      const sanitizedTimings = timings
        .filter((t: unknown) => t && typeof t === 'object')
        .map((t: Record<string, unknown>) => ({
          days: String(t.days || '').trim(),
          hours: String(t.hours || '').trim(),
          note: String(t.note || '').trim(),
        }))
        .filter((t: { days: string; hours: string }) => t.days && t.hours);

      const sanitizedStats = Array.isArray(req.body?.stats)
        ? req.body.stats
            .filter((s: unknown) => s && typeof s === 'object')
            .map((s: Record<string, unknown>) => ({
              label: String(s.label || '').trim(),
              value: String(s.value || '').trim(),
              note: String(s.note || '').trim(),
              isPublished: Boolean(s.isPublished ?? true),
            }))
            .filter((s: { label: string; value: string }) => s.label && s.value)
        : undefined;

      const sanitizedSlots = Array.isArray(req.body?.bookingSlots)
        ? req.body.bookingSlots
            .filter((s: unknown) => s && typeof s === 'object')
            .map((s: Record<string, unknown>) => ({
              time: String(s.time || '').trim(),
              period: s.period === 'Evening' ? ('Evening' as const) : ('Morning' as const),
              isActive: Boolean(s.isActive ?? true),
            }))
            .filter((s: { time: string }) => s.time)
        : undefined;

      const sanitizedBlockedDates = Array.isArray(req.body?.blockedDates)
        ? req.body.blockedDates
            .filter((b: unknown) => b && typeof b === 'object')
            .map((b: Record<string, unknown>) => ({
              date: String(b.date || '').trim(),
              reason: String(b.reason || 'Clinic Closed').trim(),
            }))
            .filter((b: { date: string }) => /^\d{4}-\d{2}-\d{2}$/.test(b.date))
        : undefined;

      const sanitizedFaqs = Array.isArray(req.body?.homeFaqs)
        ? req.body.homeFaqs
            .filter((f: unknown) => f && typeof f === 'object')
            .map((f: Record<string, unknown>) => ({
              q: String(f.q || '').trim(),
              a: String(f.a || '').trim(),
            }))
            .filter((f: { q: string; a: string }) => f.q && f.a)
        : undefined;

      const updated = await updatePrimarySettings({
        businessName: String(req.body?.businessName || 'Dr Pawar Dental Hospital'),
        addressLine1: String(req.body?.addressLine1 || ''),
        addressLine2: String(req.body?.addressLine2 || ''),
        city: String(req.body?.city || 'Delhi'),
        pincode: String(req.body?.pincode || '110096'),
        phone: String(req.body?.phone || '9013257881'),
        whatsappNumber: String(req.body?.whatsappNumber || '919013257881'),
        email: String(req.body?.email || ''),
        googleProfileUrl,
        timings: sanitizedTimings,
        stats: sanitizedStats,
        bookingSlots: sanitizedSlots,
        blockedDates: sanitizedBlockedDates,
        homeFaqs: sanitizedFaqs,
        cghsStatus: String(req.body?.cghsStatus || ''),
        cghsNote: String(req.body?.cghsNote || ''),
        dgehsStatus: String(req.body?.dgehsStatus || ''),
        dgehsNote: String(req.body?.dgehsNote || ''),
      });
      if (!updated) {
        res.status(404).json({ error: 'Settings record not found.' });
        return;
      }
      res.json({ settings: updated });
    } catch (error: unknown) {
      console.error('PUT /api/admin/settings failed:', error);
      res.status(500).json({ error: 'Unable to update hospital settings.' });
    }
  });

  // Frontend serving (Vite dev middleware in dev, dist/ static in production)
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Dr Pawar Dental Hospital server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
