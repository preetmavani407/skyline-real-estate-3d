import type { Project } from "@/types/database";

const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://skyline-real-estate-3d.vercel.app";

export function safeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "SKYLINE 3D Real Estate",
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/images/hero-skyline.jpg`,
    description:
      "India's luxury 3D real estate marketplace combining real-time interactive tower visualization, RERA transparency, and online apartment booking in INR.",
    areaServed: ["Ahmedabad", "Mumbai", "Gandhinagar", "Bengaluru"],
    currenciesAccepted: "INR",
    priceRange: "₹65L - ₹15Cr",
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "SKYLINE — Discover. Visualize. Select. Book.",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/explore?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function projectJsonLd(project: Project): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: project.name,
    description: project.description,
    url: `${SITE_URL}/projects/${project.slug}`,
    image: project.hero_image_url.startsWith("http")
      ? project.hero_image_url
      : `${SITE_URL}${project.hero_image_url}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: project.address,
      addressLocality: project.city,
      addressRegion: project.state,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: project.latitude,
      longitude: project.longitude,
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: project.starting_price,
      highPrice: project.max_price,
      offerCount: project.available_apartments,
      availability:
        project.available_apartments > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
    },
    identifier: {
      "@type": "PropertyValue",
      name: "RERA ID",
      value: project.rera_id,
    },
  };
}
