
"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function ViewTracker({ movieId }: { movieId: number }) {
  useEffect(() => {
    async function trackView() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) return;

      const key = `muvi_view_${data.user.id}_${movieId}`;

      if (sessionStorage.getItem(key)) return;

      const { error } = await supabase.from("user_activity").insert({
        user_id: data.user.id,
        movie_id: movieId,
        activity_type: "view",
      });

      if (!error) {
        sessionStorage.setItem(key, "1");
      }
    }

    trackView();
  }, [movieId]);

  return null;
}
