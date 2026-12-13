"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getCalApi } from "@calcom/embed-react";
import VideoTestimonialsSlider from "@/components/VideoTestimonialsSlider";

const CAL_NAMESPACE = "30min";
const CAL_LINK = "aitekmedia/30min";

// Opens the existing Cal.com booking popup.
export function BookingButton({ children, className }: { children: React.ReactNode; className: string }) {
  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ namespace: CAL_NAMESPACE });
      cal("ui", { hideEventTypeDetails: false, layout: "month_view", theme: "dark" });
    })();
  }, []);

  const open = async () => {
    const cal = await getCalApi({ namespace: CAL_NAMESPACE });
    cal("modal", { calLink: CAL_LINK, config: { layout: "month_view", theme: "dark" } });
  };

  return (
    <button type="button" onClick={open} className={className}>
      {children}
    </button>
  );
}

// A real link to the enquiry form, which preselects the service and package.
export function PackageLink(props: {
  href: string;
  service: string;
  packageName: string;
  price: string;
  unit: string;
  className: string;
  children: React.ReactNode;
}) {
  const { href, service, packageName, price, unit, className, children } = props;

  const track = () => {
    const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
    (w.dataLayer ||= []).push({
      event: "pricing_package_cta_click",
      service_name: service,
      package_name: packageName,
      displayed_price: price,
      billing_unit: unit,
    });
  };

  return (
    <Link href={href} onClick={track} className={className}>
      {children}
    </Link>
  );
}

// Published video testimonials managed in the admin area. Renders nothing when there are none.
export function ServiceVideos() {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    (async function () {
      try {
        const res = await fetch("/api/video-testimonials");
        if (res.ok) setVideos(await res.json());
      } catch (error) {
        console.error("Failed to load video testimonials:", error);
      }
    })();
  }, []);

  if (videos.length === 0) return null;

  return (
    <section className="relative z-10 px-6 py-16">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-center text-3xl font-medium text-white sm:text-4xl">Hear It From Them</h2>
        <VideoTestimonialsSlider videos={videos} />
      </div>
    </section>
  );
}
