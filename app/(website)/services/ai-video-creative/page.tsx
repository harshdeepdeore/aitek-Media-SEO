import ServiceLanding from "@/components/service-landing/ServiceLanding";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("ai-video-creative");

export default function AiVideoCreativePage() {
  return <ServiceLanding slug="ai-video-creative" />;
}
