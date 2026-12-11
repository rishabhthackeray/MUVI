
export const instant = false;

import { connection } from "next/server";
import Navbar from "./Navbar";
import Intro from "./Intro";
import {
  getCommunityTrendingMovies,
  getRecentlyAddedMovies,
  type Movie,
} from "../lib/tmdb";

function MovieCard({
  movie,
  index,
}: {
  movie: Movie;
  index: number;
}) {
  const year = movie.release_date
    ? movie.release_date.slice(0, 4)
    : "N/A";

  return (
    <a
      href={`/movie/${movie.id}`}
      className="movie-card group block min-w-0"
    >
      <div className="poster relative aspect-[2/3] overflow-hidden rounded-xl border border-white/[0.08] bg-[#17171d]">
        {movie.poster_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/30">
            No poster
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        <span className="absolute left-3 top-3 text-[9px] font-bold tracking-widest text-white/70">
          MUVI / {index}
        </span>

        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-xl font-normal leading-tight text-white sm:text-2xl">
            {movie.title}
          </h3>
          <p className="mt-2 text-xs text-white/60">{year}</p>
        </div>
      </div>

      <div className="flex items-start justify-between gap-2 pt-3">
        <h3 className="truncate text-sm font-bold uppercase text-white transition group-hover:text-[#ff5264]">
          {movie.title}
        </h3>
        <span className="shrink-0 text-xs font-semibold text-[#ff5264]">
          ★ {movie.vote_average > 0
            ? (movie.vote_average / 2).toFixed(1)
            : "NEW"}
        </span>
      </div>
    </a>
  );
}

export default async function Home() {
  await connection();

  const [trending, recent]: [Movie[], Movie[]] =
    await Promise.all([
      getCommunityTrendingMovies(),
      getRecentlyAddedMovies(),
    ]);

  const movieOfDay =
    trending.length > 0
      ? trending[
          Math.floor(Date.now() / 86400000) % trending.length
        ]
      : null;

  return (
    <>
      <Intro />

      <main className="min-h-screen overflow-hidden bg-[#08090d] text-[#f5f5f5]">
        <Navbar />

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <section className="grid items-center gap-8 py-12 md:grid-cols-[1.1fr_0.9fr] md:py-28">
            <div>
              <p className="mb-6 flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-[#ff5264]">
                <span className="h-px w-8 bg-[#ff263d]" />
                YOUR NEXT FILM STARTS HERE
              </p>

              <h1 className="max-w-xl text-6xl font-normal leading-[0.92] tracking-[-0.035em] sm:text-8xl lg:text-9xl">
                TOO MANY
                <br />
                MOVIES.
                <span className="mt-2 block text-[#ff263d]">
                  ONE MOOD.
                </span>
              </h1>

              <p className="mt-7 max-w-md text-sm leading-7 text-white/45 sm:text-base">
                Discover films worth your time. Find your next favourite, keep track of what you watch.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href="/mood"
                  className="rounded-lg bg-[#ff263d] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(255,38,61,0.22)] transition hover:bg-[#e91e35]"
                >
                  FIND MY NEXT MOVIE ↗
                </a>

                <a
                  href="#trending"
                  className="rounded-lg border border-white/15 px-6 py-3.5 text-sm font-bold text-white/75 transition hover:border-white/40 hover:text-white"
                >
                  EXPLORE MOVIES
                </a>

                <a
                  href="/surprise"
                  className="rounded-lg border border-[#ff263d]/50 px-6 py-3.5 text-sm font-bold text-[#ff5264] transition hover:bg-[#ff263d] hover:text-white"
                >
                  SURPRISE ME
                </a>
              </div>
            </div>

            <div className="relative mx-auto mt-8 w-full max-w-md md:mt-0">
              <div className="absolute -inset-8 rounded-full bg-[#ff263d]/[0.08] blur-3xl" />

              {movieOfDay ? (
                <a
                  href={`/movie/${movieOfDay.id}`}
                  className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-[#15151b] p-3"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#101116]">
                    {movieOfDay.poster_path && (
                      <img
                        src={`https://image.tmdb.org/t/p/w780${movieOfDay.poster_path}`}
                        alt={movieOfDay.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/20" />

                    <div className="absolute inset-0 flex flex-col justify-between p-7">
                      <div className="flex justify-between text-[9px] font-bold tracking-[0.25em] text-white/70">
                        <span>MUVI PRESENTS</span>
                        <span>01 / 01</span>
                      </div>

                      <div>
                        <p className="mb-3 text-[10px] font-bold tracking-[0.3em] text-[#ff5264]">
                          MOVIE OF THE DAY
                        </p>

                        <h2 className="max-w-xs text-4xl font-normal leading-[0.95] sm:text-5xl">
                          {movieOfDay.title}
                        </h2>

                        <p className="mt-4 text-xs text-white/70">
                          {movieOfDay.release_date?.slice(0, 4) || "N/A"}
                          {"  "}·{"  "}
                          ★ {movieOfDay.vote_average > 0
                            ? (movieOfDay.vote_average / 2).toFixed(1)
                            : "NEW"} / 5
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-2 pb-1 pt-4">
                    <div>
                      <p className="text-sm font-bold uppercase">
                        Movie of the Day
                      </p>
                      <p className="mt-1 text-[10px] text-white/40">
                        Chosen by the MUVI community
                      </p>
                    </div>
                    <span className="text-xs text-[#ff5264]">
                      01 MOVIE ↗
                    </span>
                  </div>
                </a>
              ) : (
                <div className="rounded-2xl border border-white/10 p-8 text-white/50">
                  Movie unavailable right now.
                </div>
              )}
            </div>
          </section>

          <section
            id="trending"
            className="border-t border-white/[0.07] py-16"
          >
            <div className="mb-9 flex items-end justify-between">
              <div>
                <p className="mb-2 text-[10px] font-bold tracking-[0.25em] text-[#ff5264]">
                  COMMUNITY PICKS
                </p>
                <h2 className="text-3xl font-normal sm:text-4xl">
                  TRENDING MOVIES<span className="text-[#ff263d]">.</span>
                </h2>
              </div>
              <span className="text-[10px] tracking-widest text-white/35">
                MUVI COMMUNITY
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
              {trending.slice(0, 5).map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} index={i + 1} />
              ))}
            </div>
          </section>

          <section className="border-t border-white/[0.07] py-16">
            <div className="mb-9">
              <p className="mb-2 text-[10px] font-bold tracking-[0.25em] text-[#ff5264]">
                FRESH FINDS
              </p>
              <h2 className="text-3xl font-normal sm:text-4xl">
                RECENTLY ADDED<span className="text-[#ff263d]">.</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
              {recent.slice(0, 5).map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} index={i + 6} />
              ))}
            </div>
          </section>

          <section className="mb-16 overflow-hidden rounded-2xl border border-[#ff263d]/20 bg-[radial-gradient(ellipse_at_90%_50%,rgba(255,38,61,0.12),transparent_55%),#111116] px-6 py-12 sm:px-10 sm:py-14">
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#ff5264]">
              CAN'T DECIDE?
            </p>

            <div className="mt-4 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-4xl font-normal tracking-tight sm:text-5xl">
                  LET YOUR MOOD CHOOSE.
                </h2>
                <p className="mt-3 text-sm text-white/45">
                  A few questions. Your next movie.
                </p>
              </div>

              <a
                href="/mood"
                className="shrink-0 rounded-lg border border-[#ff263d]/60 px-6 py-3 text-sm font-bold text-[#ff5264] transition hover:bg-[#ff263d] hover:text-white"
              >
                TRY MOOD FINDER ↗
              </a>
            </div>
          </section>

          <footer className="flex flex-col justify-between gap-3 border-t border-white/[0.07] py-8 text-xs text-white/35 sm:flex-row">
            <span className="text-xl font-normal tracking-[-0.07em] text-white">
              MUVI<span className="text-[#ff263d]">.</span>
            </span>
            <span>DISCOVER. TRACK. REVIEW.</span>
            <span>© 2026 MUVI</span>
          </footer>
        </div>
      </main>
    </>
  );
}
