/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Solo existen dos aplicativos: el portal ciudadano y el panel administrativo
  async redirects() {
    return [
      { source: "/", destination: "/portal-ciudadano", permanent: false },
      { source: "/portal", destination: "/portal-ciudadano", permanent: false },
    ];
  },
};

export default nextConfig;
