
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
};

export default function WatchlistButton({ movie }: { movie: Movie }) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadWatchlist() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Login to save movies to your Watchlist.");
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("watchlist")
        .select("id")
        .eq("user_id", user.id)
        .eq("movie_id", movie.id)
        .maybeSingle();

      if (error) setMessage(error.message);
      else setSaved(!!data);

      setLoading(false);
    }

    loadWatchlist();
  }, [movie.id]);

  async function toggleWatchlist() {
    if (!userId || loading) return;

    setLoading(true);
    setMessage("");

    if (saved) {
      const { error } = await supabase
        .from("watchlist")
        .delete()
        .eq("user_id", userId)
        .eq("movie_id", movie.id);

      if (error) {
        setMessage(error.message);
      } else {
        setSaved(false);
      }
    } else {
      const { error } = await supabase.from("watchlist").insert({
        user_id: userId,
        movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setSaved(true);

        const { error: activityError } = await supabase
          .from("user_activity")
          .insert({
            user_id: userId,
            movie_id: movie.id,
            activity_type: "watchlist",
          });

        if (activityError) {
          console.error("Watchlist tracking failed:", activityError);
        }
      }
    }

    setLoading(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggleWatchlist}
        disabled={loading || !userId}
        className="rounded-lg bg-[#ff263d] px-5 py-3 font-bold transition hover:bg-[#d91d32] disabled:opacity-50"
      >
        {loading
          ? "Loading..."
          : saved
          ? "✓ Added to Watchlist"
          : "+ Watchlist"}
      </button>

      {message && (
        <p className="mt-2 text-sm text-white/60">{message}</p>
      )}
    </div>
  );
}
