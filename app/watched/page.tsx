
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";


type Movie = {
  movie_id: number;
  title: string;
  poster_path: string | null;
};

export default function WatchedPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadWatched() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        setMessage("Please login to view your Watched Movies.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("watched")
        .select("movie_id, title, poster_path")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setMessage(error.message);
      } else {
        setMovies(data || []);
      }

      setLoading(false);
    }

    loadWatched();
  }, []);

  async function removeMovie(id: number) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("watched")
      .delete()
      .eq("user_id", user.id)
      .eq("movie_id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMovies((previous) =>
        previous.filter((movie) => movie.movie_id !== id)
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#08090D] px-6 py-16 text-white">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-sm text-[#FF5264] hover:underline">
          ← Back to MUVI
        </Link>

        <h1 className="mt-8 text-4xl font-bold">Watched Movies</h1>
        <p className="mt-2 text-gray-400">
          Your personal collection of watched films.
        </p>

        {loading ? (
          <p className="mt-12 text-gray-400">Loading watched movies...</p>
        ) : message ? (
          <p className="mt-12 text-gray-400">{message}</p>
        ) : movies.length === 0 ? (
          <p className="mt-12 text-gray-400">
            You haven't marked any movies as watched yet.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((movie) => (
              <div key={movie.movie_id}>
                <Link href={`/movie/${movie.movie_id}`}>
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full rounded-xl"
                    />
                  ) : (
                    <div className="aspect-[2/3] rounded-xl bg-white/10" />
                  )}
                  <h2 className="mt-3 font-semibold">{movie.title}</h2>
                </Link>

                <button
                  type="button"
                  onClick={() => removeMovie(movie.movie_id)}
                  className="mt-2 text-sm text-[#FF5264] hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
