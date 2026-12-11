
"use client";

import { useState } from "react";
import { trackMoodActivity } from "@/lib/activity";

const moods = [
  "Happy",
  "Sad",
  "Romantic",
  "Thrilled",
  "Relaxed",
  "Thoughtful",
];

const languages = ["Hindi", "English", "Both"];

export default function MoodFinder() {
  const [mood, setMood] = useState("");
  const [language, setLanguage] = useState("Both");
  const [loading, setLoading] = useState(false);

  async function findMovies() {
    if (!mood || loading) return;

    setLoading(true);

    await trackMoodActivity(mood, language);

    window.location.href =
      `/mood/results?mood=${encodeURIComponent(mood)}&language=${language}`;
  }

  return (
    <main className="min-h-screen bg-[#08090D] px-5 py-20 text-white">
      <div className="mx-auto max-w-3xl">
        <a href="/" className="text-sm text-white/50 hover:text-white">
          ← Back to MUVI
        </a>

        <p className="mt-16 text-sm font-semibold uppercase tracking-[0.3em] text-[#FF1744]">
          MUVI Mood Finder
        </p>

        <h1 className="mt-5 text-4xl font-bold uppercase sm:text-6xl">
          What’s your mood?
        </h1>

        <p className="mt-4 text-white/50">
          Tell us how you feel. We’ll find your next movie.
        </p>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {moods.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMood(item)}
              className={`rounded-xl border p-5 text-left font-bold uppercase tracking-wide transition ${
                mood === item
                  ? "border-[#FF1744] bg-[#FF1744]/10"
                  : "border-white/10 bg-white/[0.03] hover:border-white/30"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <h2 className="mt-12 text-xl font-semibold uppercase">
          Choose language
        </h2>

        <div className="mt-4 flex flex-wrap gap-3">
          {languages.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setLanguage(item)}
              className={`rounded-full border px-6 py-3 font-bold uppercase tracking-wide ${
                language === item
                  ? "border-[#FF1744] bg-[#FF1744] text-white"
                  : "border-white/15 text-white/60"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={!mood || loading}
          onClick={findMovies}
          className="mt-12 w-full rounded-xl bg-[#FF1744] py-4 font-bold uppercase tracking-wider transition hover:bg-[#e5123b] disabled:cursor-not-allowed disabled:opacity-30"
        >
          {loading ? "Finding movies..." : "Find my movies →"}
        </button>
      </div>
    </main>
  );
}
