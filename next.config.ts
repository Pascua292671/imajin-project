/** @type {import('next').NextConfig} 
{\*const nextConfig = {
  images: {

    domains: ["nwrwlhdtjawdgpptdhwl.supabase.co"],
  },
};

module.exports = nextConfig; */
/** @type {import('next').NextConfig} 
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nwrwlhdtjawdgpptdhwl.supabase.co",
      },
    ],
  },
};*/

/* import type { NextConfig } from "next";
import type { Configuration } from "webpack"; */

/* const nextConfig: NextConfig = {
    webpack: (config: Configuration, { isServer }) => {
        config.resolve.alias = {
            ...(config.resolve.alias || {}),
            canvas: false,
        };

        config.resolve.fallback = {
            ...(config.resolve.fallback || {}),
            fs: false,
            path: false,
        };

        return config;
    },
    experimental: {
        optimizeCss: false, // ⛔ disables lightningcss build step (fixes the Vercel error)
    },
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "ajmhkwiqsnuilsacrxby.supabase.co",
                pathname: "/storage/v1/object/public/**",
            },
            {
                protocol: "https",
                hostname: "rlfkmbjptciiluhsbvxx.supabase.co",
                pathname: "/storage/v1/object/public/**",
            },
            {
                protocol: "https",
                hostname: "source.unsplash.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "images.unsplash.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "picsum.photos",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "lh4.googleusercontent.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "lh5.googleusercontent.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "lh6.googleusercontent.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "img.freepik.com",
                pathname: "/**",
            },

        ],
    },
};

export default nextConfig; */

import type { NextConfig } from "next";
// Import Webpack's internal Configuration type from 'webpack'
import type { Configuration } from "webpack";

const nextConfig: NextConfig = {
  turbopack: {},
  webpack: (config: Configuration) => {
    // Ensure resolve and its sub-properties exist before modifying
    config.resolve = config.resolve || {};

    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      canvas: false,
    };

    config.resolve.fallback = {
      ...(config.resolve.fallback || {}),
      fs: false,
      path: false,
    };

    return config;
  },
  experimental: {
    optimizeCss: false, // Disables lightningcss to fix Vercel build errors
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nwrwlhdtjawdgpptdhwl.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "ajmhkwiqsnuilsacrxby.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "rlfkmbjptciiluhsbvxx.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      { protocol: "https", hostname: "source.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
        pathname: "/**",
      },
      { protocol: "https", hostname: "img.freepik.com", pathname: "/**" },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
