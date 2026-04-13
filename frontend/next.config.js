/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // avoid double-invoke on wallet connect
  swcMinify: true,
};

module.exports = nextConfig;
