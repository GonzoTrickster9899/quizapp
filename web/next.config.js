/** @type {import('next').NextConfig} */
const nextConfig = {
  // Point API calls to the Hono worker in production.
  // In dev, Next.js rewrites /api/* to localhost:8787 (wrangler dev default).
  async rewrites() {
    let apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787";
    // Ensure the API URL has a protocol
    if (!apiBase.startsWith('http://') && !apiBase.startsWith('https://')) {
      apiBase = `https://${apiBase}`;
    }
    return [
      {
        source: "/api/:path*",
        destination: `${apiBase}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
