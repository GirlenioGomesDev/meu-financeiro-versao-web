/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack(config) {
    config.cache = false;
    config.ignoreWarnings = [
      ...(config.ignoreWarnings ?? []),
      { module: /@supabase[\\/]supabase-js/, message: /Edge Runtime/ }
    ];
    return config;
  }
};

export default nextConfig;
