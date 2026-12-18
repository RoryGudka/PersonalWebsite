/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 90 is for the project cards, whose og images are mostly text and blur at the default 75.
  images: { qualities: [75, 90] },
  // The dev server only fully works for addresses it knows. These are the tunnel and home network
  // used to try the site from other devices; without them on-demand code like the 3D lock never loads.
  allowedDevOrigins: ["*.rorygudka.com", "10.0.0.*", "192.168.*.*"],
};

export default nextConfig;
