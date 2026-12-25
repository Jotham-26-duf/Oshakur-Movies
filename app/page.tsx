
import type { Metadata } from "next";
import HomeClient from "./components/HomeClient";
import { movies } from "@/data/movies";
import { getSeriesSummaries, series } from "@/data/series";
import { createOpenGraphMetadata, siteUrl } from "./seo";

export const metadata: Metadata = {
  alternates: {
    canonical: siteUrl,
  },
  openGraph: createOpenGraphMetadata(
    "/",
    "OSHAKUR MOVIES | Watch Agasobanye Movies & Series",
    "Watch and discover Agasobanuye movies and series online on OSHAKUR MOVIES.",
  ),
};

export default function Home() {
  return (
    <HomeClient
        movies={movies}
        series={getSeriesSummaries().map((item) => ({
          ...item,
          episodeCount: series.find((entry) => entry.slug === item.slug)?.episodes.length ?? 0,
        }))}
      />
  );
}

