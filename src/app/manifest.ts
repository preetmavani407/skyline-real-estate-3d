import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SKYLINE — 3D Real Estate & Apartment Booking",
    short_name: "SKYLINE",
    description:
      "Discover. Visualize. Select. Book. India's luxury 3D real estate marketplace.",
    start_url: "/",
    display: "standalone",
    background_color: "#070D19",
    theme_color: "#0B1324",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
