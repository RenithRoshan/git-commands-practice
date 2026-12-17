import { ReactNode } from "react";

interface IconFeatureProps {
  icon: ReactNode;
  title: string;
  description: string;
}

// UI: Modern card component with trendy hover effects and group-hover styling.
export function IconFeature({ icon, title, description }: IconFeatureProps) {
  return (
    <div className="group flex flex-col items-center text-center p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
      {/* UI: Icon container transitions to primary color and white text on card hover */}
      <div className="mb-6 p-4 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
        <div className="w-8 h-8 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <h3 className="text-xl text-gray-900 font-bold mb-3 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </div>
  );
}