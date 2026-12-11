
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { trackMovieActivity } from "@/lib/activity";

type Review = {
  id: number;
  user_id: string;
  username: string;
  review_text: string;
  helpful: number;
  created_at: string;
};

export default function Reviews({ movieId }: { movieId: number }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [username, setUsername] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [votedIds, setVotedIds] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    async function loadReviews() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setUserId(user?.id ?? null);

      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("movie_id", movieId)
        .order("created_at", { ascending: false });

      if (error) {
        setMessage(error.message);
      } else {
        setReviews(data || []);
      }

      if (user) {
        const { data: votes, error: voteError } = await supabase
          .from("review_helpful_votes")
          .select("review_id")
          .eq("user_id", user.id);

        if (voteError) {
          setMessage(voteError.message);
        } else {
          setVotedIds((votes || []).map((vote) => vote.review_id));
        }
      }

      setLoading(false);
    }

    loadReviews();
  }, [movieId]);

  async function addReview() {
    if (posting) return;

    if (!userId) {
      setMessage("Please login to post a review.");
      return;
    }

    if (!username.trim() || !reviewText.trim()) return;

    setPosting(true);
    setMessage("");

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        user_id: userId,
        movie_id: movieId,
        username: username.trim(),
        review_text: reviewText.trim().slice(0, 200),
      })
      .select()
      .single();

    if (error) {
      setMessage(error.message);
    } else {
      setReviews((previous) => [data, ...previous]);
      setReviewText("");
      setMessage("Review posted!");
      await trackMovieActivity(movieId, "review");
    }

    setPosting(false);
  }

  async function editReview(review: Review) {
    const updatedText = prompt("Edit your review:", review.review_text);

    if (!updatedText?.trim()) return;

    const { data, error } = await supabase
      .from("reviews")
      .update({ review_text: updatedText.trim().slice(0, 200) })
      .eq("id", review.id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      setMessage(error.message);
    } else {
      setReviews((previous) =>
        previous.map((item) => item.id === review.id ? data : item)
      );
    }
  }

  async function deleteReview(id: number) {
    if (!confirm("Delete this review?")) return;

    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
    } else {
      setReviews((previous) => previous.filter((item) => item.id !== id));
      setVotedIds((previous) => previous.filter((voteId) => voteId !== id));
    }
  }

  async function markHelpful(id: number) {
    if (!userId) {
      setMessage("Please login to vote helpful.");
      return;
    }

    const { data, error } = await supabase.rpc(
      "toggle_review_helpful",
      { p_review_id: id }
    );

    if (error) {
      setMessage(error.message);
      return;
    }

    setReviews((previous) =>
      previous.map((review) =>
        review.id === id ? { ...review, helpful: data } : review
      )
    );

    setVotedIds((previous) =>
      previous.includes(id)
        ? previous.filter((voteId) => voteId !== id)
        : [...previous, id]
    );

    setMessage("");
  }

  return (
    <section className="mt-14 border-t border-white/10 pt-10">
      <h2 className="text-2xl font-bold">Community Reviews.</h2>

      <p className="mt-2 text-sm text-white/50">
        Share your thoughts about this movie.
      </p>

      <div className="mt-6 space-y-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Your username"
          maxLength={30}
          className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-[#ff263d]"
        />

        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Write a one-sentence review..."
          maxLength={200}
          rows={2}
          className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-[#ff263d]"
        />

        <button
          type="button"
          onClick={addReview}
          disabled={posting || !username.trim() || !reviewText.trim()}
          className="rounded-lg bg-[#ff263d] px-6 py-3 font-bold disabled:opacity-40"
        >
          {posting ? "Posting..." : "Post review"}
        </button>
      </div>

      {message && (
        <p className="mt-3 text-sm text-white/60">{message}</p>
      )}

      <div className="mt-10 space-y-5">
        {loading ? (
          <p className="text-sm text-white/40">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-white/40">
            No reviews yet. Be the first!
          </p>
        ) : (
          reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
            >
              <p className="font-bold text-[#ff5264]">
                @{review.username}
              </p>

              <p className="mt-3 text-sm leading-6 text-white/80">
                {review.review_text}
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/40">
                <button
                  type="button"
                  onClick={() => markHelpful(review.id)}
                  className={votedIds.includes(review.id) ? "text-[#ff5264]" : ""}
                >
                  {votedIds.includes(review.id) ? "✓ Helpful" : "Helpful"} ({review.helpful})
                </button>

                {userId === review.user_id && (
                  <>
                    <button onClick={() => editReview(review)}>
                      Edit
                    </button>
                    <button onClick={() => deleteReview(review.id)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
