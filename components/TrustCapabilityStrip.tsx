"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, TrendingUp, Share2, Video, Layout, Cpu } from "lucide-react";

interface Capability {
  label: string;
  href: string;
  icon: React.ElementType;
}

const CAPABILITIES: Capability[] = [
  { label: "SEO & AI Search", href: "/services/seo-ai-search", icon: Search },
  { label: "Performance Marketing", href: "/services/performance-marketing", icon: TrendingUp },
  { label: "Social Media", href: "/services/social-media", icon: Share2 },
  { label: "AI Video & Creative", href: "/services/ai-video-creative", icon: Video },
  { label: "Web Design & Development", href: "/services/web-development", icon: Layout },
  { label: "AI Marketing Automation", href: "/services/ai-marketing-automation", icon: Cpu },
];

const CLIENT_LOGOS = [
  { name: "Zero 2 Commune", src: "/assets/clients/1.png" },
  { name: "ISKCON Bhuvaikuntha", src: "/assets/clients/2.png" },
  { name: "Casa Hermosa Studio", src: "/assets/clients/3.png" },
  { name: "Artist RB", src: "/assets/clients/4.png" },
  { name: "Dataguru Research Partners", src: "/assets/clients/5.png" },
  { name: "DPS Group", src: "/assets/clients/6.png" },
  { name: "Yashwant Astro Vastu", src: "/assets/clients/7.png" },
  { name: "Roborbit Technologies", src: "/assets/clients/8.png" },
  { name: "SaveIN", src: "/assets/clients/9.png" },
  { name: "Satav Patil Paper Industries", src: "/assets/clients/10.png" },
];

export default function TrustCapabilityStrip() {
  return (
    <section className="relative bg-[#000000] py-16 md:py-20 border-t border-dashed border-gray-800/80 px-4 sm:px-6 lg:px-8 w-full overflow-hidden">
      
      {/* Subtle Background Glow */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#FF6B2C]/5 rounded-full blur-[140px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col items-center">
        
        {/* Section Heading */}
        <motion.h2 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-xl sm:text-2xl md:text-3xl font-medium text-[#F3F3F3] text-center tracking-tight mb-8 md:mb-10"
        >
          One team. Multiple growth capabilities.
        </motion.h2>

        {/* Six Capability Items */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
          className="w-full flex flex-wrap md:grid md:grid-cols-3 xl:flex xl:flex-nowrap items-center justify-center gap-2 sm:gap-2.5 md:gap-3 xl:gap-3 mb-14 md:mb-16 max-w-xs sm:max-w-lg md:max-w-3xl xl:max-w-none mx-auto"
        >
          {CAPABILITIES.map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className="flex items-center justify-center gap-2 sm:gap-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#FF6B2C]/50 rounded-xl px-3 sm:px-3.5 xl:px-3.5 py-2 sm:py-2.5 text-xs sm:text-[13px] xl:text-[13.5px] font-medium text-gray-200 shadow-sm transition-all duration-300 group whitespace-nowrap hover:text-white"
            >
              <item.icon size={15} className="text-[#FF6B2C] group-hover:scale-110 transition-transform flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          ))}
        </motion.div>

        {/* Client Logos Section (Directly Beneath Capability Strip) */}
        <div className="w-full pt-4 overflow-hidden border-t border-dashed border-gray-800/60">
          <p className="text-center text-[10px] sm:text-xs uppercase tracking-[0.3em] md:tracking-[0.4em] text-gray-500 mb-6 md:mb-8 font-medium">
            Selected Clients
          </p>

          {/* Marquee Wrapper */}
          <div className="relative w-full group flex overflow-hidden">
            <motion.div
              className="flex items-center gap-8 md:gap-16 pr-8 md:pr-16 w-max grayscale opacity-50 md:opacity-70 group-hover:opacity-100 transition-opacity duration-500"
              animate={{ x: ["0%", "-50%"] }}
              transition={{
                duration: 35,
                repeat: Infinity,
                ease: "linear",
              }}
              whileHover={{ animationPlayState: "paused" }}
            >
              {/* Duplicate logos for seamless loop */}
              {[...Array(2)].map((_, loopIndex) => (
                <div
                  key={loopIndex}
                  className="flex items-center gap-8 md:gap-16 pr-8 md:pr-16"
                  aria-hidden={loopIndex === 1 ? "true" : undefined}
                >
                  {CLIENT_LOGOS.map((client, i) => (
                    <img
                      key={`${loopIndex}-${i}`}
                      src={client.src}
                      alt={loopIndex === 0 ? `${client.name} logo` : ""}
                      loading="lazy"
                      className="
                        h-8 sm:h-12 md:h-14 lg:h-16
                        w-auto
                        object-contain
                        transition-all
                        duration-300
                        hover:scale-110
                        hover:grayscale-0
                      "
                    />
                  ))}
                </div>
              ))}
            </motion.div>
          </div>
        </div>

      </div>
    </section>
  );
}
