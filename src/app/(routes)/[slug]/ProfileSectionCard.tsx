import { SectionHeaderV2 } from "@/app/ui/components/sectionHeader/SectionHeader";

export default function ProfileSectionCard({
  id,
  customClass,
  primaryTitle,
  secondaryTitle,
  children,
  handleChange,
  searchPlaceHolder,
  ariaLabelledBy,
  ...rest
}: {
  id: string;
  customClass?: string;
  primaryTitle?: string;
  secondaryTitle?: string;
  children?: React.ReactNode;
  handleChange?: React.ChangeEventHandler<HTMLInputElement>;
  searchPlaceHolder?: string;
  ariaLabelledBy?: string;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      id={id}
      className={`section-card-white  ${customClass || ""}`}
      aria-labelledby={ariaLabelledBy || `${id}-title`}
      {...rest}
    >
      <SectionHeaderV2
        primaryTitle={primaryTitle ?? ""}
        secondaryTitle={secondaryTitle}
        handleChange={handleChange}
        searchPlaceHolder={searchPlaceHolder}
      />
      {children}
    </section>
  );
}
