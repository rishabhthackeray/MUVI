
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { trackMovieActivity } from "@/lib/activity";

type RatingRow = {
  rating: number;
  user_id: string | null;
};

export default function Rating({ movieId }: { movieId: number }) {
  const [rating, setRating] = useState(0);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadRatings(currentUserId: string | null) {
    const { data, error } = await supabase
      .from("ratings")
      .select("rating, user_id")
      .eq("movie_id", movieId);

    if (error) {
      setError(error.message);
      return;
    }

    const values = (data || []) as RatingRow[];
    const numbers = values.map((item) => Number(item.rating));

    setCount(numbers.length);
    setAverage(
      numbers.length
        ? numbers.reduce((sum, value) => sum + value, 0) / numbers.length
        : 0
    );

    const ownRating = values.find(
      (item) => item.user_id === currentUserId
    );

    setRating(ownRating ? Number(ownRating.rating) : 0);
    setError("");
  }

  useEffect(() => {
    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setUserId(user?.id ?? null);
      await loadRatings(user?.id ?? null);
      setLoaded(true);
    }

    initialize();
  }, [movieId]);

  async function saveRating(value: number) {
    if (saving) return;

    if (!userId) {
      setError("Please login to rate this movie.");
      return;
    }

    setSaving(true);
    setError("");

    const { error } = await supabase
      .from("ratings")
      .upsert(
        {
          user_id: userId,
          movie_id: movieId,
          rating: value,
        },
        { onConflict: "user_id,movie_id" }
      );

    if (error) {
      setError(error.message);
    } else {
      setRating(value);
      await trackMovieActivity(movieId, "rating");
      await loadRatings(userId);
    }

    setSaving(false);
  }

  if (!loaded) return null;

  return (
    <div className="mt-8">
      <h3 className="mb-3 font-bold text-white">
        Rate this movie
      </h3>

      <div className="flex flex-wrap items-center gap-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
          <button
            key={value}
            type="button"
            disabled={saving || !userId}
            onClick={() => saveRating(value / 2)}
            aria-label={`Rate ${value / 2} stars`}
            style={{
              color: rating >= value / 2 ? "#FF1744" : "#777777",
              fontSize: "30px",
              lineHeight: "1",
              background: "transparent",
              border: "none",
              cursor: saving || !userId ? "default" : "pointer",
              padding: "2px",
              opacity: saving ? 0.6 : 1,
            }}
          >
            ★
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm text-white/50">
        {saving
          ? "Saving rating..."
          : !userId
          ? "Login to rate this movie."
          : rating > 0
          ? `Your rating: ${rating} / 5`
          : "Choose your rating"}
      </p>

      <div className="mt-5 border-t border-white/10 pt-4">
        <h3 className="font-bold text-white">
          MUVI Community Rating
        </h3>

        <p className="mt-2 text-[#ff5264]">
          ★ {count ? average.toFixed(1) : "—"} / 5
        </p>

        <p className="text-sm text-white/40">
          {count} community ratings
        </p>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
