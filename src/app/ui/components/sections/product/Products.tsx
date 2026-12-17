"use client";
import { ProductProps, BizInfo } from "@/types/BizInfo";
import { ProductClient } from "./ProductClient";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { useEffect, useState } from "react";
import { isValidateImageUrl } from "@/lib/utils/utils";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";
import Head from "next/head";

export default function Products({
  id,
  bizData,
}: {
  id: string;
  bizData: BizInfo;
}) {
  const [products, setProducts] = useState<ProductProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMyProducts = async () => {
    try {
      const res = await fetch(`api/products/${bizData.slug}`);
      if (!res.ok) throw new Error("Failed to load products");
      const data: ProductProps[] = await res.json();
      setProducts(
        data
          .filter((item) => item.image && isValidateImageUrl(item.image))
          .map((item) => ({
            ...item,
            originalPrice: item.offerPrice ?? item.rate * 1.2,
          })),
      );
      // setProducts(
      //   data.filter((item) => item.image && isValidateImageUrl(item.image)),
      // );
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyProducts();
  }, []);

  const isEmpty = products.length === 0;

  if (isEmpty) return null;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  return (
    <>
      <Head>
        <title>{`Products – ${businessName} in ${city} | QTick`}</title>
        <meta
          name="description"
          content={`Products for ${businessName} –  in ${city}. See what people say about quality.`}
        />
      </Head>

      <ProfileSectionCard
        id={id}
        primaryTitle="OUR PRODUCTS"
        secondaryTitle={`Products of ${businessName} in ${city}`}
        itemScope
        itemType="https://schema.org/ItemList"
      >
        {" "}
        <ProductClient
          bizData={bizData}
          colorScheme={bizData.business.profile.colorScheme}
          products={products}
          loading={loading}
          error={error}
        />
      </ProfileSectionCard>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": typeof window !== "undefined" ? window.location.href : "",
            name: businessName,
          }),
        }}
      />
    </>
  );
}
