'use client';

import { getCountryByCountryCode, getCountryByCurrencySymbol } from "@/lib/data/countries";
import { PackagePlansProps } from "./types";

export default function PackagePlans({
  packages,
  sectionTitle = "Choose Your Package",
  sectionSubtitle = "Select a plan that fits your business needs",
}: PackagePlansProps) {
  return (
    <section className="home-section" aria-labelledby="pricing-heading">
      <div className="container mx-auto px-4 md:px-8 text-center">
        <h2 id="pricing-heading" className="text-3xl md:text-4xl font-bold mb-2 text-gray-900">
          {sectionTitle}
        </h2>
        <p className="text-gray-600 mb-10">{sectionSubtitle}</p>

        <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {packages.map((pkg, idx) => (
            <div
              key={idx}
              className={`flex flex-col p-6 rounded-lg shadow-md border ${
                pkg.highlight
                  ? "border-primary bg-primary-lightest scale-105"
                  : "border-gray-200 bg-white"
              } transition-transform`}
            >
              <h3 className="text-xl font-semibold mb-4">{pkg.name}</h3>
              <p className="text-2xl font-bold mb-4">
                {pkg.currency || "₹"}
                {pkg.price}
                {/* {pkg.period ? <span className="text-base font-normal">/{pkg.period}</span> : ""} */}
              </p>
              <ul className="flex-1 mb-4 space-y-2 text-gray-700 text-left">
                {pkg.features.map((feature, fIdx) => (
                  <li
                    key={fIdx}
                    className="before:content-['✔'] before:text-primary before:mr-2"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
              {pkg.ctaText && pkg.ctaLink && (
                <a
                  href={pkg.ctaLink}
                  className={`px-4 py-2 mt-auto rounded-lg text-white ${
                    pkg.highlight ? "bg-primary" : "bg-blue-600"
                  } hover:opacity-90 transition`}
                  aria-label={`Choose ${pkg.name} plan for ${pkg.price}${pkg.currency || "₹"}`}
                >
                  {pkg.ctaText}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Business Listing & Service Packages",
            itemListElement: packages.map((pkg, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Offer",
                name: pkg.name,
                price: pkg.price,
                priceCurrency: getCountryByCurrencySymbol(pkg.currency ),
                description: `${pkg.name} plan features: ${pkg.features.join(", ")}`,
                url: pkg.ctaLink || window.location.href,
                availability: "https://schema.org/InStock"
              }
            }))
          })
        }}
      />
    </section>
  );
}