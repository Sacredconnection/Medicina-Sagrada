"use client";

import { usePathname } from "next/navigation";
import { HomeNewsletterSection } from "./home-newsletter-section";
import { InstagramSection } from "./instagram-section";

export function HomeAndAboutSections() {
  const pathname = usePathname();
  if (pathname !== "/" && pathname !== "/sobre-nos/" && pathname !== "/sobre-nos") return null;

  return (
    <>
      <InstagramSection />
      <HomeNewsletterSection />
      <p className="newsletter-note"><strong>Feito com respeito à floresta e aos seus povos.</strong></p>
    </>
  );
}
