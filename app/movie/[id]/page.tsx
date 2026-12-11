
export const instant = false;

import Link from "next/link";
import WatchlistButton from "./WatchlistButton";
import WatchedButton from "./WatchedButton";
import Rating from "./rating/Rating";
import Reviews from "./Reviews";
import AddToList from "./AddToList";
import ViewTracker from "./ViewTracker";

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = process.env.TMDB_ACCESS_TOKEN;

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        accept: "application/json",
      },
      next: { revalidate: 3600 },
    }
  );

  if (!response.ok) {
    return (
      <main className="min-h-screen bg-[#08090d] p-10 text-white">
        Movie not found.
      </main>
    );
  }

  const movie = await response.json();

  return (
    <main className="min-h-screen bg-[#08090d] p-6 text-white sm:p-12">
      <ViewTracker movieId={movie.id} />
      <Link href="/" className="text-[#ff5264]">
        ← Back to MUVI
      </Link>

      <div className="mx-auto mt-12 grid max-w-5xl gap-10 md:grid-cols-[300px_1fr]">
        {movie.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            className="w-full rounded-xl"
          />
        )}

        <div>
          <p className="text-sm text-[#ff5264]">
            MUVI / MOVIE DETAILS
          </p>

          <h1 className="mt-4 text-4xl font-black">
            {movie.title}
          </h1>

          <p className="mt-3 text-white/50">
            {movie.release_date?.slice(0, 4)}
          </p>

          <p className="mt-6 leading-8 text-white/70">
            {movie.overview || "No synopsis available."}
          </p>

          <p className="mt-6 text-[#ff5264]">
            ★ {movie.vote_average?.toFixed(1)} / 10
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <WatchlistButton movie={movie} />
            <WatchedButton movie={movie} />
          </div>

          <AddToList movie={movie} />
          <Rating movieId={movie.id} />
        </div>
      </div>

      <Reviews movieId={movie.id} />
    </main>
  );
}
