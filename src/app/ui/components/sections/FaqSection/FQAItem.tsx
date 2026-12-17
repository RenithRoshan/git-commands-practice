import { ColorScheme } from '@/types/BizInfo';
import FAQCard from './FAQCard';

interface FQAItemProps {
  open: boolean;
  toggle: () => void;
  question: string;
  answer: string;
  colorScheme: ColorScheme;
  index: number;
          
}

const FQAItem = ({
  open,
  toggle,
  question,
  answer,
  colorScheme,
  index ,          
}: FQAItemProps) => {
  return (
      <article
        className="border border-gray-200 rounded-lg overflow-hidden"
        role="region"
        aria-labelledby={`faq-question-${index}`}
        itemScope
        itemType="https://schema.org/Question"
      >
        <FAQCard
          question={question}
          answer={answer}
          colorScheme={colorScheme}
          open={open}
          toggle={toggle}
       
        />
      </article>
  );
};

export default FQAItem;