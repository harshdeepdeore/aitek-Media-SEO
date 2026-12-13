// Server component: all page text, pricing and FAQ answers are in the HTML sent to the browser.

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Plus, X } from "lucide-react";
import Pricing from "@/components/service-landing/Pricing";
import { BookingButton, ServiceVideos } from "@/components/service-landing/Actions";
import { SERVICE_PRICING } from "@/lib/service-pricing";
import { SITE_URL, SectionKey, getServicePage } from "@/lib/service-pages";

const surface = "rounded-[28px] border border-white/10 bg-[#141414]";
const heading = "text-3xl font-medium leading-tight text-white sm:text-4xl";
const primaryButton =
  "rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#FF9152] px-8 py-4 text-center text-base font-bold text-black transition hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
const secondaryButton =
  "rounded-full border border-white/10 bg-white/5 px-8 py-4 text-center text-base font-semibold text-white/80 transition hover:border-[#FF6B2C]/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]";

function structuredData(slug: string) {
  const { pricing, config, url } = getServicePage(slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: pricing.name,
        description: config.seoDescription,
        url,
        provider: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "Aitekmedia",
          url: SITE_URL,
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${pricing.name} packages`,
          itemListElement: pricing.packages.map((plan) => ({
            "@type": "Offer",
            name: plan.name,
            description: plan.outcome,
            url: `${url}#${plan.id}`,
            // Every price is a starting rate, so it is published as a minimum.
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              minPrice: Number(plan.price.replace(/[^\d]/g, "")),
              priceCurrency: "INR",
              unitText: plan.unit,
              valueAddedTaxIncluded: false,
            },
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: pricing.name, item: url },
        ],
      },
    ],
  };
}

export default function ServiceLanding({ slug }: { slug: string }) {
  const { config, data, pricing, faqs } = getServicePage(slug);
  const challenges: string[] = data.painPoint.points;
  const steps: { title: string; desc: string }[] = data.features;

  const challengeList = (className: string) => (
    <ul className={className}>
      {challenges.map((point) => (
        <li key={point} className={`${surface} flex items-start gap-4 p-6 text-gray-300`}>
          <X aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-red-500" />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );

  const sections: Record<SectionKey, React.ReactNode> = {
    challenges: (
      <section className="relative z-10 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          {config.challengeStyle === "grid" ? (
            <>
              <h2 className={`${heading} mx-auto max-w-3xl text-center`}>{data.painPoint.title}</h2>
              {challengeList("mt-12 grid gap-5 md:grid-cols-2")}
            </>
          ) : (
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div>
                <h2 className={heading}>{data.painPoint.title}</h2>
                {challengeList("mt-8 space-y-4")}
              </div>
              <div className="relative hidden h-[480px] overflow-hidden rounded-[40px] border border-white/10 lg:block">
                <Image src={data.painPoint.image} alt="" fill sizes="(min-width: 1024px) 560px, 0px" className="object-cover" />
              </div>
            </div>
          )}
        </div>
      </section>
    ),

    approach: (
      <section className="relative z-10 bg-[#0E0E0E] px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className={`${heading} mx-auto max-w-3xl text-center`}>{config.approachHeading}</h2>
          <ol
            className={
              config.approachStyle === "cards"
                ? "mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
                : config.approachStyle === "timeline"
                  ? "mx-auto mt-12 max-w-3xl space-y-8 border-l border-[#FF6B2C]/30 pl-8"
                  : "mt-12 space-y-4"
            }
          >
            {steps.map((step, index) => (
              <li
                key={step.title}
                className={
                  config.approachStyle === "cards"
                    ? `${surface} p-7`
                    : config.approachStyle === "timeline"
                      ? "relative"
                      : `${surface} grid gap-3 p-6 md:grid-cols-[4rem_1fr_2fr] md:items-center`
                }
              >
                <p
                  aria-hidden="true"
                  className={
                    config.approachStyle === "timeline"
                      ? "absolute -left-[45px] flex h-7 w-7 items-center justify-center rounded-full bg-[#FF6B2C] text-xs font-bold text-black"
                      : "mb-3 text-xl font-bold text-[#FF9A5C] md:mb-0"
                  }
                >
                  {index + 1}
                </p>
                <h3 className="text-lg font-medium text-white">{step.title}</h3>
                <p className={`text-sm leading-relaxed text-gray-400 ${config.approachStyle === "rows" ? "" : "mt-2"}`}>
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    ),

    pricing: <Pricing slug={slug} pricing={pricing} exclusions={config.exclusions} />,

    difference: (
      <section className="relative z-10 px-6 py-16">
        <div className="mx-auto max-w-4xl rounded-[32px] border border-[#FF6B2C]/30 bg-[#141414] p-8 text-center sm:p-12">
          <h2 className={heading}>{pricing.differentiator.title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-gray-300">{pricing.differentiator.text}</p>
        </div>
      </section>
    ),

    fit: (
      <section className="relative z-10 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className={`${heading} text-center`}>Is {pricing.name} right for you?</h2>
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <div className={`${surface} p-8`}>
              <h3 className="text-xl font-medium text-white">A good fit if</h3>
              <ul className="mt-6 space-y-4">
                {data.audience.forYou.map((item: string) => (
                  <li key={item} className="flex items-start gap-4 text-gray-300">
                    <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-green-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[28px] border border-white/5 bg-[#0F0F0F] p-8">
              <h3 className="text-xl font-medium text-gray-300">Not a fit if</h3>
              <ul className="mt-6 space-y-4">
                {data.audience.notForYou.map((item: string) => (
                  <li key={item} className="flex items-start gap-4 text-gray-400">
                    <X aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-white/30" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    ),

    faq: (
      <section className="relative z-10 px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className={`${heading} text-center`}>{pricing.name} questions</h2>
          <div className="mt-10 space-y-4">
            {faqs.map((faq) => (
              <details key={faq.question} className="group rounded-[24px] border border-white/10 bg-[#0A0A0A] px-6 py-5 open:border-[#FF6B2C]/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  <h3 className="text-lg font-medium text-white">{faq.question}</h3>
                  <Plus aria-hidden="true" className="h-5 w-5 shrink-0 text-[#FF9A5C] transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-4 leading-relaxed text-gray-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    ),
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#0A0A0A] text-white selection:bg-[#FF6B2C]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(slug)).replace(/</g, "\\u003c") }}
      />

      <section className="relative px-6 pb-20 pt-32 lg:pt-44">
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-[#FF6B2C]/10 blur-[180px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="text-center lg:text-left">
            <h1>
              <span className="mb-6 block text-sm font-bold uppercase tracking-[0.2em] text-[#FF9A5C]">{pricing.name}</span>{" "}
              <span className="block text-4xl font-medium leading-[1.15] tracking-tight text-white sm:text-5xl">
                {data.hero.headline}
              </span>
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-gray-300 lg:mx-0">{data.hero.subheadline}</p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <BookingButton className={primaryButton}>{data.hero.cta}</BookingButton>
              <a href="#pricing" className={secondaryButton}>
                See packages and prices
              </a>
            </div>
          </div>
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[40px] border border-white/10 lg:block">
            <Image src={data.showcase.images[0]} alt="" fill priority sizes="(min-width: 1024px) 480px, 0px" className="object-cover" />
          </div>
        </div>
      </section>

      {config.sections.map((key) => (
        <div key={key}>{sections[key]}</div>
      ))}

      <ServiceVideos />

      <section className="relative z-10 border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className={heading}>Talk to us about {pricing.name}</h2>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <BookingButton className={primaryButton}>Book A Strategy Call</BookingButton>
            <Link href={`/contact?service=${slug}`} className={secondaryButton}>
              Send an enquiry
            </Link>
          </div>

          <nav aria-label="Related services" className="mt-14">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-gray-400">Related services</h2>
            <ul className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {config.related.map((other) => (
                <li key={other}>
                  <Link href={`/services/${other}`} className="inline-flex items-center gap-2 text-gray-300 underline-offset-4 hover:text-[#FF9A5C] hover:underline">
                    {SERVICE_PRICING[other].name}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </main>
  );
}
