/** @type {import('next').NextConfig} */
const nextConfig = {
  // standalone нужен только в Docker: с ним `next start` локально не работает
  ...(process.env.NEXT_OUTPUT_STANDALONE === '1' ? { output: 'standalone' } : {}),
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
