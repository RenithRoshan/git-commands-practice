export interface EventNewsItem {
  title: string;
  date?: string;       
  description: string;
  image?: string;         
  link?: string;          
}

export interface EventsNewsProps {
  items: EventNewsItem[];
  sectionTitle?: string;
  sectionSubtitle?: string;
}