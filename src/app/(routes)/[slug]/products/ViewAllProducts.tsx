"use client";
import { ColorScheme, ProductProps, BizInfo } from "@/types/BizInfo";
import { useEffect, useState } from "react";
import { OurProductCard } from "@/app/ui/components/sections/product/ProductCard";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { AlertCircle } from "lucide-react";
import { ProductCardSkeleton } from "@/app/ui/components/sections/product/LoadingProductCard";
import { isValidateImageUrl } from "@/lib/utils/utils";
import { BackButton } from "@/app/ui/components/sections/GallerySection/BackButton";

export function ViewAllProducts({
  bizData,
  colorScheme,
}: {
  bizData: BizInfo;
  colorScheme: ColorScheme;
}) {
  const [products, setProducts] = useState<ProductProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMyProducts = async () => {
      try {
        const res = await fetch(`/api/products/${bizData.slug}`);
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
      } catch (err: any) {
        setError(err.message || "Something went wrong");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadMyProducts();
  }, [bizData]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
        <div className="text-red-600 text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <p className="text-lg font-medium">Oops! {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 pt-2 md:pt-8">
      <div className="fixed top-0 left-0 w-full z-50">
        <BizNavBar bizData={bizData} initialSticky />
      </div>

      <div className="relative top-6 md:top-0">
        <BackButton className="text-black" />
        <div className="px-4 md:container mx-auto sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold py-4">Our Products</h1>
          {loading && <ProductCardSkeleton itemCount={8} />}

          {!loading && error && (
            <div className="text-center py-10 text-red-500 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((item: ProductProps, index: number) => (
                <OurProductCard
                  key={index}
                  product={item}
                  bizData={bizData}
                  colorScheme={colorScheme}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
