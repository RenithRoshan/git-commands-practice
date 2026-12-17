/**
 * QTick Biz Profile — About Page
 * 
 * Explains what the product is, how it works, and its relationship with QTick.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from "@/lib/config/metadata";
import { SEOBreadcrumbs } from "@/app/ui/components/seo/SEOLinks";

export const metadata: Metadata = {
  title: "About Us | QTick Biz Profile",
  description: "Learn about QTick Biz Profile, our mission to connect users with verified local businesses, and our relationship with the QTick platform.",
};

export default function AboutPage() {
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
  ];

  return (
    <div className="bg-white min-h-screen pt-12 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        
        {/* Breadcrumb */}
        <SEOBreadcrumbs crumbs={crumbs} />

        {/* Hero Section */}
        <header className="text-center mt-8 mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 mb-2">Our Mission</p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
            Connecting People with <br className="hidden md:block"/> Verified Local Businesses
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            QTick Biz Profile is more than just a directory. It's a bridge between high-quality local services and the people who need them.
          </p>
        </header>

        {/* What is QTick Biz Profile Section */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 text-left">What is QTick Biz Profile?</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  QTick Biz Profile is a specialized platform for local business discovery and booking. We provide a curated space where users can find verified businesses in categories like <Link href="/beauty-parlour" className="text-indigo-600 hover:underline">Beauty Parlours</Link>, <Link href="/spa" className="text-indigo-600 hover:underline">Spas</Link>, <Link href="/gym" className="text-indigo-600 hover:underline">Gyms</Link>, <Link href="/gaming-zone" className="text-indigo-600 hover:underline">Gaming Zones</Link>, and more.
                </p>
                <p>
                  Our goal is to make local search simple, transparent, and actionable. You don't just find a phone number; you see real reviews, compare services, and book appointments directly.
                </p>
              </div>
            </div>
            <div className="bg-indigo-50 rounded-3xl p-8 border border-indigo-100 shadow-sm">
               <h3 className="text-lg font-bold text-indigo-900 mb-4">Why we exist</h3>
               <ul className="space-y-3 text-indigo-800">
                  <li className="flex gap-3">
                    <span className="text-indigo-500 font-bold">✓</span>
                    <span>Eliminate the guesswork in finding quality local services.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-indigo-500 font-bold">✓</span>
                    <span>Provide a seamless booking experience that saves time.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-indigo-500 font-bold">✓</span>
                    <span>Help small businesses grow by providing a professional online presence.</span>
                  </li>
               </ul>
            </div>
          </div>
        </section>

        {/* For Users & For Businesses Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="p-8 border border-gray-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow bg-white">
            <h3 className="text-xl font-bold text-gray-900 mb-4">For Users</h3>
            <p className="text-gray-600 mb-6">
              QTick Biz Profile is your everyday assistant. Find verified services near you, read honest reviews from real community members, and enjoy the convenience of instant booking.
            </p>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>• Verified Business Listings</li>
              <li>• Real Photos and Menus</li>
              <li>• Instant Appointment Booking</li>
              <li>• Trusted Community Reviews</li>
            </ul>
          </div>
          <div className="p-8 border border-gray-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow bg-white">
            <h3 className="text-xl font-bold text-gray-900 mb-4">For Businesses</h3>
            <p className="text-gray-600 mb-6">
              Turn searchers into customers. QTick Biz Profile gives your business a professional, high-converting digital storefront that ranks high on search engines.
            </p>
            <Link href="https://qtick.com" className="text-indigo-600 font-medium hover:underline inline-flex items-center gap-2">
              Onboard your business →
            </Link>
          </div>
        </div>

        {/* Trust & Parent Company Section */}
        <section className="bg-gray-50 rounded-3xl p-8 md:p-12 mb-16 border border-gray-200">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Powered by QTick</h2>
            <p className="text-gray-600 leading-relaxed mb-8 text-left md:text-center">
              QTick Biz Profile is part of the <a href="https://qtick.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-900 hover:text-indigo-600 underline decoration-indigo-300">QTick</a> family. QTick is a comprehensive business management and growth platform that empowers thousands of merchants across India and Singapore to automate their operations and reach more customers.
            </p>
            <div className="flex flex-wrap justify-center gap-6 saturate-0 opacity-60">
               {/* placeholder for parent company brand marks if any */}
               <span className="font-bold text-2xl">QTick</span>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <footer className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to explore?</h2>
          <p className="text-gray-600 mb-8">Start discovering top-rated businesses in your city today.</p>
          <Link 
            href="/" 
            className="inline-flex items-center justify-center px-8 py-4 text-base font-bold rounded-full text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 hover:-translate-y-0.5"
          >
            Find a Local Business
          </Link>
        </footer>

      </div>
    </div>
  );
}
