
const TMDB_URL = "https://api.themoviedb.org/3";

async function fetchMovies(endpoint: string) {
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) throw new Error("TMDB token missing in .env.local");

  const response = await fetch(`${TMDB_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!response.ok) throw new Error("TMDB request failed");

  const data = await response.json();
  return data.results;
}

export function getTrendingMovies() {
  return fetchMovies("/trending/movie/week");
}

export function getRecentlyAddedMovies() {
  return fetchMovies("/movie/now_playing");
}
