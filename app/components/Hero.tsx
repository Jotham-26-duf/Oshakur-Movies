
"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getExplainerImage } from "../lib/explainers";
import PosterImage from "./PosterImage";

interface HeroItem {
  id: string;
  title: string;
  slug: string;
  year: string;
  rating: string;
  image: string;
  description?: string;
  explainer?: string;
  language: string;
  type: "movie" | "series";
  genres?: string[];
}

interface HeroProps {
  items: HeroItem[];
}

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 fill-current"
      aria-hidden="true"
    >
      <path d="M8 5.5v13L19 12 8 5.5z" />
    </svg>
  );
}

function getItemKey(item: HeroItem) {
  return item.type === "series"
    ? `${item.type}-${item.id}-${item.slug}`
    : `${item.type}-${item.id}`;
}

export default function Hero({ items }: HeroProps) {
  const safeItems = useMemo(() => items.slice(0, 8), [items]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isChanging, setIsChanging] = useState(false);

  const totalItems = safeItems.length;
  const activeItem = safeItems[activeIndex];

  const changeSlide = useCallback(
    (newIndex: number) => {
      if (totalItems === 0) return;

      const nextIndex = (newIndex + totalItems) % totalItems;

      if (nextIndex === activeIndex) return;

      setIsChanging(true);
      window.setTimeout(() => {
        setActiveIndex(nextIndex);
        setIsChanging(false);
      }, 220);
    },
    [activeIndex, totalItems]
  );

  const goNext = useCallback(() => {
    changeSlide(activeIndex + 1);
  }, [activeIndex, changeSlide]);

  useEffect(() => {
    if (totalItems <= 1 || isPaused) return;

    const timer = window.setInterval(goNext, 7000);

    return () => window.clearInterval(timer);
  }, [goNext, isPaused, totalItems]);

  if (!activeItem) return null;

  const itemUrl =
    activeItem.type === "movie"
      ? `/movies/${activeItem.slug}`
      : `/series/${activeItem.slug}`;

  const itemType =
    activeItem.type === "movie" ? "Movie" : "Series";

  const genres = activeItem.genres ?? [];
  const neighboringItems = [-1, 0, 1].map((offset) => ({ item: safeItems[(activeIndex + offset + totalItems) % totalItems], offset }));
  const activeGenre = genres[0];

  return (
    <section
      className="vod-hero relative overflow-hidden bg-transparent"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured movies and series"
    >
      <div className="vod-hero-backdrop" aria-hidden="true"><PosterImage src={activeItem.image} contentType={activeItem.type} alt="" className="vod-hero-backdrop-image" /><div /></div>
      <div className="vod-hero-inner">
        <div className={`vod-hero-copy ${isChanging ? "vod-copy-changing" : ""}`}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-[#E50914] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">FEATURED</span>
            {activeGenre && <span className="rounded-md border border-white/20 bg-black/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white/90">{activeGenre}</span>}
          </div>
          <h1 className="mt-5 max-w-2xl text-[clamp(2.4rem,5vw,5rem)] font-black leading-[0.98] tracking-tight text-white drop-shadow-2xl">{activeItem.title}</h1>
          <p className="vod-category-label">{itemType}</p>
          {activeItem.explainer && <p className="mt-3 flex items-center gap-2 text-sm font-medium text-white/85 sm:text-base"><img src={getExplainerImage(activeItem.explainer) || "/favicon.svg"} alt="" className="h-8 w-8 rounded-full border border-white/20 object-cover" />{activeItem.explainer}</p>}
          {activeItem.description && <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-7 text-white/70 sm:text-base">{activeItem.description}</p>}
          <Link href={itemUrl} className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#E50914]/20 transition hover:-translate-y-0.5 hover:bg-[#FF2633]"><PlayIcon />Watch Now</Link>
        </div>
        <div className="vod-carousel" aria-label="Featured title posters">
          <div className="vod-carousel-scene" onTouchStart={(event) => { (event.currentTarget as HTMLDivElement).dataset.touchStart = String(event.touches[0].clientX); }} onTouchEnd={(event) => { const start = Number((event.currentTarget as HTMLDivElement).dataset.touchStart); const delta = event.changedTouches[0].clientX - start; if (Math.abs(delta) > 45) changeSlide(activeIndex + (delta < 0 ? 1 : -1)); }}>
            {neighboringItems.map(({ item, offset }) => {
              const index = safeItems.findIndex((candidate) => getItemKey(candidate) === getItemKey(item));
              const posterClass = `vod-poster vod-poster-${offset < 0 ? "m1" : offset === 0 ? "active" : "p1"} ${offset === 0 ? "vod-poster-active" : "vod-poster-neighbor"}`;
              const posterContent = <PosterImage src={item.image} contentType={item.type} alt={item.title} loading={offset === 0 ? "eager" : "lazy"} className="h-full w-full object-cover" />;
              return offset === 0 ? <Link key={getItemKey(item)} href={item.type === "movie" ? `/movies/${item.slug}` : `/series/${item.slug}`} aria-label={`Open ${item.title}`} aria-current="true" className={posterClass}>{posterContent}</Link> : <button key={getItemKey(item)} type="button" onClick={() => changeSlide(index)} aria-label={`Show ${item.title}`} className={posterClass}>{posterContent}</button>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
