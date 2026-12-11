import { supabase } from "./supabase";

const TMDB_URL = "https://api.themoviedb.org/3";

export type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
};

async function fetchMovies(endpoint: string) {
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) throw new Error("TMDB token missing");

  const response = await fetch(`${TMDB_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!response.ok) throw new Error("TMDB request failed");

  const data = await response.json();
  return data.results as Movie[];
}

export function getTrendingMovies() {
  return fetchMovies("/trending/movie/week");
}

export function getRecentlyAddedMovies() {
  return fetchMovies("/movie/now_playing");
}

export async function getCommunityTrendingMovies(): Promise<Movie[]> {
  try {
    const { data, error } = await supabase.rpc(
      "get_community_recommendations"
    );

    if (error) throw error;

    if (!data || data.length === 0) {
      return getTrendingMovies();
    }

    const token = process.env.TMDB_ACCESS_TOKEN;

    if (!token) throw new Error("TMDB token missing");

    const movies = await Promise.all(
      data.slice(0, 30).map(async (item: { movie_id: number }) => {
        try {
          const response = await fetch(
            `${TMDB_URL}/movie/${item.movie_id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                accept: "application/json",
              },
              next: { revalidate: 3600 },
            }
          );

          if (!response.ok) return null;

          return (await response.json()) as Movie;
        } catch {
          return null;
        }
      })
    );

    const validMovies = movies.filter(
      (movie): movie is Movie => movie !== null
    );

    return validMovies.length > 0
      ? validMovies
      : getTrendingMovies();
  } catch (error) {
    console.error("Community recommendations failed:", error);
    return getTrendingMovies();
  }
}