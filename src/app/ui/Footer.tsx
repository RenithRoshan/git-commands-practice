"use client";
import React from "react";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  MapPin,
  Phone,
  Heart,
  Mail,
  Globe,
  Youtube,
  PackageOpen,
  BriefcaseBusinessIcon,
} from "lucide-react";
import Link from "next/link";
import { Xlogo } from "./components/icons/Icons";
import { WorkDays } from "@/enums/WorkDays";
import { useAuth } from "@/context/AuthContext";

export default function Footer({ isShowContent }) {
  const { openHostContact } = useAuth();
  return (
    <footer
      className={`bg-primary text-gray-400 pl-2 ${isShowContent ? "pt-10" : "pt-0"} pb-6 border-t border-white/5`}
      role="contentinfo"
    >
      <div className="container mx-auto px-4">
        {isShowContent && (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-8">
            {/* Logo & Social */}
            <div className="space-y-4">
              <Link href="/" className="inline-block">
                <h2 className="text-2xl font-bold text-white">
                  QTick{" "}
                  <span className="text-sm font-normal text-gray-400">
                    Biz Profile
                  </span>
                </h2>
              </Link>
              <p className="text-xs md:text-sm text-gray-400 leading-relaxed max-w-xs">
                A premium business discovery and booking platform powered by{" "}
                <a
                  href="https://qtick.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-indigo-400 transition-colors"
                >
                  QTick
                </a>
                . We connect users with verified local services across India.
              </p>
              <p className="text-xs text-white">
                © {new Date().getFullYear()} QTick Team
              </p>
              <div className="flex space-x-4 pt-2">
                <a
                  href="https://www.facebook.com/qtickbiz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group footer-social-icon"
                  aria-label="Follow QTick on Facebook"
                >
                  <Facebook
                    size={20}
                    className="text-primary group-hover:text-primary-light transition-colors duration-200"
                  />
                </a>
                <a
                  href="https://x.com/Qtick_Official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group footer-social-icon"
                  aria-label="Follow QTick on X (Twitter)"
                >
                  <Xlogo
                    size="20"
                    iconClass={`text-primary group-hover:text-primary-light transition-colors duration-200`}
                  />
                </a>
                <a
                  href="https://www.instagram.com/qtickbiz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group footer-social-icon"
                  aria-label="Follow QTick on Instagram"
                >
                  <Instagram
                    size={20}
                    className="text-primary group-hover:text-primary-light transition-colors duration-200"
                  />
                </a>
                <a
                  href="https://www.linkedin.com/company/qtickbiz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group footer-social-icon"
                  aria-label="Connect with QTick on LinkedIn"
                >
                  <Linkedin
                    size={20}
                    className="text-primary group-hover:text-primary-light transition-colors duration-200"
                  />
                </a>
              </div>
            </div>

            {/* Community */}
            <div className="">
              <h2 className="text-lg font-semibold mb-4 uppercase tracking-wide text-white">
                Community
              </h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/about" className="footer-text">
                    About us
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://qtick.com/about.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-text"
                  >
                    Parent Company (QTick)
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="footer-text">
                    Guides & Blog
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources / Product */}
            <div className="">
              <h2 className="text-lg font-semibold mb-4 uppercase tracking-wide text-white">
                Product
              </h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/reviews" className="footer-text">
                    Business Reviews
                  </Link>
                </li>
                <li>
                  <button
                    onClick={openHostContact}
                    className="footer-text cursor-pointer"
                    aria-label="Onboard your business with QTick"
                  >
                    Onboard Business
                  </button>
                </li>
                <li>
                  <Link href="/sitemap.xml" className="footer-text">
                    Sitemap
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.qtick.com/mobile-terms-n-conditions.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-text"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.qtick.com/policy.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-text"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.qtick.com/refund-policy.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-text"
                  >
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Get in Touch */}
            <div className="">
              <h2 className="text-lg font-semibold mb-4 uppercase tracking-wide text-white">
                Get in Touch
              </h2>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3 items-start">
                  <MapPin
                    size={48}
                    className="text-white mt-1"
                    aria-hidden="true"
                  />
                  <address className="not-italic" onClick={()=>{window.open("google.com/maps/place/Anna+Nagar,+Chennai,+Tamil+Nadu/@13.0865692,80.2080336,16z/data=!4m6!3m5!1s0x3a5264078822719b:0xbda01077b89581e2!8m2!3d13.0849557!4d80.2101342!16zL20vMDcwOWx5?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D", )}}>
                    <p className="footer-text">
                      No. 264, D No. F/22, 3rd Floor,
                      2nd Main Road, F-Block, Anna Nagar,
                      Chennai - 600102, Tamil Nadu.</p>
                  </address>
                </li>
                <li className="flex gap-3">
                  <Phone
                    size={16}
                    className="footer-text mt-1"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="footer-text">+91 89256 86456</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Mail
                    size={16}
                    className="footer-text mt-1"
                    aria-hidden="true"
                  />
                  <ul className="space-y-2 text-sm">
                    <li>
                      <a
                        href="mailto:contactus@qtick.com"
                        className="footer-text"
                      >
                        contactus@qtick.com
                      </a>
                    </li>
                  </ul>
                </li>
                <li className="flex gap-3">
                  <Globe
                    size={16}
                    className="footer-text mt-1"
                    aria-hidden="true"
                  />
                  <Link
                    href="https://www.qtick.com/contact.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-text"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Bottom Bar */}
        <div
          className={`${isShowContent ? "mt-10" : "mt-0"} text-center border-t border-white/10 pt-4 text-xs footer-text`}
        >
          © {new Date().getFullYear()} QTick Technology India OPC Pvt Ltd. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
