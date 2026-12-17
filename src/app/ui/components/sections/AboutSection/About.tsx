import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

export default function AboutUsSection({ id, description }) {
  const { description: text, services } = formatBizDescription(description);

  return (
    <ProfileSectionCard id={id} primaryTitle="About Us">
      {" "}
      <>
        <p className="text-gray-700 leading-relaxed">{text}</p>

        {services.length > 0 && (
          <p className="text-gray-600 mt-1">| {services.join(" | ")}</p>
        )}
      </>{" "}
    </ProfileSectionCard>
  );
}

function formatBizDescription(raw?: string) {
  if (!raw) return { description: "", services: [] };

  const parts = raw.split("|");

  const description = parts[0].replace(/\s+/g, " ").trim();

  const services = [
    ...new Set(
      parts
        .slice(1)
        .map((s) => s.replace(/\s+/g, " ").trim())
        .filter(Boolean),
    ),
  ];

  return { description, services };
}
