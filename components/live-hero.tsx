"use client";

import { animateTextEntrance } from "@/lib/text-entrance";
import Link from "next/link";
import type { PointerEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ResponsiveSurfaceImage } from "@/components/responsive-surface-image";

export type HeroSlide = {
  id: string;
  showFullImage?: boolean;
  desktopImage: string;
  mobileImage: string;
  fallbackDesktopImage?: string;
  fallbackMobileImage?: string;
  titlePrimary?: string;
  titleSecondary?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
};

type LiveHeroProps = {
  slides: HeroSlide[];
};

type HeroImages = {
  desktop: string;
  mobile: string;
};

const AUTOPLAY_DELAY = 7000;
const SWIPE_DISTANCE = 48;

export function LiveHero({ slides }: LiveHeroProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [requestedSlide, setRequestedSlide] = useState(0);
  const hero = useRef<HTMLElement>(null);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isPaused = hasFocusWithin || isHovered;
  const [isAutoplayStopped, setIsAutoplayStopped] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [currentImages, setCurrentImages] = useState<HeroImages[]>(() =>
    slides.map((slide) => ({
      desktop: slide.desktopImage,
      mobile: slide.mobileImage,
    })),
  );
  const currentVersions = useRef<Record<string, string>>({});
  const activeCopy = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    if (requestedSlide === activeSlide) return;
    const image = hero.current?.querySelectorAll<HTMLImageElement>(".home-hero-slide picture img")[requestedSlide];
    if (!image) return;
    let cancelled = false;
    const show = () => { if (!cancelled) setActiveSlide(requestedSlide); };
    image.decode().then(show, show);
    return () => { cancelled = true; };
  }, [requestedSlide, activeSlide]);

  useLayoutEffect(() => {
    const copy = activeCopy.current;
    if (!copy) return;

    return animateTextEntrance(copy, {
      title: ".hero-title-primary",
      description: ".hero-title-secondary, p",
      actions: ".hero-actions",
    });
  }, [activeSlide]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) {
      dragStart.current = null;
      return;
    }
    if (slides.length < 2 || event.button !== 0) return;
    suppressClick.current = false;

    dragStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    // Capturar no alvo original preserva o clique simples no link do banner.
    (event.target as Element).setPointerCapture(event.pointerId);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    dragStart.current = null;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    suppressClick.current = Math.max(Math.abs(dx), Math.abs(dy)) > 8;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) return;

    const direction = dx < 0 ? 1 : -1;
    setRequestedSlide((index) => (index + direction + slides.length) % slides.length);
  }

  function cancelDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragStart.current?.pointerId === event.pointerId) dragStart.current = null;
  }

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReduceMotion(motionQuery.matches);

    updateMotionPreference();
    motionQuery.addEventListener("change", updateMotionPreference);

    return () => motionQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (reduceMotion || isPaused || isAutoplayStopped || slides.length < 2) return;

    const interval = window.setInterval(() => {
      if (document.hidden || dragStart.current) return;
      setRequestedSlide((index) => (index + 1) % slides.length);
    }, AUTOPLAY_DELAY);

    return () => window.clearInterval(interval);
  }, [isPaused, isAutoplayStopped, reduceMotion, slides.length]);

  useEffect(() => {
    currentVersions.current = {};

    if (process.env.NODE_ENV !== "development") return;

    let active = true;

    const refreshImage = async (
      slideIndex: number,
      variant: keyof HeroImages,
      image: string,
    ) => {
      try {
        const response = await fetch(
          `/api/dev/asset-version/?path=${encodeURIComponent(image)}`,
          { cache: "no-store" },
        );

        if (!response.ok) return;

        const data = (await response.json()) as { version?: string | null };
        const versionKey = `${slideIndex}-${variant}`;
        if (!data.version || data.version === currentVersions.current[versionKey]) {
          return;
        }

        if (!active) return;
        if (!currentVersions.current[versionKey]) {
          currentVersions.current[versionKey] = data.version;
          return;
        }

        const nextImage = `${image}?v=${encodeURIComponent(data.version)}`;
        const preload = new Image();

        preload.onload = () => {
          if (!active) return;
          currentVersions.current[versionKey] = data.version ?? "";
          setCurrentImages((images) =>
            images.map((slideImages, index) =>
              index === slideIndex
                ? { ...slideImages, [variant]: nextImage }
                : slideImages,
            ),
          );
        };
        preload.src = nextImage;
      } catch {
        // Mantém a última versão válida enquanto o arquivo está sendo salvo.
      }
    };

    let timer: number;
    const refreshImages = async () => {
      if (!document.hidden) await Promise.all(
        slides.flatMap((slide, index) => [
          refreshImage(index, "desktop", slide.desktopImage),
          refreshImage(index, "mobile", slide.mobileImage),
        ]),
      );
      if (active) timer = window.setTimeout(refreshImages, 5000);
    };

    timer = window.setTimeout(refreshImages, 1000);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [slides]);

  return (
    <section
      ref={hero}
      aria-label="Destaques da Medicina Sagrada"
      aria-roledescription="carrossel"
      className="home-hero"
      data-draggable={slides.length > 1 || undefined}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocusWithin(false);
      }}
      onFocusCapture={() => setHasFocusWithin(true)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {slides.map((slide, index) => {
        const isActive = index === activeSlide;
        const images = currentImages[index] ?? {
          desktop: slide.desktopImage,
          mobile: slide.mobileImage,
        };

        return (
          <div
            aria-hidden={!isActive}
            className={`home-hero-slide${isActive ? " is-active" : ""}`}
            inert={isActive ? undefined : true}
            key={slide.id}
            data-banner={slide.id}
            onPointerDown={startDrag}
            onPointerUp={finishDrag}
            onPointerCancel={cancelDrag}
            onLostPointerCapture={cancelDrag}
            onDragStart={(event) => { if (dragStart.current) event.preventDefault(); }}
            onClickCapture={(event) => {
              if (event.detail > 0 && suppressClick.current) {
                event.preventDefault();
                event.stopPropagation();
                suppressClick.current = false;
              }
            }}
          >
            <ResponsiveSurfaceImage unoptimized key={`${images.desktop}:${images.mobile}`} src={images.desktop} mobileSrc={images.mobile} fallbackSrc={slide.fallbackDesktopImage} fallbackMobileSrc={slide.fallbackMobileImage} className={slide.showFullImage ? "hero-full-image" : undefined} eager={index === requestedSlide} />
            {slide.titlePrimary && <div className="container home-hero-inner">
              <div className="home-hero-copy" ref={isActive ? activeCopy : undefined}>
                <h1 className="hero-title">
                  <span className="hero-title-primary">{slide.titlePrimary}</span>
                  <span className="hero-title-secondary">{slide.titleSecondary}</span>
                </h1>
                <p>{slide.description}</p>
                {slide.ctaHref && slide.ctaLabel && <div className="hero-actions">
                  <div className="hero-journey-wrapper">
                    <Link className="hero-journey-cta" href={slide.ctaHref}>
                      <span className="hero-journey-label">{slide.ctaLabel}</span>
                    </Link>
                  </div>
                </div>}
              </div>
            </div>}
          </div>
        );
      })}

      <div aria-label="Controles dos banners" className="hero-carousel-pagination" role="group">
        {slides.length > 1 && !reduceMotion && (
          <button
            aria-label={isAutoplayStopped ? "Retomar rotação dos banners" : "Pausar rotação dos banners"}
            aria-pressed={isAutoplayStopped}
            className="hero-carousel-autoplay"
            onClick={() => setIsAutoplayStopped((stopped) => !stopped)}
            type="button"
          >
            {isAutoplayStopped ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="m9 6 9 6-9 6V6Z" fill="currentColor" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="M8 6v12M16 6v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </button>
        )}
        {slides.map((slide, index) => (
          <button
            aria-label={`Mostrar banner ${index + 1} de ${slides.length}`}
            aria-pressed={activeSlide === index}
            className="hero-carousel-dot"
            key={slide.id}
            onClick={() => setRequestedSlide(index)}
            type="button"
          />
        ))}
      </div>
    </section>
  );
}
