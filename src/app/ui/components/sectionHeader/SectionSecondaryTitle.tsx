import AppColor from '@/lib/config/AppColors'
import { toTitleCase } from '@/lib/utils/helpers';
import { ColorScheme } from '@/types/BizInfo';
import React from 'react'

// const SectionSecondayTitle = ({title}:{title: string}) => {
  
//   return (
//     <div className={`flex flex-row justify-start items-start uppercase`} style={{
//       color: `${AppColor.black}`,
//     }}>
//     <p className="section-header-secondary"
//       >
//       {title}
//     </p>
// </div>
//   )
// }

// export default SectionSecondayTitle

export const SectionSecontaryTitle = ({
  text,
  showSearch = false,
  colorScheme,
}: {
  text?: string;
  showSearch?: boolean;
  colorScheme?: ColorScheme;
}) => {
  if (!text) return null;

  return (
    <p
      className="font-light text-base tracking-wide flex items-center gap-2 w-full"
      aria-label="Section secondary description"
    >
      {toTitleCase(text)}
    </p>
  );
};