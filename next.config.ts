import type { NextConfig } from "next";

// Only the backend's media location may go through the image optimizer; anything wider turns
// /_next/image into an open proxy. Defaults to Laravel's public disk (`php artisan storage:link`).
function mediaPattern(): URL | null {
  const source = process.env.MEDIA_URL || (process.env.API_URL && new URL("/storage/", process.env.API_URL).href);
  if (!source) return null;
  const media = new URL(source);
  return new URL(`${media.origin}${media.pathname.replace(/\/?$/, "/")}**`);
}

const pattern = mediaPattern();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: pattern ? [pattern] : [],
    // A local backend resolves to 127.0.0.1, which Next blocks as SSRF; allow it in `next dev` only.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;
