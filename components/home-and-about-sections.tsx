"use client";

import { usePathname } from "next/navigation";
import { HomeConexaoAncestralSection } from "./home-conexao-ancestral-section";
import { HomeNewsletterSection } from "./home-newsletter-section";
import { InstagramSection } from "./instagram-section";

export function HomeAndAboutSections() {
  const pathname = usePathname();
  if (pathname !== "/" && pathname !== "/sobre-nos/" && pathname !== "/sobre-nos") return null;

  return (
    <>
      <InstagramSection />
      <HomeNewsletterSection />
      {pathname === "/" && <HomeConexaoAncestralSection />}
    </>
  );
}
