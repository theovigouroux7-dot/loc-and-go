/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  async rewrites() {
    return [
      { source: '/testCRM', destination: '/testcrm.html' },
      { source: '/testcrm', destination: '/testcrm.html' },
    ];
  },
};

export default nextConfig;
