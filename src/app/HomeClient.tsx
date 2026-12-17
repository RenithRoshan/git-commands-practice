"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import HeroSection from "./ui/components/home/HeroSection";
import BenefitsSection from "./ui/components/home/BenefitsSection";
import CategoryGrid from "./ui/components/home/CategoryGridPage";
import CityGrid from "./ui/components/home/CityGridpage";
import EventsNewsSection from "./ui/components/home/EventsNewsSection";
import ExploreOffers from "./ui/components/home/ExploreOffersSection/ExploreOffersGridPage";
import PackagePlans from "./ui/components/home/PackagePlanSection";
import PopularBizsInCity from "./ui/components/home/PopularsSection/PopularBizsInCity";
import TestimonialsSection from "./ui/components/home/TestimonialsSection";
import FaqAccordion from "./ui/components/home/FaqAccordion";

import MotionSection from "./ui/components/common/MotionSection";
import PerfLogger from "@/lib/components/PerfLogger";

import { HomeViewModel } from "@/types/HomeViewModel";
import { BizSearchModel } from "@/types/BizSearchModel";
import { useLocation } from "@/context/LocationContext";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { useAuth } from "@/context/AuthContext";
import { POPULAR_CITIES, POPULAR_CATEGORIES, POPULAR_COMBOS } from "@/lib/constants/seo-data";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { CityLinks, CategoryLinks } from "./ui/components/seo/SEOLinks";
import { BizCardModel } from "@/types/BizCardModel";

interface HomeClientProps {
  initialData: HomeViewModel;
}

export default function HomeClient({ initialData }: HomeClientProps) {
  const { location: geoLocation, registerSupportedCities } = useLocation();

  const activeCity = useMemo(() => {
    if (geoLocation.city && !geoLocation.loading && !geoLocation.error) {
      return geoLocation.city.trim();
    }
    return DEFAULT_LOCATION.city;
  }, [geoLocation.city, geoLocation.loading, geoLocation.error]);

  const activeCoords = useMemo(() => {
    if (geoLocation.coords && !geoLocation.loading && !geoLocation.error) {
      return geoLocation.coords;
    }
    return {
      latitude: DEFAULT_LOCATION.latitude,
      longitude: DEFAULT_LOCATION.longitude,
    };
  }, [geoLocation.coords, geoLocation.loading, geoLocation.error]);

  const [popularBusinesses, setPopularBusinesses] = useState<BizCardModel[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [popularLoading, setPopularLoading] = useState(false);
  const [offersLoading, setOffersLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  const { setBizId } = useAuth();

  useEffect(() => {
    setBizId(0);
  }, []);

  useEffect(() => {
    storeUserAction(0, UserActionCode.H_VISIT);
  }, []);

  useEffect(() => {
    let startTime = Date.now();
    let totalTime = 0;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        totalTime += Date.now() - startTime;
      } else {
        startTime = Date.now();
      }
    };

    const handleBeforeUnload = () => {
      totalTime += Date.now() - startTime;

      const seconds = Math.floor(totalTime / 1000);

      if (seconds > 0) {
        storeUserAction(0, UserActionCode.H_VISIT_SEC, {
          value: seconds,
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      handleBeforeUnload();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (!activeCity) return;

    let cancelled = false;

    const fetchPopular = async () => {
      setPopularLoading(true);
      try {
        const res = await fetch("/api/biz/search", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "",
            city: activeCity,
            area: geoLocation.area ?? "",
            page: 0,
            limit: 10,
          }),
        });

        if (!res.ok) throw new Error("Failed to fetch popular businesses");

        const model = BizSearchModel.fromJson(await res.json());
        if (!cancelled) {
          setPopularBusinesses(model.data ? model.data : []);
        }
      } catch (e) {
        console.error("Popular businesses fetch error:", e);
        if (!cancelled) setPopularBusinesses([]);
      } finally {
        if (!cancelled) setPopularLoading(false);
      }
    };

    fetchPopular();
    return () => {
      cancelled = true;
    };
  }, [activeCity, geoLocation.area]);

  useEffect(() => {
    if (!activeCity) return;

    let cancelled = false;

    const fetchData = async () => {
      setOffersLoading(true);

      const params = new URLSearchParams({ city: activeCity });
      if (activeCoords) {
        params.set("lat", String(activeCoords.latitude));
        params.set("long", String(activeCoords.longitude));
      }

      try {
        const offersRes = await fetch(`/api/home/offers?${params.toString()}`, {
          cache: "no-store",
        });
        if (!offersRes.ok) throw new Error("Failed to fetch offers");
        const offersData = await offersRes.json();

        const categoriesRes = await fetch(
          `/api/home/categories?${params.toString()}`,
          { cache: "no-store" },
        );
        if (!categoriesRes.ok) throw new Error("Failed to fetch categories");
        const categoriesData = await categoriesRes.json();

        if (!cancelled) {
          setOffers(Array.isArray(offersData) ? offersData : []);
          setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        }
      } catch (e) {
        console.error("Fetch error:", e);
        if (!cancelled) {
          setOffers([]);
          setCategories([]);
        }
      } finally {
        if (!cancelled) setOffersLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [activeCity, activeCoords]);

  const visibility = initialData.sectionVisibility;

  // SEO: Primary Website & Organization Schema
  // Updated to be city-agnostic for broader indexing
  const websiteSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "name": "QTick Biz Profile",
        "url": "https://qtick.biz",
        "description": "Discover verified local businesses, explore services, read reviews & ratings, and book appointments online with QTick in Madurai, Chennai, Coimbatore and across Tamil Nadu and India.",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://qtick.biz/search?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "name": "QTick",
        "url": "https://qtick.biz",
        "logo": "https://qtick.com/asset/QTick-Logo.png",
        "sameAs": [
          "https://x.com/qtickapp",
          "https://facebook.com/qtick",
          "https://linkedin.com/company/qtickbiz"
        ]
      }
    ]
  };

  // SEO: FAQ Schema to capture common search queries
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is QTick?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "QTick is a local business discovery and booking platform that helps you find verified services like salons, spas, restaurants, and clinics across India and Singapore."
        }
      },
      {
        "@type": "Question",
        "name": "How do I find local businesses near me?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can use the search bar on the QTick homepage to enter your location or service needs. We'll show you the best-rated and verified businesses in your area."
        }
      },
      {
        "@type": "Question",
        "name": "Can I book services online with QTick?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, QTick allows you to compare services, read reviews, and book appointments or join virtual queues directly through our platform."
        }
      },
      {
        "@type": "Question",
        "name": "Which cities does QTick support?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "QTick supports multiple cities across India and Singapore, including Chennai, Coimbatore, Madurai, and more."
        }
      }
    ]
  };

  return (
    <main
      className="min-h-screen"
      role="main"
      aria-label="QTick Biz Profile - Find Trusted Local Businesses & Book Services Online in Tamilnadu across India"
      itemScope
      itemType="https://schema.org/WebPage"
    >
      <PerfLogger label="Home Client Build" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <MotionSection>
        <HeroSection
          sectionTitle="Find Trusted Local Businesses Near You"
          sectionSubTitle="Search verified salons, spas, restaurants, clinics, and other local services. Compare reviews, explore offers, and book appointments online with QTick."
          location="" // SEO: Keep location blank for city-agnostic keywords
        />
        {/* SEO: Explanatory text for context */}
        <div className="container mx-auto px-4 py-0 text-center text-white/80 text-sm md:text-base relative z-10 -mt-20">
          Browse by city, area, or category to discover trusted businesses across India and Singapore.
        </div>
      </MotionSection> 

      {categories.length > 0 && (
        <MotionSection aria-labelledby="categories-section">
          <CategoryGrid bizTypes={categories} location={activeCity} />
        </MotionSection>
      )}

      {/* SEO: Descriptive content to improve keyword relevance for local searches */}
      <section className="bg-white py-12 md:py-20 border-b">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-6 text-gray-900">Discover Local Services Across Cities</h2>
          <p className="text-lg text-gray-600 leading-relaxed">
            QTick is your one-stop destination for discovering and booking the best local services.
            Whether you're looking for a top-rated salon in Chennai, a trusted clinic in Coimbatore,
            or reliable home services in Singapore, QTick helps you find verified businesses with ease.
            Compare service offerings, read authentic customer reviews, and enjoy the convenience of
            instant online booking and virtual queueing across multiple categories and locations.
          </p>
        </div>
      </section>

      {visibility.popularListCitySection && popularBusinesses.length > 0 && (
        <MotionSection aria-labelledby="popular-businesses-section">
          <PopularBizsInCity
            popularList={popularBusinesses}
            location={activeCity}
            isLoading={popularLoading}
          />
        </MotionSection>
      )}

      {visibility.exploreOffersSection && offers.length > 0 && (
        <MotionSection aria-labelledby="offers-section">
          <ExploreOffers
            offers={offers}
            location={activeCity}
            isLoading={offersLoading}
          />
        </MotionSection>
      )}

      {visibility.cityGridSection && (
        <MotionSection aria-labelledby="cities-section">
          <CityGrid />
        </MotionSection>
      )}

      {/* SEO: City hub links — hidden from UI but kept in DOM for crawler discovery */}
      <section className="hidden" aria-label="Explore businesses by city">
        <div className="container mx-auto px-4 max-w-7xl">
          <CityLinks max={12} />
        </div>
      </section>

      <MotionSection aria-labelledby="biz-owner-benefits">
        <BenefitsSection {...initialData.bizOwnerBenefits} />
      </MotionSection>

      <MotionSection aria-labelledby="consumer-benefits">
        <BenefitsSection {...initialData.consumerBenefits} />
      </MotionSection>

      {/* SEO: Popular categories and city+category combos — hidden from UI */}
      <section className="hidden" aria-label="Popular service categories">
        <div className="container mx-auto px-4 max-w-7xl space-y-8">
          <CategoryLinks max={10} />
          
          <div className="border-t border-gray-200 pt-8 mt-8">
            <h3 className="text-base font-semibold text-gray-700 mb-3">Popular Near You</h3>
            <div className="flex flex-wrap gap-2">
              {POPULAR_COMBOS.map((combo) => (
                <Link
                  key={combo.href}
                  href={combo.href}
                  className="inline-block text-sm text-gray-700 border border-gray-200 bg-white hover:bg-gray-50 hover:border-primary/50 rounded-full px-4 py-1.5 transition-colors shadow-sm"
                  title={combo.label}
                >
                  {combo.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
      {/* ── What is QTick Biz Profile? — Product Explanation ── */}
      <section className="bg-gray-50 py-16 border-t" aria-labelledby="about-qtick-biz-profile">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 id="about-qtick-biz-profile" className="text-3xl font-bold text-gray-900 mb-6">
            What is QTick Biz Profile?
          </h2>
          <div className="space-y-4 text-lg text-gray-600 leading-relaxed">
            <p>
              <span className="font-semibold text-gray-900">QTick Biz Profile</span> is a local business discovery and booking platform designed to connect you with the best services in your city. Whether you're looking for a top-rated <Link href="/beauty-parlour" className="text-indigo-600 hover:underline">beauty parlour</Link>, a high-energy <Link href="/gaming-zone" className="text-indigo-600 hover:underline">gaming zone</Link>, or a peaceful <Link href="/spa" className="text-indigo-600 hover:underline">spa</Link>, we make it easy to find, compare, and book verified businesses.
            </p>
            <p>
              Powered by <a href="https://qtick.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-medium">QTick</a>—the comprehensive business management and growth platform—QTick Biz Profile ensures that every listing you see is verified, reliable, and ready to serve you.
            </p>
          </div>
          <div className="mt-10">
            <Link 
              href="/about" 
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Learn more about us
            </Link>
          </div>
        </div>
      </section>

      {/* ── From Our Blog — latest 3 posts ── */}
      <section className="bg-white py-14 border-t" aria-label="Latest blog posts">
        {/* 
          Blogs Section Implementation:
          - Heading is now centered for a more symmetrical homepage layout.
          - Posts are reordered locally to prioritize 'salon' content, 
            driving high-intent organic traffic to prime service categories.
        */}
        <div className="container mx-auto text-center">
          <div className="secHeading-wrap">
            <h2 className="sectionHeading">Blogs</h2>
            <p>From Our Blog</p>
          </div>
          <Link href="/blog" className="text-sm text-indigo-600 hover:underline font-medium">
               View all guides →
             </Link>
 
           {/* Card grid — shows latest 3 posts */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...BLOG_POSTS].reverse().slice(0, 3).map((post) => {
              // Badge colour per type
              const badgeClass = {
                "best-list":   "bg-amber-100 text-amber-700",
                "price-guide": "bg-green-100 text-green-700",
                "how-to":      "bg-indigo-100 text-indigo-700",
                comparison:    "bg-rose-100 text-rose-700",
              }[post.content.type] ?? "bg-gray-100 text-gray-600";

              const badgeLabel = {
                "best-list":   "Best List",
                "price-guide": "Price Guide",
                "how-to":      "How-To Guide",
                comparison:    "Comparison",
              }[post.content.type] ?? post.content.type;

              return (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all overflow-hidden flex flex-col"
                >
                  {/* Cover image */}
                  {post.coverImage && (
                    <div className="h-40 overflow-hidden flex-shrink-0">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  )}

                  {/* Card body */}
                  <div className="p-5 flex flex-col flex-1">
                    <span className={`inline-block self-start text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${badgeClass}`}>
                      {badgeLabel}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 group-hover:text-indigo-700 transition-colors leading-snug mb-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 flex-1">{post.description}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
                      <span>
                        {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="text-indigo-500 font-semibold group-hover:underline">Read →</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FAQ Accordion — numbered, expand on click ── */}
      <FaqAccordion />

      {visibility.packagePlansSection && (
        <MotionSection aria-labelledby="pricing-section">
          <PackagePlans packages={initialData.packages} />
        </MotionSection>
      )}

      {visibility.testimonialsSection && (
        <MotionSection aria-labelledby="testimonials-section">
          <TestimonialsSection />
        </MotionSection>
      )}

      {visibility.eventsNewsSection && (
        <MotionSection aria-labelledby="news-events-section">
          <EventsNewsSection items={initialData.eventsNews} />
        </MotionSection>
      )}

      <PerfLogger label="Home Client Build" isEndEvent />
    </main>
  );
}
