// Generated from "AITEK_MEDIA_Service_Page_Pricing_Brief.md". Prices, names, billing units,
// inclusions, recommended labels and CTAs are copied from the brief: change them only with approval.

export interface PricingPackage {
  id: string;
  name: string;
  price: string;
  unit: string;
  recommended: boolean;
  outcome: string;
  inclusions: string[];
  cta: string;
}

export interface ServicePricing {
  name: string;
  intro: string;
  packages: PricingPackage[];
  differentiator: { title: string; text: string };
  optionalPlans?: { title: string; plans: { name: string; price: string; detail?: string }[] };
}

export const SERVICE_PRICING: Record<string, ServicePricing> = {
  "seo-ai-search": {
    "name": "SEO & AI Search Optimization",
    "intro": "Pricing designed around local visibility, sustainable organic acquisition and market-level search authority.",
    "packages": [
      {
        "id": "local-visibility-accelerator",
        "name": "Local Visibility Accelerator",
        "price": "₹14,999",
        "unit": "per month",
        "recommended": false,
        "outcome": "Get found by nearby customers who are ready to enquire.",
        "inclusions": [
          "Local competitor and search opportunity analysis",
          "Google Business Profile optimization",
          "Local keyword and service-page strategy",
          "Optimization of up to 5 priority website pages",
          "2 locally relevant content assets per month",
          "Review and reputation improvement roadmap",
          "Local visibility, calls and enquiry tracking",
          "Prioritized 30-day action plan"
        ],
        "cta": "Improve My Local Visibility"
      },
      {
        "id": "organic-growth-engine",
        "name": "Organic Growth Engine",
        "price": "₹29,999",
        "unit": "per month",
        "recommended": true,
        "outcome": "Build consistent organic traffic that supports qualified leads and business growth.",
        "inclusions": [
          "Technical SEO and content opportunity audit",
          "Competitor keyword-gap and search-intent analysis",
          "Revenue- and intent-led keyword mapping",
          "8 strategic content assets per month",
          "Optimization of up to 10 existing pages",
          "Topic clusters and topical authority development",
          "Internal linking and content architecture",
          "AEO/GEO improvements for AI-led discovery",
          "Defined-scope link earning and digital PR",
          "GA4 lead tracking, lead-quality review and strategy call"
        ],
        "cta": "Build My Organic Growth"
      },
      {
        "id": "market-authority-program",
        "name": "Market Authority Program",
        "price": "₹59,999+",
        "unit": "per month",
        "recommended": false,
        "outcome": "For brands competing in complex, high-value or multiple search markets.",
        "inclusions": [
          "Enterprise-level technical SEO strategy",
          "Semantic SEO and entity optimization",
          "Programmatic SEO opportunity research",
          "12–16 content assets per month",
          "Content refresh and consolidation program",
          "Advanced topical authority development",
          "AI search visibility and citation monitoring",
          "Digital PR and authority-building roadmap",
          "Product-led SEO collaboration",
          "Organic funnel and revenue attribution",
          "Leadership-level performance review"
        ],
        "cta": "Discuss a Market Authority Plan"
      }
    ],
    "differentiator": {
      "title": "Monthly Search Opportunity Report",
      "text": "A prioritized view of search opportunities, content gaps and technical improvements most likely to support business growth."
    }
  },
  "performance-marketing": {
    "name": "PPC & Performance Marketing",
    "intro": "Campaign management packages focused on better targeting, stronger conversion paths and clearer performance visibility.",
    "packages": [
      {
        "id": "smart-campaign-launch",
        "name": "Smart Campaign Launch",
        "price": "₹12,999",
        "unit": "per month management fee",
        "recommended": false,
        "outcome": "Launch focused campaigns with the tracking and optimization basics in place.",
        "inclusions": [
          "Google Ads or Meta Ads management",
          "Up to 2 campaign structures",
          "3 ad creative concepts",
          "Conversion tracking setup or review",
          "Search-term or audience-quality review",
          "Monthly spend and lead report",
          "Weekly optimization review"
        ],
        "cta": "Launch My Campaigns"
      },
      {
        "id": "lead-generation-accelerator",
        "name": "Lead Generation Accelerator",
        "price": "₹24,999",
        "unit": "per month management fee",
        "recommended": true,
        "outcome": "Improve lead volume and quality through connected campaigns and ongoing optimization.",
        "inclusions": [
          "Google Ads and Meta Ads management",
          "Up to 5 active campaign structures",
          "6 creative variations per month",
          "Landing-page and conversion-path audit",
          "Lead tracking and source attribution",
          "Lead-quality feedback loop",
          "Retargeting campaign management",
          "Weekly optimization and CPL analysis",
          "Monthly strategy review"
        ],
        "cta": "Generate Better Leads"
      },
      {
        "id": "revenue-performance-partner",
        "name": "Revenue Performance Partner",
        "price": "₹44,999+",
        "unit": "per month management fee",
        "recommended": false,
        "outcome": "Connect campaign performance to pipeline, acquisition cost and revenue outcomes.",
        "inclusions": [
          "Multi-platform campaign management",
          "Advanced funnel and audience strategy",
          "10 creative variations per month",
          "Conversion-rate optimization recommendations",
          "Remarketing and retargeting strategy",
          "CRM/offline conversion integration, subject to access",
          "Lead-to-sale feedback loop",
          "CAC and ROAS analysis",
          "Creative fatigue monitoring",
          "Weekly reviews and experimentation roadmap"
        ],
        "cta": "Scale My Ad Performance"
      }
    ],
    "differentiator": {
      "title": "Monthly Wasted Ad Spend Review",
      "text": "Identify avoidable spend, low-quality traffic and campaign opportunities that deserve more budget."
    }
  },
  "social-media": {
    "name": "Social Media Marketing",
    "intro": "Packages built around brand consistency, audience development and business enquiry generation.",
    "packages": [
      {
        "id": "brand-presence",
        "name": "Brand Presence",
        "price": "₹14,999",
        "unit": "per month",
        "recommended": false,
        "outcome": "Maintain a consistent, professional presence on one priority platform.",
        "inclusions": [
          "Management of 1 social platform",
          "8 posts per month",
          "4 reels per month",
          "Monthly content calendar",
          "Brand voice and messaging alignment",
          "Customer FAQ content ideas",
          "Captions and publishing",
          "Engagement insights and competitor content review"
        ],
        "cta": "Build My Brand Presence"
      },
      {
        "id": "audience-and-enquiry-builder",
        "name": "Audience & Enquiry Builder",
        "price": "₹24,999",
        "unit": "per month",
        "recommended": true,
        "outcome": "Turn useful, relevant content into audience engagement and more enquiry opportunities.",
        "inclusions": [
          "Management of 2 social platforms",
          "10 posts per month",
          "8 reels per month",
          "2 AI-assisted campaign creatives",
          "Customer pain-point-led content strategy",
          "2 promotional or lead-generation campaign concepts",
          "Content gap analysis and repurposing",
          "Limited community engagement",
          "Performance and enquiry report",
          "Next-month content strategy"
        ],
        "cta": "Grow My Audience & Enquiries"
      },
      {
        "id": "brand-authority-and-demand",
        "name": "Brand Authority & Demand",
        "price": "₹39,999+",
        "unit": "per month",
        "recommended": false,
        "outcome": "Build category credibility and keep your brand visible throughout the customer journey.",
        "inclusions": [
          "Management of up to 3 social platforms",
          "12 posts per month",
          "12 reels per month",
          "4 thought-leadership assets",
          "Founder or executive positioning content",
          "Industry education and recurring content series",
          "Case-study and customer-proof content",
          "AI-assisted content repurposing",
          "Limited community and enquiry management",
          "Brand authority and content-to-enquiry review"
        ],
        "cta": "Build My Brand Authority"
      }
    ],
    "differentiator": {
      "title": "Customer-Question-Led Content Planning",
      "text": "Content themes are built around the questions, objections and needs customers raise before choosing a provider."
    }
  },
  "ai-video-creative": {
    "name": "AI Video & Creative Production",
    "intro": "AI-powered video production for brands that need scroll-stopping ads, product storytelling and campaign-ready creative.",
    "packages": [
      {
        "id": "scroll-stopper",
        "name": "Scroll Stopper",
        "price": "₹3,999",
        "unit": "per video",
        "recommended": false,
        "outcome": "Create a short-form video that introduces your offer and earns attention quickly.",
        "inclusions": [
          "AI-assisted video up to 15 seconds",
          "Business-specific concept and hook",
          "Short script and AI-generated scenes",
          "Editing, music and sound design",
          "Vertical 9:16 export",
          "1 revision"
        ],
        "cta": "Create My Short Video"
      },
      {
        "id": "brand-story-ad",
        "name": "Brand Story Ad",
        "price": "₹8,999",
        "unit": "per video",
        "recommended": true,
        "outcome": "Tell a stronger product or service story with a polished, ad-ready creative.",
        "inclusions": [
          "AI commercial up to 30 seconds",
          "Creative direction and storyboard",
          "Product or service-led storytelling",
          "AI-generated cinematic scenes",
          "Voiceover and sound design",
          "2 hook variations",
          "9:16 and 1:1 exports",
          "2 revisions"
        ],
        "cta": "Create My Brand Ad"
      },
      {
        "id": "signature-brand-film",
        "name": "Signature Brand Film",
        "price": "₹19,999+",
        "unit": "per project",
        "recommended": false,
        "outcome": "Create a distinctive brand film for launches, campaigns and high-impact storytelling.",
        "inclusions": [
          "Brand film up to 60 seconds",
          "Brand storytelling and storyboard",
          "Advanced AI-generated scenes",
          "Consistent character/visual treatment where feasible",
          "Product and lifestyle scenes",
          "Voiceover and sound design",
          "3 short cutdowns",
          "Multi-format exports",
          "2 revisions"
        ],
        "cta": "Plan My Brand Film"
      }
    ],
    "differentiator": {
      "title": "Creative Testing Kit",
      "text": "Develop alternate hooks and cutdowns so the brand can test different messages and creative angles, not just publish one video."
    },
    "optionalPlans": {
      "title": "Optional monthly subscription",
      "plans": [
        {
          "name": "AI Creative Growth Subscription",
          "price": "₹29,999/month",
          "detail": "Including 4 videos up to 30 seconds, 4 hooks, monthly creative direction, 2 ad-ready variations and a monthly performance review."
        }
      ]
    }
  },
  "web-development": {
    "name": "Website Design & Development",
    "intro": "Project-based website packages for lead generation, business credibility and ecommerce growth.",
    "packages": [
      {
        "id": "lead-ready-landing-page",
        "name": "Lead-Ready Landing Page",
        "price": "₹18,999",
        "unit": "per project",
        "recommended": false,
        "outcome": "Give one campaign or service a focused page designed to turn visitors into enquiries.",
        "inclusions": [
          "One conversion-focused landing page",
          "Customer journey and CTA planning",
          "Mobile-first design",
          "Lead form and WhatsApp integration",
          "Basic technical SEO setup",
          "GA4 and key event setup",
          "Speed and usability checks",
          "2 revision rounds"
        ],
        "cta": "Build My Landing Page"
      },
      {
        "id": "business-growth-website",
        "name": "Business Growth Website",
        "price": "₹39,999",
        "unit": "per project",
        "recommended": true,
        "outcome": "Build a professional website that explains your value and guides visitors towards action.",
        "inclusions": [
          "Website of up to 8 pages",
          "Conversion-focused UI/UX",
          "Competitor website experience review",
          "Mobile-first responsive design",
          "CMS setup",
          "SEO-friendly site architecture",
          "Clear CTA and enquiry journeys",
          "Forms and WhatsApp integration",
          "GA4 and Google Search Console setup",
          "Core Web Vitals and basic schema checks",
          "2 revision rounds",
          "30-day post-launch window for agreed minor improvements"
        ],
        "cta": "Build My Business Website"
      },
      {
        "id": "digital-commerce-experience",
        "name": "Digital Commerce Experience",
        "price": "₹79,999+",
        "unit": "per project",
        "recommended": false,
        "outcome": "Create a smoother shopping experience with a search-friendly store and conversion-focused journeys.",
        "inclusions": [
          "Custom ecommerce or advanced website architecture",
          "Shopify or WooCommerce implementation",
          "Product and category structure",
          "Conversion-focused product pages",
          "Checkout and payment integration",
          "Analytics and ecommerce tracking",
          "Search-friendly architecture",
          "Mobile shopping optimization",
          "Abandoned-cart setup where supported",
          "Quality assurance and handover"
        ],
        "cta": "Build My Online Store"
      }
    ],
    "differentiator": {
      "title": "30-Day Post-Launch Optimization Window",
      "text": "Agreed minor improvements after launch help the website settle in and address early usability issues."
    }
  },
  "ai-marketing-automation": {
    "name": "AI Marketing Automation",
    "intro": "Setup-based automation packages designed to reduce repetitive work, improve response speed and connect business tools.",
    "packages": [
      {
        "id": "never-miss-a-lead",
        "name": "Never Miss a Lead",
        "price": "₹12,999",
        "unit": "one-time setup",
        "recommended": false,
        "outcome": "Capture incoming enquiries and notify the right person without relying on manual checks.",
        "inclusions": [
          "1 lead-capture workflow",
          "Website form integration",
          "Email or supported WhatsApp notifications",
          "Google Sheets or CRM lead storage",
          "Lead assignment and alerts",
          "Basic follow-up reminder",
          "Workflow testing and error checks",
          "Handover documentation",
          "14-day post-setup support"
        ],
        "cta": "Automate My Lead Capture"
      },
      {
        "id": "sales-workflow-accelerator",
        "name": "Sales Workflow Accelerator",
        "price": "₹29,999",
        "unit": "one-time setup",
        "recommended": true,
        "outcome": "Reduce manual sales administration and make lead follow-up more consistent.",
        "inclusions": [
          "Up to 5 automation workflows",
          "CRM integration",
          "Lead qualification and classification",
          "AI-assisted enquiry classification",
          "Follow-up sequences",
          "Sales team notifications",
          "Lead status tracking",
          "Daily or weekly summary reports",
          "Failure alerts and retry handling",
          "Documentation and 30-day support"
        ],
        "cta": "Automate My Sales Process"
      },
      {
        "id": "intelligent-business-operations",
        "name": "Intelligent Business Operations",
        "price": "₹59,999+",
        "unit": "per project",
        "recommended": false,
        "outcome": "Connect business systems and automate multi-step operations with AI where it adds practical value.",
        "inclusions": [
          "Up to 10 automation workflows",
          "Custom n8n workflow development",
          "AI agent integrations where appropriate",
          "CRM and API integrations",
          "Multi-step process automation",
          "AI-assisted document or data processing",
          "Routing and task assignment",
          "Monitoring and error handling",
          "Dashboard or operational reporting",
          "Documentation and handover",
          "30-day post-implementation support"
        ],
        "cta": "Discuss My Automation Project"
      }
    ],
    "differentiator": {
      "title": "Time-Saved Business Report",
      "text": "Compare the agreed manual baseline with observed workflow activity to show where automation is reducing repetitive effort."
    },
    "optionalPlans": {
      "title": "Optional ongoing plans",
      "plans": [
        {
          "name": "Workflow Care",
          "price": "₹3,999/month"
        },
        {
          "name": "Automation Support",
          "price": "₹7,999/month"
        },
        {
          "name": "Managed Automation",
          "price": "₹14,999+/month"
        }
      ]
    }
  }
};
