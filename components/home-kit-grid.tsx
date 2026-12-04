"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HomeKitBanner } from "@/lib/home-content";
import { ResponsiveSurfaceImage } from "@/components/responsive-surface-image";

const HOME_KIT_LIMIT = 3;
const PREVIOUS_KITS_KEY = "medicina-sagrada:home-kits";

function selectKitKeys(keys: string[], history: string[]) {
  const unseen = keys.filter(key => !history.includes(key));
  for (let i = unseen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unseen[i], unseen[j]] = [unseen[j], unseen[i]];
  }

  // Use new kits first, then the least recently displayed ones.
  const seen = history.filter(key => keys.includes(key));
  const next = [...unseen, ...seen].slice(0, HOME_KIT_LIMIT);
  if (keys.length <= HOME_KIT_LIMIT && next.length > 1 && next.every((key, index) => key === history[index])) {
    return [...next.slice(1), next[0]];
  }
  return next;
}
const readPreviousKitKeys = () => {
  if (typeof window === "undefined") return [];

  try {
    const storedKeys = JSON.parse(
      window.localStorage.getItem(PREVIOUS_KITS_KEY) ?? "[]",
    ) as unknown;

    return Array.isArray(storedKeys) &&
      storedKeys.every((key) => typeof key === "string")
      ? storedKeys
      : [];
  } catch {
    return [];
  }
};

const KIT_BACKGROUND_PATHS = {
  desktop: "/assets/home/kits/background/medicina-sagrada-kits-background-desktop.webp",
  mobile: "/assets/home/kits/background/medicina-sagrada-kits-background-mobile.webp",
} as const;

type KitBackgroundVariant = keyof typeof KIT_BACKGROUND_PATHS;

function HomeKitGrid({ banners }: { banners: readonly HomeKitBanner[] }) {
  const pool = JSON.stringify(banners.map(banner => banner.key));
  const [selection, setSelection] = useState<string[]>([]);
  useEffect(() => {
    const keys: string[] = JSON.parse(pool);
    const rotate = () => {
      const history = readPreviousKitKeys();
      const next = selectKitKeys(keys, history);
      setSelection(next);
      try {
        const older = history.filter(key => keys.includes(key) && !next.includes(key));
        window.localStorage.setItem(PREVIOUS_KITS_KEY, JSON.stringify([...older, ...next]));
      } catch {
        // The current selection still works without persistent storage.
      }
    };
    const frame = window.requestAnimationFrame(rotate);
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) rotate(); };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pool]);

  const byKey = new Map(banners.map(banner => [banner.key, banner]));
  const visibleBanners = selection.length
    ? selection.flatMap(key => byKey.get(key) ?? [])
    : banners.slice(0, HOME_KIT_LIMIT);
  return (
    <div className="kits-grid">
      {visibleBanners.map((banner) => (
        <Link
          className="kit-card-item"
          href={banner.href}
          key={banner.key}
        >
          <ResponsiveSurfaceImage src={banner.image} fallbackSrc={banner.fallbackImage} quality={90} sizes="auto, (max-width: 760px) 82vw, 340px" />
          <span className="kit-card-content">
            <strong className="kit-card-title">{banner.title}</strong>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function HomeKitsSection({ banners }: { banners: readonly HomeKitBanner[] }) {
  const [backgrounds, setBackgrounds] = useState<Record<KitBackgroundVariant, string>>(
    KIT_BACKGROUND_PATHS,
  );
  const backgroundVersions = useRef<Partial<Record<KitBackgroundVariant, string>>>({});

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let active = true;

    const refreshBackground = async (
      variant: KitBackgroundVariant,
      imagePath: string,
    ) => {
      try {
        const response = await fetch(
          `/api/dev/asset-version/?path=${encodeURIComponent(imagePath)}`,
          { cache: "no-store" },
        );

        if (!response.ok) return;

        const data = (await response.json()) as { version?: string | null };
        if (!data.version || data.version === backgroundVersions.current[variant]) {
          return;
        }

        const nextImage = `${imagePath}?v=${encodeURIComponent(data.version)}`;
        const preload = new window.Image();

        preload.onload = () => {
          if (!active) return;
          backgroundVersions.current[variant] = data.version ?? "";
          setBackgrounds((current) => ({ ...current, [variant]: nextImage }));
        };
        preload.src = nextImage;
      } catch {
        // Mantém a última versão válida enquanto o arquivo está sendo salvo.
      }
    };

    const refreshBackgrounds = () => {
      void Promise.all(
        Object.entries(KIT_BACKGROUND_PATHS).map(([variant, imagePath]) =>
          refreshBackground(variant as KitBackgroundVariant, imagePath),
        ),
      );
    };

    refreshBackgrounds();
    const interval = window.setInterval(refreshBackgrounds, 750);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <section
      className="kits-section"
      aria-labelledby="kits-title"
    >
      <ResponsiveSurfaceImage key={`${backgrounds.desktop}:${backgrounds.mobile}`} src={backgrounds.desktop} mobileSrc={backgrounds.mobile} mobileBreakpoint={900} />
      <div className="container">
        <div className="kits-section-heading">
          <h2 id="kits-title">Kits para diferentes caminhos</h2>
          <p>
            Reunimos diferentes medicinas em seleções prontas para você conhecer novas combinações e encontrar o kit
            que melhor acompanha a sua intenção.
          </p>
        </div>
        <HomeKitGrid banners={banners} />
        <span className="scroll-hint kits-scroll-hint" aria-hidden="true">
          Deslize para ver mais
        </span>
        <Link className="button kits-section-cta" href="/product-category/kits/">
          Explorar todos os kits
        </Link>
      </div>
    </section>
  );
}
