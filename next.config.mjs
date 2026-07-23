/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Knex e pg são pacotes de servidor; não devem ser empacotados no bundle.
  serverExternalPackages: ["knex", "pg"],
};

export default nextConfig;
