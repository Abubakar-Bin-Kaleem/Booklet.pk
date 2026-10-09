/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Required for slim Docker images (standalone server output).
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "ui-avatars.com" },
    ],
  },
  eslint: {
    // Don't fail production builds on lint errors (CI handles linting separately).
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
