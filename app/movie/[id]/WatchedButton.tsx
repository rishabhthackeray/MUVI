
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { trackMovieActivity } from "@/lib/activity";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
};

export default function WatchedButton({ movie }: { movie: Movie }) {
  const [watched, setWatched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadWatched() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Login to save watched movies.");
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("watched")
        .select("id")
        .eq("user_id", user.id)
        .eq("movie_id", movie.id)
        .maybeSingle();

      if (error) setMessage(error.message);
      else setWatched(!!data);

      setLoading(false);
    }

    loadWatched();
  }, [movie.id]);

  async function toggleWatched() {
    if (!userId || loading) return;

    setLoading(true);
    setMessage("");

    if (watched) {
      const { error } = await supabase
        .from("watched")
        .delete()
        .eq("user_id", userId)
        .eq("movie_id", movie.id);

      if (error) {
        setMessage(error.message);
      } else {
        setWatched(false);
      }
    } else {
      const { error } = await supabase.from("watched").insert({
        user_id: userId,
        movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setWatched(true);
        await trackMovieActivity(movie.id, "watched");
      }
    }

    setLoading(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggleWatched}
        disabled={loading || !userId}
        className="rounded-lg border border-white/20 px-5 py-3 font-bold transition hover:border-[#ff263d] disabled:opacity-50"
      >
        {loading
          ? "Loading..."
          : watched
          ? "✓ Watched"
          : "Mark as Watched"}
      </button>

      {message && (
        <p className="mt-2 text-sm text-white/60">{message}</p>
      )}
    </div>
  );
}
