import React, { useState } from 'react';
import { ChevronRight, Scissors, BarChart2, MessageSquare } from 'lucide-react';

interface Props {
  onComplete: () => void;
}

const slides = [
  {
    id: 1,
    title: "Welcome to Salon CRM",
    description: "Your intelligent assistant for managing your beauty business effortlessly.",
    icon: <Scissors size={64} className="text-white" />,
    color: "bg-purple-500"
  },
  {
    id: 2,
    title: "Manage Leads Instantly",
    description: "Capture inquiries, check stylist availability, and create bookings using just your voice.",
    icon: <MessageSquare size={64} className="text-white" />,
    color: "bg-indigo-500"
  },
  {
    id: 3,
    title: "Daily Business Pulse",
    description: "Get real-time summaries of your revenue, top stylists, and appointment pipeline.",
    icon: <BarChart2 size={64} className="text-white" />,
    color: "bg-blue-500"
  }
];

const OnboardingSlider: React.FC<Props> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-white flex flex-col h-full w-full">
      {/* Slider Content */}
      <div className="flex-1 relative overflow-hidden">
        <div 
          className="flex h-full transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {slides.map((slide) => (
            <div key={slide.id} className="min-w-full h-full flex flex-col items-center justify-center p-8 text-center">
              <div className={`w-40 h-40 rounded-full flex items-center justify-center shadow-lg mb-8 ${slide.color} animate-fade-in-up`}>
                {slide.icon}
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">{slide.title}</h2>
              <p className="text-slate-500 text-lg leading-relaxed">{slide.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="p-8 flex items-center justify-between bg-white">
        {/* Pagination Dots */}
        <div className="flex gap-2">
          {slides.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-300'
              }`}
            />
          ))}
        </div>

        {/* Action Button */}
        <button 
          onClick={nextSlide}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full font-semibold shadow-lg active:scale-95 transition-transform"
        >
          {currentIndex === slides.length - 1 ? "Get Started" : "Next"}
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default OnboardingSlider;