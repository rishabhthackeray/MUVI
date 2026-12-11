
export const instant = false;

import Link from "next/link";
import { connection } from "next/server";

export default async function SurprisePage() {
  await connection();

  const token = process.env.TMDB_ACCESS_TOKEN;
  const randomPage = Math.floor(Math.random() * 10) + 1;

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/popular?page=${randomPage}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        accept: "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Could not fetch a surprise movie");
  }

  const data = await response.json();
  const movies = data.results || [];

  const movie = movies.length
    ? movies[Math.floor(Math.random() * movies.length)]
    : null;

  return (
    <main className="min-h-screen bg-[#08090D] px-6 py-20 text-white">
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#FF1744]">
          MUVI Surprise
        </p>

        <h1 className="mb-10 text-4xl font-bold">
          Your next movie is...
        </h1>

        {movie ? (
          <div className="mx-auto max-w-xs">
            {movie.poster_path && (
              <img
                src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                alt={movie.title}
                className="w-full rounded-2xl"
              />
            )}

            <h2 className="mt-6 text-2xl font-bold">
              {movie.title}
            </h2>

            <p className="mt-3 text-sm text-gray-400">
              {movie.overview}
            </p>

            <Link
              href={`/movie/${movie.id}`}
              className="mt-6 inline-block rounded-lg bg-[#FF1744] px-7 py-3 font-semibold"
            >
              Explore movie
            </Link>
          </div>
        ) : (
          <p className="text-white/50">
            No movie found. Try again.
          </p>
        )}

        <Link
          href="/surprise"
          className="mt-8 inline-block text-[#FF5264] hover:underline"
        >
          Surprise me again
        </Link>
      </div>
    </main>
  );
}
