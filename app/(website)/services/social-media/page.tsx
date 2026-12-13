import ServiceLanding from "@/components/service-landing/ServiceLanding";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("social-media");

export default function SocialMediaPage() {
  return <ServiceLanding slug="social-media" />;
}
