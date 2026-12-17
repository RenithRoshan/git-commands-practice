import dotenv from "dotenv";

/** @type {import('next').NextConfig} */

dotenv.config({ path: `.env.${process.env.NODE_ENV}` });

const nextConfig = {
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "sgp1.digitaloceanspaces.com",
        pathname: "/storage.qa.qtick.com/**",
      },

      {
        protocol: "https",
        hostname: "**",
      },

      // {
      //   protocol: 'https',
      //   hostname: 'qtick.biz',
      //   pathname: '/**', // Or more specific like '/images/**'
      // },
      // If you enable CDN later: add the CDN hostname
      // {
      //   protocol: 'https',
      //   hostname: 'storage.qa.qtick.com.sgp1.cdn.digitaloceanspaces.com',
      //   pathname: '/**',
      // },
    ],
    formats: ["image/avif", "image/webp"],
  },
  compiler: {
    removeConsole: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
