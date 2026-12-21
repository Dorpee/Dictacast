/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Unsplash and Supabase Storage are allowed for next/image.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
};

export default nextConfig;
