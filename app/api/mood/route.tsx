
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mood = searchParams.get("mood");
  const language = searchParams.get("language");

  if (!mood || !language) {
    return NextResponse.json({ results: [] });
  }

  const token = process.env.TMDB_ACCESS_TOKEN;

  const moodGenres: Record<string, string> = {
    Happy: "35",
    Sad: "18",
    Romantic: "10749",
    Thrilled: "53",
    Relaxed: "14",
    Thoughtful: "9648",
  };

  const genre = moodGenres[mood];

  if (!genre) {
    return NextResponse.json({ results: [] });
  }

  const params = new URLSearchParams({
    with_genres: genre,
    sort_by: "popularity.desc",
    "vote_count.gte": "50",
  });

  if (language === "Hindi") params.set("with_original_language", "hi");
  if (language === "English") params.set("with_original_language", "en");

  const response = await fetch(
    `https://api.themoviedb.org/3/discover/movie?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    return NextResponse.json({ error: "Movie fetch failed" }, { status: 500 });
  }

  const data = await response.json();
  return NextResponse.json(data);
}
