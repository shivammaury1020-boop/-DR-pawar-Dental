import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Download,
  Image,
  Inbox,
  Lock,
  LogOut,
  Megaphone,
  MessageCircle,
  MessageSquareQuote,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Stethoscope,
  Trash2,
  UserCog,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import { useSiteData } from '../context/SiteDataContext';
import type {
  AppointmentRecord,
  BlogPostItem,
  CampaignItem,
  DoctorProfile,
  EnquiryRecord,
  GalleryItem,
  SiteSettings,
  TestimonialItem,
  TreatmentItem,
} from '../types/site';
import {
  APPOINTMENT_STATUSES,
  buildWhatsAppUrl,
  formatAppointmentsCsv,
  type AppointmentStatus,
} from '../shared/validation';
import {
  DoctorEditor,
  GalleryManager,
  SettingsEditor,
  TreatmentsEditor,
} from '../components/admin/AdminCmsPanels';
import {
  BlogManager,
  CampaignsManager,
  TestimonialsManager,
} from '../components/admin/AdminGrowthPanels';

type AdminTab =
  | 'appointments'
  | 'enquiries'
  | 'treatments'
  | 'doctor'
  | 'gallery'
  | 'testimonials'
  | 'campaigns'
  | 'blog'
  | 'settings';

interface AdminOverviewData {
  stats: {
    totalAppointments: number;
    newBookings: number;
    confirmedAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    totalEnquiries: number;
    newEnquiries: number;
    publishedTestimonials?: number;
    activeCampaigns?: number;
    publishedPosts?: number;
  };
  appointments: AppointmentRecord[];
  enquiries: EnquiryRecord[];
  treatments: TreatmentItem[];
  doctor: DoctorProfile | null;
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  campaigns: CampaignItem[];
  blogPosts: BlogPostItem[];
  settings: SiteSettings | null;
  adminUser: {
    email: string;
    name: string;
    role: string;
  };
}

export function AdminPage() {
  const { refresh: refreshPublicSite } = useSiteData();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');

  // Appointment & enquiry search / filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>('All');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'Hospital Admin Dashboard | Dr Pawar Dental Hospital';
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const loadOverview = useCallback(async () => {
    setLoadingData(true);
    setAuthError(null);
    setAccessDenied(false);
    try {
      const response = await authFetch('/api/admin/overview');
      const json = await response.json();
      if (response.status === 403) {
        setAccessDenied(true);
        setOverview(null);
        return;
      }
      if (!response.ok) {
        throw new Error(json.error || 'Failed to load hospital administration data.');
      }
      setOverview(json as AdminOverviewData);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to load administration dashboard.',
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && firebaseUser) {
      void loadOverview();
    } else if (authReady && !firebaseUser) {
      setOverview(null);
      setAccessDenied(false);
    }
  }, [authReady, firebaseUser, loadOverview]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please try again.',
      );
    }
  };

  const handleStatusChange = async (id: number, status: AppointmentStatus) => {
    setUpdatingId(id);
    try {
      const res = await authFetch(`/api/admin/appointments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (res.ok) await loadOverview();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteAppointment = async (id: number) => {
    setUpdatingId(id);
    try {
      const res = await authFetch(`/api/admin/appointments/${id}`, { method: 'DELETE' });
      if (res.ok) await loadOverview();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEnquiryStatusChange = async (
    id: number,
    status: 'New' | 'Responded' | 'Archived',
  ) => {
    setUpdatingId(id);
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (res.ok) await loadOverview();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteEnquiry = async (id: number) => {
    setUpdatingId(id);
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      if (res.ok) await loadOverview();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCmsSaved = async () => {
    await Promise.all([loadOverview(), refreshPublicSite()]);
  };

  const filteredAppointments = useMemo(() => {
    if (!overview) return [];
    return overview.appointments.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (dateFilter && item.preferredDate !== dateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.patientName} ${item.mobile} ${item.referenceCode} ${item.treatmentName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [overview, statusFilter, dateFilter, searchQuery]);

  const filteredEnquiries = useMemo(() => {
    if (!overview) return [];
    return overview.enquiries.filter((enq) => {
      if (enquiryStatusFilter !== 'All' && enq.status !== enquiryStatusFilter) return false;
      if (enquirySearch.trim()) {
        const q = enquirySearch.toLowerCase();
        const hay = `${enq.name} ${enq.mobile} ${enq.subject} ${enq.concern} ${enq.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [overview, enquiryStatusFilter, enquirySearch]);

  const handleExportCsv = () => {
    const csv = formatAppointmentsCsv(filteredAppointments);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-pawar-dental-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <p className="text-sm text-[#68747B]">Checking hospital staff session...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-[2px] border border-[#E8E7E2] p-8 sm:p-10">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#35726A] font-medium">
            <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Staff Administration</span>
          </div>
          <h1 className="mt-4 font-display text-2xl sm:text-3xl font-light text-[#142B3B]">
            Hospital Staff Portal
          </h1>
          <p className="mt-3 text-sm text-[#525E65] leading-relaxed">
            Restricted administration workspace for Dr Pawar Dental Hospital. Sign in with an
            authorised administrator Google account to manage appointments, enquiries, treatments,
            testimonials, campaigns, blog articles, and clinic schedule.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-[2px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="mt-7 w-full py-3.5 px-4 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>

          <div className="mt-7 pt-5 border-t border-[#E8E7E2] flex items-center justify-between text-xs text-[#68747B]">
            <span>Role-based access protected</span>
            <Link to="/" className="font-medium text-[#35726A] hover:text-[#142B3B]">
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-[2px] border border-[#E8E7E2] p-8 text-center">
          <div className="w-11 h-11 rounded-[2px] bg-red-50 text-red-700 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="mt-4 font-display text-xl font-medium text-[#142B3B]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-[#525E65]">
            Signed in as <span className="font-medium text-[#142B3B]">{firebaseUser.email}</span>,
            which is not assigned the hospital administrator role.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void logOut()}
              className="px-5 py-2.5 text-[13px] font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] rounded-[2px] cursor-pointer"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 text-[13px] font-medium text-[#142B3B] border border-[#E8E7E2] rounded-[2px]"
            >
              Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof Calendar; count?: number }> = [
    {
      id: 'appointments',
      label: 'Appointments',
      icon: Calendar,
      count: overview?.stats.newBookings,
    },
    {
      id: 'enquiries',
      label: 'Patient Enquiries',
      icon: Inbox,
      count: overview?.stats.newEnquiries,
    },
    { id: 'treatments', label: 'Treatments CMS', icon: Stethoscope },
    { id: 'doctor', label: 'Doctor Profile', icon: UserCog },
    { id: 'gallery', label: 'Gallery Manager', icon: Image },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
    { id: 'blog', label: 'Blog & Education', icon: BookOpen },
    { id: 'settings', label: 'Clinic Info & Schedule', icon: Settings },
  ];

  const statusTextStyle: Record<string, string> = {
    New: 'text-amber-800 bg-amber-50 border-amber-200',
    Confirmed: 'text-[#35726A] bg-[#F1F7F6] border-[#438C83]/30',
    Completed: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    Cancelled: 'text-red-800 bg-red-50 border-red-200',
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col lg:flex-row">
      {/* Admin Left Sidebar */}
      <aside className="w-full lg:w-64 bg-[#142B3B] text-white shrink-0 flex flex-col">
        <div className="px-5 py-6 border-b border-white/10">
          <p className="font-display font-semibold text-xs tracking-[0.14em] uppercase text-white">
            DR PAWAR DENTAL
          </p>
          <p className="text-xs text-[#8FA0AB] mt-1">Hospital Administration</p>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-[2px] text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white/12 text-white'
                    : 'text-[#B8C6CE] hover:bg-white/6 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#88C2BA]" strokeWidth={1.6} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="font-mono text-xs text-[#88C2BA] tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-[#B8C6CE] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Hospital Website</span>
          </Link>
          <button
            type="button"
            onClick={() => void logOut()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/15 rounded-[2px] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E8E7E2] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#68747B]">
              Admin Workspace / {navItems.find((n) => n.id === activeTab)?.label}
            </p>
            <h1 className="font-display font-medium text-xl text-[#142B3B]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-[#68747B] hidden sm:inline">
              {overview?.adminUser.email || firebaseUser.email}
            </span>
            <button
              type="button"
              onClick={() => void loadOverview()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#142B3B] border border-[#E8E7E2] hover:bg-[#FAF9F6] rounded-[2px] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="p-6 space-y-6 flex-1">
          {authError && (
            <div className="p-4 rounded-[2px] bg-red-50 border border-red-200 text-sm text-red-700">
              {authError}
            </div>
          )}

          {/* KPI Summary Strip */}
          {overview && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Appointments', value: overview.stats.totalAppointments },
                { label: 'New Bookings', value: overview.stats.newBookings },
                { label: 'Confirmed', value: overview.stats.confirmedAppointments },
                { label: 'Patient Enquiries', value: overview.stats.totalEnquiries },
                { label: 'Published Reviews', value: overview.stats.publishedTestimonials ?? 0 },
                { label: 'Published Articles', value: overview.stats.publishedPosts ?? 0 },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-white rounded-[2px] border border-[#E8E7E2] px-4 py-3.5"
                >
                  <p className="text-xs text-[#68747B]">{kpi.label}</p>
                  <p className="mt-1 font-display font-light text-2xl text-[#142B3B] tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* A. APPOINTMENTS VIEW */}
          {activeTab === 'appointments' && overview && (
            <div className="bg-white rounded-[2px] border border-[#E8E7E2] overflow-hidden">
              <div className="p-4 border-b border-[#E8E7E2] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative min-w-[220px] flex-1 max-w-xs">
                    <Search className="w-4 h-4 text-[#68747B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, mobile, or ref..."
                      aria-label="Search appointments"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter appointments by status"
                    className="px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] bg-white"
                  >
                    <option value="All">All Statuses</option>
                    {APPOINTMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    aria-label="Filter appointments by preferred date"
                    className="px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] tabular-nums"
                  />
                  {(searchQuery || statusFilter !== 'All' || dateFilter) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('All');
                        setDateFilter('');
                      }}
                      className="text-xs font-medium text-[#68747B] hover:text-[#142B3B] cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredAppointments.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#142B3B] hover:bg-[#1E3A4E] disabled:opacity-50 rounded-[2px] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="font-display font-medium text-base text-[#142B3B]">
                    No appointments match the current view
                  </p>
                  <p className="mt-1 text-sm text-[#68747B]">
                    New patient bookings submitted from the hospital website will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#FAF9F6] border-b border-[#E8E7E2] text-xs text-[#68747B]">
                        <th className="py-3 px-4 font-medium">Reference</th>
                        <th className="py-3 px-4 font-medium">Patient</th>
                        <th className="py-3 px-4 font-medium">Treatment</th>
                        <th className="py-3 px-4 font-medium">Preferred Slot</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E7E2]">
                      {filteredAppointments.map((apt) => (
                        <tr key={apt.id} className="hover:bg-[#FAF9F6]/60">
                          <td className="py-3.5 px-4 font-mono text-xs text-[#525E65] tabular-nums whitespace-nowrap">
                            {apt.referenceCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[#142B3B]">{apt.patientName}</p>
                            <p className="text-xs text-[#68747B] tabular-nums">
                              {apt.mobile}
                              {apt.email ? ` · ${apt.email}` : ''}
                            </p>
                            {apt.message && (
                              <p className="text-xs text-[#68747B] mt-0.5 max-w-xs truncate">
                                Note: {apt.message}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-[#525E65]">{apt.treatmentName}</td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#525E65] tabular-nums whitespace-nowrap">
                            {apt.preferredDate} · {apt.preferredTime}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={apt.status}
                              disabled={updatingId === apt.id}
                              onChange={(e) =>
                                void handleStatusChange(
                                  apt.id,
                                  e.target.value as AppointmentStatus,
                                )
                              }
                              aria-label={`Update status for ${apt.patientName}`}
                              className={`px-2.5 py-1 text-xs font-medium rounded-[2px] border ${
                                statusTextStyle[apt.status] || 'border-[#E8E7E2] bg-white'
                              }`}
                            >
                              {APPOINTMENT_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-3">
                              <a
                                href={buildWhatsAppUrl(
                                  apt.mobile,
                                  `Hello ${apt.patientName}, this is Dr Pawar Dental Hospital regarding your ${apt.treatmentName} appointment request (${apt.referenceCode}) on ${apt.preferredDate} at ${apt.preferredTime}.`,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#35726A] hover:text-[#142B3B]"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => void handleDeleteAppointment(apt.id)}
                                disabled={updatingId === apt.id}
                                aria-label={`Delete appointment ${apt.referenceCode}`}
                                className="text-red-700 hover:text-red-900 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* B. PATIENT ENQUIRIES VIEW (Contact Form + Concern Selector) */}
          {activeTab === 'enquiries' && overview && (
            <div className="bg-white rounded-[2px] border border-[#E8E7E2] overflow-hidden">
              <div className="p-4 border-b border-[#E8E7E2] flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-[#68747B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search patient, concern, mobile..."
                    aria-label="Search patient enquiries"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2]"
                  />
                </div>
                <select
                  value={enquiryStatusFilter}
                  onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                  aria-label="Filter enquiries by status"
                  className="px-3 py-2 text-sm rounded-[2px] border border-[#E8E7E2] bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Responded">Responded</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              {filteredEnquiries.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="font-display font-medium text-base text-[#142B3B]">
                    No patient enquiries match the current filter
                  </p>
                  <p className="mt-1 text-sm text-[#68747B]">
                    Submissions from the Patient Concern Selector and Contact Form appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#E8E7E2]">
                  {filteredEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#68747B]">
                          <span className="font-medium text-[#142B3B] text-sm">{enq.name}</span>
                          <span>·</span>
                          <span className="tabular-nums">{enq.mobile}</span>
                          {enq.concern && (
                            <span className="px-2 py-0.5 bg-[#F1F7F6] text-[#35726A] border border-[#438C83]/30 rounded-[2px] font-medium">
                              Concern: {enq.concern}
                            </span>
                          )}
                          <span className="px-2 py-0.5 bg-[#FAF9F6] text-[#525E65] border border-[#E8E7E2] rounded-[2px]">
                            Via {enq.preferredContactMethod || 'Phone Call'}
                          </span>
                          <span>·</span>
                          <span>{enq.source || 'Contact Form'}</span>
                        </div>
                        <p className="mt-2 text-sm text-[#525E65] leading-relaxed">{enq.message}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <a
                          href={buildWhatsAppUrl(
                            enq.mobile,
                            `Hello ${enq.name}, this is Dr Pawar Dental Hospital following up on your dental enquiry${
                              enq.concern ? ` regarding ${enq.concern}` : ''
                            }.`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-[#35726A] hover:text-[#142B3B]"
                        >
                          WhatsApp
                        </a>
                        <select
                          value={enq.status}
                          disabled={updatingId === enq.id}
                          onChange={(e) =>
                            void handleEnquiryStatusChange(
                              enq.id,
                              e.target.value as 'New' | 'Responded' | 'Archived',
                            )
                          }
                          aria-label={`Update enquiry status for ${enq.name}`}
                          className="px-2.5 py-1.5 text-xs font-medium rounded-[2px] border border-[#E8E7E2] bg-white"
                        >
                          <option value="New">New</option>
                          <option value="Responded">Responded</option>
                          <option value="Archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => void handleDeleteEnquiry(enq.id)}
                          aria-label={`Delete enquiry from ${enq.name}`}
                          className="text-red-700 hover:text-red-900 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* C–I. CMS & MANAGEMENT MODULES */}
          {activeTab === 'treatments' && overview && (
            <TreatmentsEditor treatments={overview.treatments} onSaved={handleCmsSaved} />
          )}
          {activeTab === 'doctor' && overview?.doctor && (
            <DoctorEditor doctor={overview.doctor} onSaved={handleCmsSaved} />
          )}
          {activeTab === 'gallery' && overview && (
            <GalleryManager gallery={overview.gallery} onSaved={handleCmsSaved} />
          )}
          {activeTab === 'testimonials' && overview && (
            <TestimonialsManager testimonials={overview.testimonials} onSaved={handleCmsSaved} />
          )}
          {activeTab === 'campaigns' && overview && (
            <CampaignsManager campaigns={overview.campaigns} onSaved={handleCmsSaved} />
          )}
          {activeTab === 'blog' && overview && (
            <BlogManager posts={overview.blogPosts} onSaved={handleCmsSaved} />
          )}
          {activeTab === 'settings' && overview?.settings && (
            <SettingsEditor settings={overview.settings} onSaved={handleCmsSaved} />
          )}
        </div>
      </div>
    </div>
  );
}
