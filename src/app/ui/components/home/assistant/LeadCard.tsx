import React from 'react';
import { Lead, LeadStatus } from './types';
import { Phone, Mail, Sparkles, DollarSign, Calendar, User } from 'lucide-react';

interface LeadCardProps {
  lead: Lead;
  isCompact?: boolean;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead, isCompact = false }) => {
  const getStatusColor = (status: LeadStatus) => {
    switch (status) {
      case LeadStatus.NEW: return 'bg-blue-100 text-blue-700 border-blue-200';
      case LeadStatus.INQUIRY: return 'bg-sky-100 text-sky-700 border-sky-200';
      case LeadStatus.CONSULTATION: return 'bg-purple-100 text-purple-700 border-purple-200';
      case LeadStatus.BOOKED: return 'bg-green-100 text-green-700 border-green-200';
      case LeadStatus.COMPLETED: return 'bg-teal-100 text-teal-700 border-teal-200';
      case LeadStatus.CANCELLED: return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 w-full mb-3 animate-fade-in-up">
      <div className="flex  w-full items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <img 
            src={lead.avatarUrl} 
            alt={lead.name} 
            className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
          />
          <div>
            <h3 className="font-semibold text-slate-900 leading-tight">{lead.name}</h3>
            <div className="flex items-center gap-1 text-slate-500 text-sm">
              <Sparkles size={12} className="text-pink-400" />
              <span>{lead.company}</span>
            </div>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(lead.status)}`}>
          {lead.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-center gap-2">
            <div className="bg-green-100 p-1.5 rounded-full text-green-600">
                <DollarSign size={14} />
            </div>
            <div>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Est. Value</p>
                <p className="text-sm font-semibold text-slate-800">${lead.value.toLocaleString()}</p>
            </div>
        </div>
        
        {/* Stylist Display */}
        <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-center gap-2">
            <div className="bg-violet-100 p-1.5 rounded-full text-violet-600">
                <User size={14} />
            </div>
            <div>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Stylist</p>
                <p className="text-sm font-semibold text-slate-800">{lead.stylist || 'Unassigned'}</p>
            </div>
        </div>
      </div>

      {!isCompact && (
        <div className="flex gap-2 mt-2">
          {lead.phone && (
            <button className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors">
              <Phone size={16} />
              Call
            </button>
          )}
          {lead.email && (
            <button className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
              <Mail size={16} />
              Email
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default LeadCard;