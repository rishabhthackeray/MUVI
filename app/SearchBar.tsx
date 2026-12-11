
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
};

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setMovies([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/search?query=${encodeURIComponent(query)}`
        );

        if (!response.ok) throw new Error("Search API failed");

        const data = await response.json();
        setMovies(data.results?.slice(0, 5) || []);
      } catch (error) {
        console.error("Search error:", error);
        setMovies([]);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  async function trackSearch(movie: Movie) {
    try {
      const { data } = await supabase.auth.getUser();

      if (data.user) {
        await supabase.from("user_activity").insert({
          user_id: data.user.id,
          movie_id: movie.id,
          activity_type: "search",
        });
      }
    } catch (error) {
      console.error("Activity tracking error:", error);
    }

    window.location.href = `/movie/${movie.id}`;
  }

  return (
    <div className="relative mx-auto max-w-2xl">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search movies..."
        className="w-full rounded-xl border border-white/10 bg-[#15151b] px-5 py-4 text-white outline-none placeholder:text-white/35 focus:border-[#ff263d]"
      />

      {query.trim() && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-[#15151b] shadow-2xl">
          {loading && (
            <p className="p-4 text-sm text-white/50">Searching...</p>
          )}

          {!loading && movies.length === 0 && (
            <p className="p-4 text-sm text-white/50">No movies found.</p>
          )}

          {!loading && movies.map((movie) => (
            <button
              key={movie.id}
              type="button"
              onClick={() => trackSearch(movie)}
              className="flex w-full items-center gap-4 border-b border-white/5 p-3 text-left transition hover:bg-white/5"
            >
              {movie.poster_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                  alt=""
                  className="h-14 w-10 rounded object-cover"
                />
              ) : (
                <div className="h-14 w-10 rounded bg-white/10" />
              )}

              <div>
                <p className="text-sm font-semibold text-white">
                  {movie.title}
                </p>
                <p className="mt-1 text-xs text-white/40">
                  {movie.release_date?.slice(0, 4) || "Year unavailable"}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
