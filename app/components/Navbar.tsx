"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { movies } from "@/data/movies";
import type { SeriesSummary } from "@/data/series";
import { SiWhatsapp } from "react-icons/si";
import OshakurLogo from "./OshakurLogo";
import PosterImage from "./PosterImage";

function normalizeSearchText(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesSearch(text: string, query: string): boolean {
  const normalizedText = normalizeSearchText(text);
  const words = normalizeSearchText(query).split(" ").filter(Boolean);

  return (
    words.length > 0 &&
    words.every((word) => normalizedText.includes(word))
  );
}

function SearchIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[17px] w-[17px]" aria-hidden="true">
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  );
}

function CloseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[17px] w-[17px]" aria-hidden="true"><path d="m6 6 12 12" /><path d="m18 6-12 12" /></svg>;
}

export default function Navbar({ series }: { series: readonly SeriesSummary[] }) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const searchTerm = normalizeSearchText(search);

  const matchingMovies = searchTerm
    ? movies
        .filter((movie) => {
          const searchableText = [
            movie.title,
            movie.slug,
            movie.year,
            movie.rating,
            movie.description,
            movie.language,
            movie.explainer,
            movie.isFeatured ? "featured" : "",
          ].join(" ");

          return matchesSearch(searchableText, searchTerm);
        })
        .slice(0, 5)
    : [];

  const matchingSeries = searchTerm
    ? series
        .filter((item) => {
          const searchableText = [
            item.title,
            item.slug,
            item.year,
            item.rating,
            item.description,
            item.language,
            item.explainer,
            item.isFeatured ? "featured" : "",
          ].join(" ");

          return matchesSearch(searchableText, searchTerm);
        })
        .slice(0, 5)
    : [];

  const hasMatches =
    matchingMovies.length > 0 || matchingSeries.length > 0;

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.replace(/\s+/g, " ").trim();

    if (!query) return;

    window.dispatchEvent(new Event("oshakur:navigation-start"));
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  function selectResult() {
    setSearch("");
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header className="site-navbar relative z-50 bg-transparent">
        <div className="site-navbar-inner mx-auto">
          <Link
            href="/"
            aria-label="OSHAKUR MOVIES Home"
            onClick={closeMenu}
            className="site-navbar-brand flex shrink-0 items-center"
          >
            <OshakurLogo className="site-navbar-logo shrink-0 object-contain" />
          </Link>

          <div className="site-navbar-search">
            <form onSubmit={handleSearch} role="search" className="relative w-full">
              <div className="relative">
                <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"><SearchIcon className="h-4 w-4" /></div>
                <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Type your search" aria-label="Search movies and series" aria-controls="navbar-search-results" autoComplete="off" className="site-search-input w-full rounded-lg border border-[#30343B] bg-black/45 py-1.5 pl-9 pr-[46px] text-xs text-white outline-none placeholder:text-[#777] transition focus:border-[#E50914]/70 sm:text-[13px]" />
                <button type="submit" aria-label="Search" className="site-search-submit absolute right-0 top-0 grid place-items-center rounded-r-lg bg-[#C51C20] text-white transition hover:bg-[#D82428]"><SearchIcon className="h-4 w-4" /></button>
              </div>
              {searchTerm && <div id="navbar-search-results" className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[420px] overflow-y-auto rounded-2xl border border-white/10 bg-[#1B1B1B] shadow-2xl">{hasMatches ? <div className="p-3">{matchingMovies.map((movie) => <Link key={`movie-${movie.id}`} href={`/movies/${movie.slug}`} onClick={selectResult} className="block rounded-lg px-3 py-3 text-sm text-white hover:bg-white/10">{movie.title} <span className="ml-2 text-xs text-[#AAAAAA]">{movie.year}</span></Link>)}{matchingSeries.map((item) => <Link key={`series-${item.id}-${item.slug}`} href={`/series/${item.slug}`} onClick={selectResult} className="block rounded-lg px-3 py-3 text-sm text-white hover:bg-white/10">{item.title} <span className="ml-2 text-xs text-[#AAAAAA]">{item.year}</span></Link>)}</div> : <p className="p-5 text-center text-sm text-white">No matching results</p>}</div>}
            </form>
          </div>

          <div className="site-navbar-actions flex shrink-0 items-center">
            <a href="https://wa.me/250789063094" target="_blank" rel="noopener noreferrer" aria-label="Contact OSHAKUR MOVIES on WhatsApp" className="site-navbar-whatsapp inline-flex items-center justify-center rounded-lg bg-[#C51C20] text-[11px] font-bold text-white transition hover:bg-[#D82428] sm:text-xs"><span>OSHAkur</span><SiWhatsapp size={16} aria-hidden="true" /></a>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="site-navbar-menu inline-flex items-center justify-center rounded-lg bg-[#C51C20] p-1.5 text-white transition-colors hover:bg-[#D82428] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-controls="primary-navigation-menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
        
        {menuOpen && <nav id="primary-navigation-menu" aria-label="Main navigation" className="absolute right-4 top-full z-50 flex min-w-52 flex-col rounded-b-lg border border-white/10 bg-[#101010] p-2 shadow-2xl sm:right-[3.7%]">
          {[["Home", "/"], ["Movies", "/movies"], ["Series", "/series"], ["Trending", "/trending"]].map(([label, href]) => <Link key={href} href={href} onClick={closeMenu} className="rounded-md px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]">{label}</Link>)}
        </nav>}

      </header>

      <div className="h-0" />
    </>
  );
}
