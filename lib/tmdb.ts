
const TMDB_URL = "https://api.themoviedb.org/3";

const INDIA_REGION = "IN";

export type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  overview?: string;
};

async function fetchMovies(endpoint: string): Promise<Movie[]> {
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) {
    throw new Error("TMDB token missing in .env.local");
  }

  const response = await fetch(`${TMDB_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`TMDB request failed: ${endpoint}`);
  }

  const data = await response.json();
  return data.results || [];
}

function curateMovies(
  movies: Movie[],
  minRating = 6.2,
  minVotes = 100
): Movie[] {
  const qualityMovies = movies.filter(
    (movie) =>
      movie.vote_average >= minRating &&
      movie.vote_count >= minVotes &&
      movie.poster_path
  );

  if (qualityMovies.length >= 5) {
    return qualityMovies;
  }

  const relaxedMovies = movies.filter(
    (movie) =>
      movie.vote_average >= 5.8 &&
      movie.vote_count >= 30 &&
      movie.poster_path
  );

  return relaxedMovies.length >= 5
    ? relaxedMovies
    : movies.filter((movie) => movie.poster_path);
}

// Global trending, without restricting original language.
// India is the target audience, not the catalogue boundary.
export async function getTrendingMovies(): Promise<Movie[]> {
  const movies = await fetchMovies("/trending/movie/week");

  return curateMovies(movies, 6.2, 100)
    .sort((a, b) => b.popularity - a.popularity);
}

// Keep existing homepage import working.
export function getCommunityTrendingMovies(): Promise<Movie[]> {
  return getTrendingMovies();
}

// Movies currently playing in Indian theatres.
// TMDB's region parameter does not restrict original language.
export async function getRecentlyAddedMovies(): Promise<Movie[]> {
  const movies = await fetchMovies(
    `/movie/now_playing?region=${INDIA_REGION}`
  );

  return curateMovies(movies, 5.8, 30)
    .sort((a, b) =>
      b.release_date.localeCompare(a.release_date)
    );
}

// Broader global discovery, with India as the release-market preference.
// No original-language filter: Hollywood and international films remain eligible.
export async function getCuratedDiscoveryMovies(): Promise<Movie[]> {
  const movies = await fetchMovies(
    `/discover/movie?include_adult=false&include_video=false&region=${INDIA_REGION}&sort_by=popularity.desc&vote_count.gte=150&vote_average.gte=6.5&page=1`
  );

  return curateMovies(movies, 6.5, 150)
    .sort((a, b) => {
      const scoreA =
        a.vote_average * Math.log10(a.vote_count + 1);
      const scoreB =
        b.vote_average * Math.log10(b.vote_count + 1);

      return scoreB - scoreA;
    });
}
