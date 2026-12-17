export interface Testimonial {
  date: string;
  name: string;
  businessName: string;
  designation: string;
  videoUrl: string | null;
  punchLine: string | null;          
}

export interface TestimonialsProps {
  sectionTitle?: string;
  sectionSubtitle?: string;
}