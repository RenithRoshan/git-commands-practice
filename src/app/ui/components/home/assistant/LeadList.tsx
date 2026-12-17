import React, { useRef } from 'react';
import { Lead } from './types';
import LeadCard from './LeadCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface LeadListProps {
  leads: Lead[];
}

const LeadList: React.FC<LeadListProps> = ({ leads }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (leads.length === 0) {
    return (
      <div className="p-4 bg-slate-50 rounded-xl text-center text-slate-500 text-sm">
        No leads found.
      </div>
    );
  }

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = window.innerWidth * 0.75; // Scroll by roughly one card width
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const targetScroll = direction === 'left' 
        ? currentScroll - scrollAmount 
        : currentScroll + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="w-full relative group">
      {/* Navigation Buttons - Visible if multiple items exist */}
 
        {leads.map((lead, index) => (
          // Use index in key to handle duplicate lead_ids from backend
          <div key={`${lead.id}-${index}`} className="w-[350px]">
            <LeadCard lead={lead} isCompact={true} />
          </div>
        ))}
        
        {/* Spacer for right padding in scroll view */}  

      {/* {leads.length > 1 && (
        <>
          <button 
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-sm border border-slate-200 shadow-md rounded-full p-1.5 text-slate-700 hover:bg-white transition-all disabled:opacity-30"
            aria-label="Previous lead"
          >
            <ChevronLeft size={18} />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-sm border border-slate-200 shadow-md rounded-full p-1.5 text-slate-700 hover:bg-white transition-all"
            aria-label="Next lead"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )} */}

      {/* 
        Horizontal Scroll Container 
        -mx-2 expands the scroll area slightly outside the chat bubble alignment
      */}
      {/* <div 
        ref={scrollContainerRef}
        className="w-full overflow-x-auto no-scrollbar py-2 -mx-2 px-2 snap-x flex gap-3 scroll-smooth"
      >
        {leads.map((lead, index) => (
          // Use index in key to handle duplicate lead_ids from backend
          <div key={`${lead.id}-${index}`} className="flex-none w-[75vw] max-w-[280px] snap-center">
            <LeadCard lead={lead} isCompact={true} />
          </div>
        ))}
         
        <div className="w-2 flex-none" />
      </div> */}
       
      {/* {leads.length > 1 && (
        <div className="text-center mt-1">
          <span className="text-[10px] text-slate-400 font-medium">
            {leads.length} leads found • Swipe or click arrows
          </span>
        </div>
      )} */}
    </div>
  );
};

export default LeadList;