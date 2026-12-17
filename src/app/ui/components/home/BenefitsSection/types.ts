export interface BenefitItem {
  icon: string;      
  title: string;
  description: string;
}

export interface BenefitsSectionProps {
  title: string;       
  subtitle?: string;   
  benefits: BenefitItem[];
  ctaText?: string;
  ctaLink?: string;
  videoUrl?: string; 
}