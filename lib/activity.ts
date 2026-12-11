
import { supabase } from "@/lib/supabase";

export async function trackMovieActivity(
  movieId: number,
  activityType:
    | "search"
    | "view"
    | "watchlist"
    | "watched"
    | "rating"
    | "review"
) {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from("user_activity").insert({
      user_id: user.id,
      movie_id: movieId,
      activity_type: activityType,
    });

    if (error) {
      console.error("Activity tracking failed:", error);
    }
  } catch (error) {
    console.error("Activity tracking failed:", error);
  }
}

export async function trackMoodActivity(
  mood: string,
  language: string
) {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("user_mood_activity")
      .insert({
        user_id: user.id,
        mood,
        language,
      });

    if (error) {
      console.error("Mood tracking failed:", error);
    }
  } catch (error) {
    console.error("Mood tracking failed:", error);
  }
}
