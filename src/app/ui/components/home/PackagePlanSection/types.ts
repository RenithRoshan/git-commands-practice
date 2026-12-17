export interface Package {
  name: string;             
  price: number;           
  currency?: string;        
  features: string[];       
  highlight?: boolean;      
  ctaText?: string;        
  ctaLink?: string;         
}

export interface PackagePlansProps {
  packages: Package[];
  sectionTitle?: string;    
  sectionSubtitle?: string; 
}
