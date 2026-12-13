import { Check } from "lucide-react";
import { PackageLink } from "@/components/service-landing/Actions";
import type { ServicePricing } from "@/lib/service-pricing";

const GLOBAL_EXCLUSIONS =
  "Unless explicitly included, advertising spend, domains, hosting, premium plugins/themes, stock assets, software subscriptions, API usage, AI model usage, WhatsApp/messaging fees, influencer fees and licensing are excluded.";

export default function Pricing({
  slug,
  pricing,
  exclusions,
}: {
  slug: string;
  pricing: ServicePricing;
  exclusions: string[];
}) {
  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="relative z-10 scroll-mt-28 bg-black px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <h2 id="pricing-heading" className="text-3xl font-medium leading-tight text-white sm:text-4xl lg:text-5xl">
            {pricing.name} packages
          </h2>
          <p className="mt-5 text-lg text-gray-400">{pricing.intro}</p>
        </div>

        <ul className="grid gap-8 lg:grid-cols-3 lg:gap-6">
          {pricing.packages.map((plan) => (
            <li
              key={plan.id}
              id={plan.id}
              className={`relative flex scroll-mt-28 flex-col rounded-[32px] border bg-[#0E0E0E] p-7 sm:p-8 ${
                plan.recommended ? "border-[#FF6B2C] shadow-[0_0_40px_-15px_rgba(255,107,44,0.5)]" : "border-white/10"
              }`}
            >
              {plan.recommended && (
                <p className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#FF6B2C] px-4 py-1 text-xs font-bold tracking-widest text-black">
                  RECOMMENDED
                </p>
              )}

              <h3 className="text-xl font-medium text-white">{plan.name}</h3>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                <span className="text-3xl font-bold text-white">{plan.price}</span>{" "}
                <span className="text-sm text-gray-400">{plan.unit}</span>
              </p>
              <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-gray-300">{plan.outcome}</p>

              <ul className="mb-8 mt-6 flex-grow space-y-3">
                {plan.inclusions.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-gray-300">
                    <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9A5C]" />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>

              <PackageLink
                href={`/contact?service=${slug}&package=${plan.id}`}
                service={pricing.name}
                packageName={plan.name}
                price={plan.price}
                unit={plan.unit}
                className={`block rounded-2xl px-4 py-4 text-center text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  plan.recommended ? "bg-[#FF6B2C] text-black hover:bg-[#ff854f]" : "bg-white text-black hover:bg-gray-200"
                }`}
              >
                {plan.cta}
              </PackageLink>
            </li>
          ))}
        </ul>

        {pricing.optionalPlans && (
          <div className="mt-12 rounded-[28px] border border-white/10 bg-[#0E0E0E] p-7 sm:p-8">
            <h3 className="text-lg font-medium text-white">{pricing.optionalPlans.title}</h3>
            <ul className="mt-4 space-y-3">
              {pricing.optionalPlans.plans.map((plan) => (
                <li key={plan.name} className="text-sm leading-relaxed text-gray-300">
                  <strong className="font-medium text-white">{plan.name}</strong>: {plan.price}
                  {plan.detail && <span className="block text-gray-400">{plan.detail}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mx-auto mt-10 max-w-3xl space-y-2 text-center text-xs leading-relaxed text-gray-400">
          <p>
            All prices are starting rates in INR. Taxes are extra. Final scope, deliverables, timelines, client
            responsibilities, revisions, support and exclusions are confirmed in a written proposal or statement of work
            before payment.
          </p>
          {exclusions.map((note) => (
            <p key={note}>{note}</p>
          ))}
          <p>{GLOBAL_EXCLUSIONS}</p>
        </div>
      </div>
    </section>
  );
}
