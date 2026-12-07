import Image from "next/image";
import { existsSync } from "node:fs";
import path from "node:path";
import { ProductImage } from "@/components/product-image";
import { ResponsiveSurfaceImage } from "@/components/responsive-surface-image";
import Link from "next/link";
import { Suspense } from "react";
import { BenefitsStrip } from "@/components/benefits-strip";
import { HomeApplicatorsSection } from "@/components/home-applicators-section";
import { HomeCraftsSection } from "@/components/home-crafts-section";
import { HomeKits, HomeProducts, HomeVideos, RitualJourney } from "@/components/home-live-sections";
import { JsonLd } from "@/components/json-ld";
import { LiveHero } from "@/components/live-hero";
import {
  homeAssets,
  homeCategories,
} from "@/lib/home-content";
import { absoluteUrl } from "@/lib/url";
import { config } from "@/lib/config";
import { createMetadata } from "@/lib/seo";

export const revalidate = 900;

function recessHeroSlide() {
  const base = "/assets/home/hero/medicina-sagrada-home-hero-03";
  const desktopImage = base + "-desktop.webp";
  const mobileImage = base + "-mobile.webp";
  return {
    id: "banner-03",
    showFullImage: true,
    desktopImage,
    mobileImage: existsSync(path.join(process.cwd(), "public/assets/home/hero/medicina-sagrada-home-hero-03-mobile.webp")) ? mobileImage : desktopImage,
    titlePrimary: "Recesso de fim de ano",
    titleSecondary: "Atenção ao prazo de envio",
    description: "A partir de 18/12/2026, faremos uma pausa no atendimento e nos envios. Em 06/01/2027, voltaremos a atender e começaremos a enviar os pedidos feitos durante o recesso. Boas festas!",
  };
}

export const metadata = {
  ...createMetadata({
    title: "Medicina Sagrada",
    description: "Medicinas, arte e cultura dos povos indígenas e tradicionais do Brasil.",
    pathname: "/",
    image: new URL(homeAssets.hero.desktopImage, config.siteUrl).toString(),
  }),
  title: { absolute: "Medicina Sagrada" },
};

export default function Home() {
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl("/")}#webpage`,
    url: absoluteUrl("/"),
    name: "Medicina Sagrada",
    inLanguage: "pt-BR",
  };
  const heroSlides = [
    recessHeroSlide(),
    {
      id: "ancestralidade",
      desktopImage: homeAssets.hero.desktopImage,
      mobileImage: homeAssets.hero.mobileImage,
      titlePrimary: "Saberes da floresta,",
      titleSecondary: "vivos e compartilhados com respeito.",
      description:
        "Medicinas indígenas autênticas: rapés, kuripes e tepis tradicionais, diretamente das comunidades da Amazônia.",
      ctaLabel: "CONHEÇA AS MEDICINAS",
      ctaHref: "/product-category/rape/",
    },
    {
      id: "acessorios-kuripe-tepi",
      desktopImage: homeAssets.hero.accessoriesDesktopImage,
      mobileImage: homeAssets.hero.accessoriesMobileImage,
      fallbackDesktopImage: homeAssets.hero.desktopImage,
      fallbackMobileImage: homeAssets.hero.mobileImage,
      titlePrimary: "Kuripes\n& Tepis:",
      titleSecondary: "Instrumentos de sopro, feitos com respeito.",
      description:
        "Seja para a autoaplicação ou para conduzir o sopro em rituais, descubra nossos aplicadores confeccionados com intenção e respeito à medicina.",
      ctaLabel: "VER ACESSÓRIOS",
      ctaHref: "/product-category/acessorios/",
    },
  ];

  return (
    <>
      <div className="home-page-flow">
      <LiveHero slides={heroSlides} />

      <BenefitsStrip />

      <section className="category-rail-wrap" aria-labelledby="categorias-title">
        <div className="container">
          <div className="section-heading category-rail-heading">
            <h2 id="categorias-title">Explore nossas categorias</h2>
            <p className="category-rail-subtitle">
              Tradição e respeito: medicinas e artesanatos originais, direto das aldeias.
            </p>
          </div>
          <div className="category-rail-shell">
            <div className="category-rail">
              {homeCategories.map((category) => (
                <Link className="category-tile" href={category.href} key={category.href}>
                  <span className="category-tile-image">
                    <span className="category-tile-photo">
                      <ProductImage
                        src={category.image}
                        alt=""
                        width={1200}
                        height={1200}
                        sizes="(max-width: 900px) 9.25rem, 11.5rem"
                      />
                    </span>
                  </span>
                  <span className="category-tile-name">{category.name}</span>
                  <span className="category-tile-detail">{category.detail}</span>
                  <span className="category-tile-cta">Ver produtos</span>
                </Link>
              ))}
            </div>
            <span className="scroll-hint category-scroll-hint" aria-hidden="true">Deslize para ver mais</span>
          </div>
        </div>
      </section>

      <section className="products-section" aria-labelledby="mais-vendidos-title">
        <div className="container">
          <div className="section-heading section-heading-inline">
            <div>
              <p className="eyebrow">Recomendações da Medicina Sagrada</p>
              <h2 id="mais-vendidos-title">Mais procurados</h2>
            </div>
          </div>
          <Suspense fallback={<p role="status">Carregando produtos…</p>}><HomeProducts /></Suspense>
          <div className="products-section-action">
            <Link className="button" href="/busca/">
              Ver todos os produtos
            </Link>
          </div>
        </div>
      </section>

      <Suspense fallback={<p className="container" role="status">Carregando a jornada…</p>}><RitualJourney /></Suspense>

      <HomeApplicatorsSection />

      <Suspense fallback={null}><HomeKits /></Suspense>

      <HomeCraftsSection />

      <section className="incense-section" aria-labelledby="incensos-title">
        <ResponsiveSurfaceImage src="/assets/home/incense/background/medicina-sagrada-incensos-background-desktop-b.webp" mobileSrc="/assets/home/incense/background/medicina-sagrada-incensos-background-mobile-b.webp" mobileBreakpoint={600} />
        <div className="container incense-layout">
          <div className="incense-copy">
            <h2 id="incensos-title">Incensos e aromas da floresta</h2>
            <p>
              Água de cheiro, incensos em vareta e resinas para preparar o ambiente
              e acompanhar seus momentos de presença.
            </p>
          </div>

          <Link className="button incense-cta" href="/product-category/incensos/">
            Ver incensos e resinas
          </Link>
        </div>
      </section>

      <section className="story-section" aria-labelledby="story-title">
        <div className="container story-layout">
          <header className="story-heading">
            <div className="story-title-block">
              <Image
                className="story-logo"
                src="/assets/logo/medicina-sagrada-logo-01.svg"
                alt=""
                width={1200}
                height={300}
              />
              <h2 id="story-title">
                <span>Conhecimento vivo,</span>
                <span>relações de respeito.</span>
              </h2>
            </div>
            <p>
              A nossa forma de caminhar começa pela escuta e pelo cuidado com os
              saberes, as histórias e as comunidades que mantêm essas tradições vivas.
            </p>
          </header>

          <div className="story-pillars">
            <article className="story-pillar story-pillar-knowledge">
              <Image
                className="story-pillar-image"
                src="/assets/home/story/pillars/medicina-sagrada-conhecimentos-ancestrais.webp"
                alt="Duas pessoas em um momento ritual ao lado do fogo"
                width={200} height={200} sizes="(max-width: 800px) 90vw, 200px"
              />
              <div className="story-pillar-copy">
                <h3>Conhecimentos ancestrais</h3>
                <p>
                  A Medicina Sagrada valoriza e promove conhecimentos ancestrais
                  de medicinas.
                </p>
              </div>
            </article>

            <article className="story-pillar story-pillar-culture">
              <Image
                className="story-pillar-image"
                src="/assets/home/story/pillars/medicina-sagrada-arte-cultura.webp"
                alt="Peça artesanal com grafismos coloridos diante da floresta"
                width={200} height={200} sizes="(max-width: 800px) 90vw, 200px"
              />
              <div className="story-pillar-copy">
                <h3>Arte e cultura</h3>
                <p>
                  Valorizamos a arte e a cultura das populações indígenas e
                  tradicionais do Brasil.
                </p>
              </div>
            </article>

            <article className="story-pillar story-pillar-community">
              <Image
                className="story-pillar-image"
                src="/assets/home/story/pillars/medicina-sagrada-historias-protagonismo.webp"
                alt="Medicinas em pó, sementes e penas sobre uma superfície trançada"
                width={200} height={200} sizes="(max-width: 800px) 90vw, 200px"
              />
              <div className="story-pillar-copy">
                <h3>Histórias e protagonismo</h3>
                <p>
                  Cada produto carrega uma história. Compartilhamos esses saberes
                  com cuidado, reconhecendo o protagonismo de seus povos.
                </p>
              </div>
            </article>
          </div>

          <div className="story-cta-row">
            <Link className="button button-solid story-cta" href="/sobre-nos/">
              CONHEÇA A MEDICINA SAGRADA
            </Link>
          </div>
        </div>
      </section>

      <Suspense fallback={null}><HomeVideos /></Suspense>
      </div>

      <JsonLd data={pageSchema} />
    </>
  );
}
