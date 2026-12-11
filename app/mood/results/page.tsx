export const instant = false;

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

export default async function MoodResults({ searchParams }: Props) {
  const { mood, language } = await searchParams;

  const params = new URLSearchParams({
    mood: mood || "",
    language: language || "Both",
  });

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/mood?${params}`,
    { cache: "no-store" }
  );

 const data = response.ok ? await response.json() : { results: [] };
  const movies: Movie[] = data.results || [];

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
