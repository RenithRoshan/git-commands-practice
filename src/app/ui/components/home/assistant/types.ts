export enum LeadStatus {
  NEW = 'New',
  INQUIRY = 'Inquiry',
  CONSULTATION = 'Consultation',
  BOOKED = 'Booked',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export interface Stylist {
  id: string;
  name: string;
  specialty: string;
  avatarUrl: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string; // Used as "Service Interest"
  email?: string;
  phone?: string;
  value: number;
  status: LeadStatus;
  notes?: string;
  createdAt: string; // ISO Date string
  avatarUrl: string;
  stylist?: string; // Name of assigned stylist
}

export type MessageRole = 'user' | 'model' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text?: string;
  // If the message contains structured data to render a specific UI
  data?: {
    type: 'lead_created' | 'lead_list' | 'summary';
    payload: any;
  };
  timestamp: number;
}