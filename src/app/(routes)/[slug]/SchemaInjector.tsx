"use client";

import { usePathname } from "next/navigation";

export default function SchemaInjector({
  schemaHtml,
}: {
  schemaHtml: { __html: string };
}) {
  const pathname = usePathname();

  // Exclude from the reviews page where the new @graph schema is exclusively handled
  if (pathname?.endsWith("/reviews")) {
    return null;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={schemaHtml}
    />
  );
}
