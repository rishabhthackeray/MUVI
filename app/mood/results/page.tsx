
export const instant = false;

import { connection } from "next/server";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
};

type Props = {
  searchParams: Promise<{
    mood?: string;
    language?: string;
  }>;
};

const moodGenres: Record<string, string> = {
  Happy: "35",
  Sad: "18",
  Romantic: "10749",
  Thrilled: "53",
  Relaxed: "14",
  Thoughtful: "9648",
};

export default async function MoodResults({ searchParams }: Props) {
  await connection();

  const { mood, language } = await searchParams;
  const token = process.env.TMDB_ACCESS_TOKEN;

  let movies: Movie[] = [];

  if (token && mood && moodGenres[mood]) {
    const params = new URLSearchParams({
      with_genres: moodGenres[mood],
      sort_by: "popularity.desc",
      "vote_count.gte": "50",
      page: "1",
    });

    if (language === "Hindi") params.set("with_original_language", "hi");
    if (language === "English") params.set("with_original_language", "en");

    try {
      const response = await fetch(
        `https://api.themoviedb.org/3/discover/movie?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            accept: "application/json",
          },
          cache: "no-store",
        }
      );

      if (response.ok) {
        const data = await response.json();
        movies = data.results || [];
      }
    } catch (error) {
      console.error("Mood Finder error:", error);
    }
  }

  return (
    <main className="min-h-screen bg-[#08090D] px-5 py-16 text-white">
      <div className="mx-auto max-w-7xl">
        <a href="/mood" className="text-sm text-white/50 hover:text-white">
          ← Back to Mood Finder
        </a>

        <p className="mt-12 text-sm uppercase tracking-[0.3em] text-[#FF1744]">
          MUVI recommendations
        </p>

        <h1 className="mt-4 text-4xl font-black sm:text-5xl">
          Movies for your {mood || "mood"} mood.
        </h1>

        <p className="mt-3 text-white/50">
          {movies.length} movies selected for you.
        </p>

        {movies.length === 0 ? (
          <p className="mt-12 text-white/60">
            No movies found. Try another mood or language.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {movies.slice(0, 10).map((movie) => (
              <a
                key={movie.id}
                href={`/movie/${movie.id}`}
                className="group block overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] transition-all duration-300 hover:-translate-y-2 hover:border-[#FF1744]/50 hover:bg-white/[0.05]"
              >
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="aspect-[2/3] w-full rounded-xl object-cover transition group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="aspect-[2/3] rounded-xl bg-white/10" />
                )}

                <h2 className="mt-3 px-3 text-sm font-bold tracking-wide text-white transition group-hover:text-[#FF1744]">
                  {movie.title}
                </h2>
                <p className="mt-1 text-xs text-white/50">
                  {movie.release_date?.slice(0, 4) || "Year unavailable"}
                  {" · "}
                  {(movie.vote_average / 2).toFixed(1)}/5
                </p>
              </a>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
