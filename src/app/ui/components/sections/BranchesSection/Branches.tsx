// import { BranchCard } from '@/app/ui/components/BranchCard/BranchCard'
// import { CarouselSlide } from '@/app/ui/components/CarouselSlide'
// import { SectionHeader } from '@/app/ui/components/sectionHeader/SectionHeader'
// import { BranchProps } from '@/types/BizInfo'
// import React from 'react'

// export const Branches = ({bizData}) => {
//   return (
// <section
//           className="sectionCard gd-carousel-wrapper"
//           aria-label="Branch Carousel"
//         >
//           <SectionHeader
//             id={"our-branch"}
//             primaryTitle={`Branches of ${bizData.ogTitle}`}
//             secondaryTitle={"OUR BRANCHES"}
//             colorScheme={bizData.business.profile.colorScheme}
//             highlightWord={"Branches"}
//           />
//           <CarouselSlide
//              className="pt-12"
//             itemClassName="mr-0"
//             showDots={true}
//             showArrows={true}
//             autoPlay={false}
//             renderItem={bizData?.branches.map(
//               (branch: BranchProps, index: number) => (
//                 <BranchCard
//                   key={index}
//                   branch={branch}
//                   logo={branch.logo}
//                   name={`${branch.branchName ? `${branch.branchName} - ` : ""}${
//                     branch.name
//                   }`}
//                   landmark={branch.landmark}
//                   colorScheme={bizData?.business.profile.colorScheme}
//                 />
//               )
//             )}
//             responsive={{
//               superLargeDesktop: {
//                 breakpoint: { max: 4000, min: 3000 },
//                 items: 4,
//                 slidesToSlide: 3,
//               },
//               desktop: {
//                 breakpoint: { max: 3000, min: 1024 },
//                 items: 3,
//                 slidesToSlide: 2,
//               },
//               tablet: {
//                 breakpoint: { max: 1024, min: 464 },
//                 items: 2,
//                 slidesToSlide: 1,
//               },
//               mobile: {
//                 breakpoint: { max: 464, min: 0 },
//                 items: 1,
//               },
//             }}
            
//           />
//         </section>  )
// }
