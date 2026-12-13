// Page content for the six service landing pages. Copy comes from the existing service data
// (lib/servicesData.ts) and the pricing brief (lib/service-pricing.ts). Claims that neither
// source supports (statistics, timelines, guarantees) are deliberately left out.

import type { Metadata } from "next";
import { SERVICES_DATA } from "@/lib/servicesData";
import { SERVICE_PRICING } from "@/lib/service-pricing";

export const SITE_URL = "https://www.aitekmedia.com";

export type SectionKey = "challenges" | "approach" | "pricing" | "difference" | "fit" | "faq";

interface PageConfig {
  seoTitle: string;
  seoDescription: string;
  approachHeading: string;
  sections: SectionKey[];
  challengeStyle: "grid" | "split";
  approachStyle: "timeline" | "cards" | "rows";
  related: string[];
  // Existing FAQs to show, identified by the start of the question.
  faqs: string[];
  // Scope notes and exclusions stated in the pricing brief for this service.
  exclusions: string[];
}

export const SERVICE_PAGES: Record<string, PageConfig> = {
  "seo-ai-search": {
    seoTitle: "SEO & AI Search Optimization | Aitekmedia",
    seoDescription:
      "Technical SEO, semantic search and AI Search visibility for sustainable organic demand. Three monthly SEO packages starting at ₹14,999 per month.",
    approachHeading: "Sustainable Visibility Across Search Engines and AI Assistants",
    sections: ["challenges", "approach", "pricing", "difference", "fit", "faq"],
    challengeStyle: "grid",
    approachStyle: "timeline",
    related: ["web-development", "performance-marketing"],
    faqs: ["What is AI Search Optimization", "Do you handle both"],
    exclusions: [],
  },
  "performance-marketing": {
    seoTitle: "PPC & Performance Marketing | Aitekmedia",
    seoDescription:
      "Google Ads and Meta Ads management with conversion tracking and reporting. Packages from ₹12,999 per month management fee; media spend is separate.",
    approachHeading: "How our PPC and performance work runs",
    sections: ["challenges", "pricing", "difference", "approach", "fit", "faq"],
    challengeStyle: "split",
    approachStyle: "rows",
    related: ["web-development", "ai-video-creative"],
    faqs: ["Which advertising platforms", "How do you track"],
    exclusions: ["Media spend is separate and paid directly by the client to advertising platforms."],
  },
  "social-media": {
    seoTitle: "Social Media Marketing Packages | Aitekmedia",
    seoDescription:
      "Social strategy, content and reels that build brand presence and enquiry opportunities. Three monthly packages starting at ₹14,999 per month.",
    approachHeading: "Content Systems That Build Brand Equity and Audience Trust",
    sections: ["approach", "challenges", "pricing", "difference", "fit", "faq"],
    challengeStyle: "grid",
    approachStyle: "cards",
    related: ["ai-video-creative", "performance-marketing"],
    faqs: ["What platforms", "How do you measure social"],
    exclusions: [
      "Paid media spend, influencer fees, professional shoots, travel and third-party licensing are excluded unless quoted.",
    ],
  },
  "ai-video-creative": {
    seoTitle: "AI Video & Creative Production | Aitekmedia",
    seoDescription:
      "AI-assisted video production with human creative direction: short videos, brand story ads and brand films, starting at ₹3,999 per video.",
    approachHeading: "High-Impact Video Creative Built for Modern Attention Spans",
    sections: ["pricing", "difference", "challenges", "approach", "fit", "faq"],
    challengeStyle: "split",
    approachStyle: "cards",
    related: ["social-media", "performance-marketing"],
    faqs: ["How does AI Video", "What types of video"],
    exclusions: [
      "Client-supplied product assets, likeness permissions, voice rights, music licensing and platform usage rights must be confirmed.",
    ],
  },
  "web-development": {
    seoTitle: "Website Design & Development | Aitekmedia",
    seoDescription:
      "Landing pages, business websites and online stores built to turn visitors into enquiries. Three project packages starting at ₹18,999 per project.",
    approachHeading: "Websites That Instantly Signal Trust & Status",
    sections: ["challenges", "approach", "pricing", "difference", "fit", "faq"],
    challengeStyle: "split",
    approachStyle: "timeline",
    related: ["seo-ai-search", "ai-marketing-automation"],
    faqs: ["How much does a typical", "Can you redesign", "Will I be able", "Do you work with startups"],
    exclusions: [
      "Hosting, domain, premium themes/plugins, payment gateway fees and third-party subscriptions are excluded unless stated.",
      "New features and scope changes are chargeable.",
    ],
  },
  "ai-marketing-automation": {
    seoTitle: "AI Marketing Automation Services | Aitekmedia",
    seoDescription:
      "Lead capture, CRM and workflow automation that reduces repetitive work and speeds up follow-up. Setup packages from ₹12,999 one-time setup.",
    approachHeading: "Connected Marketing and Sales Systems Operating at Machine Speed",
    sections: ["approach", "challenges", "pricing", "difference", "fit", "faq"],
    challengeStyle: "grid",
    approachStyle: "rows",
    related: ["performance-marketing", "web-development"],
    faqs: ["What tools", "How does AI lead"],
    exclusions: [
      "Third-party software, hosting, API, AI model, WhatsApp and messaging charges are billed separately unless explicitly included.",
      "Automation outcomes depend on third-party platform access, API limits, data quality and client approvals.",
    ],
  },
};

export function getServicePage(slug: string) {
  const config = SERVICE_PAGES[slug];
  const data = SERVICES_DATA[slug];
  const pricing = SERVICE_PRICING[slug];
  const faqs: { question: string; answer: string }[] = (data.faqs ?? []).filter(
    (faq: { question: string }) => config.faqs.some((start) => faq.question.startsWith(start))
  );
  return { slug, config, data, pricing, faqs, url: `${SITE_URL}/services/${slug}` };
}

export function serviceMetadata(slug: string): Metadata {
  const { config, pricing, url } = getServicePage(slug);
  const title = config.seoTitle;
  const description = config.seoDescription;
  const image = { url: "/assets/logo.png", alt: `${pricing.name} by Aitekmedia` };

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Aitekmedia", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
