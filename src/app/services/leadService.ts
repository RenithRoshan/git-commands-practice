import { Stylist, LeadStatus, Lead } from "@/app/ui/components/home/assistant/types";
import AppImages from "@/lib/config/AppImages";



// Mock Stylists are still useful for the UI mapping if the backend doesn't return full stylist objects yet
export const STYLISTS: Stylist[] = [
  { id: '1', name: 'Sarah', specialty: 'Senior Stylist', avatarUrl: 'https://i.pravatar.cc/150?u=sarah' },
  { id: '2', name: 'Marcus', specialty: 'Color Specialist', avatarUrl: 'https://i.pravatar.cc/150?u=marcus' },
  { id: '3', name: 'Jessica', specialty: 'Nail Tech', avatarUrl: 'https://i.pravatar.cc/150?u=jessica' }
];

/**
 * Maps single-letter backend status codes to full LeadStatus Enum
 */
const mapBackendStatus = (status: string): LeadStatus => {
  const map: Record<string, LeadStatus> = {
    'A': LeadStatus.NEW,        // Active -> New
    'W': LeadStatus.BOOKED,     // Won -> Booked
    'L': LeadStatus.CANCELLED,  // Lost -> Cancelled
    'C': LeadStatus.COMPLETED,
    'I': LeadStatus.INQUIRY,
    'Q': LeadStatus.CONSULTATION
  };
  return map[(status || '').toUpperCase()] || LeadStatus.NEW;
};

/**
 * Maps source codes to readable "Service Interest" or "Company" labels
 */
const mapSourceToCompany = (source: string): string => {
  const map: Record<string, string> = {
    'PH': 'Phone Inquiry',
    'WA': 'WhatsApp Chat',
    'WB': 'Website Booking',
    'IG': 'Instagram DM'
  };
  return map[(source || '').toUpperCase()] || source || 'General Inquiry';
};

/**
 * Maps the raw JSON from Python Backend to the Lead Interface
 */
export const mapBackendLeadToFrontend = (data: any): Lead => {
  return {
    // Fallback to random ID if missing, or use provided lead_id
    id: data.lead_id ? String(data.lead_id) : Math.random().toString(),
    name: data.name || 'Unknown Client',
    // Backend doesn't have 'company', so we use 'source' or a default
    company: mapSourceToCompany(data.source),
    value: parseFloat(data.value) || 0,
    status: mapBackendStatus(data.status),
    notes: data.notes || '',
    email: (data.email && data.email !== 'N/A') ? data.email : undefined,
    phone: (data.phone && data.phone !== 'N/A') ? data.phone : undefined,
    createdAt: data.created_at || new Date().toISOString(),
    // Generate a consistent avatar based on ID or Name
    //avatarUrl: AppImages.beauty_parlour,
    avatarUrl: `https://picsum.photos/100/100?random=${data.lead_id || data.name}`, ///Use Image from our bucket if available
    stylist: data.stylist_name || 'Unassigned' 
  };
};

/**
 * Maps the summary response from Backend to SummaryData Interface
 * Fills in defaults if backend is missing fields
 */
export const mapBackendSummaryToFrontend = (data: any) => {
  if (!data) return null;
  return {
    todayLeadsCount: data.today_leads_count || 0,
    totalLeads: data.total_leads || 0,
    totalPipelineValue: data.total_pipeline_value || 0,
    wonValue: data.won_value || 0,
    statusBreakdown: data.status_breakdown || {},
    topStylist: data.top_stylist ? { name: data.top_stylist.name, value: data.top_stylist.value } : null,
    recentLeads: Array.isArray(data.recent_leads) ? data.recent_leads.map(mapBackendLeadToFrontend) : []
  };
};