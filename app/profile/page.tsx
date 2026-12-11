
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Navbar from "../Navbar";

export default function ProfilePage() {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [watched, setWatched] = useState(0);
  const [watchlist, setWatchlist] = useState(0);
  const [reviews, setReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/login";
      return;
    }

    setUserId(user.id);
    setEmail(user.email || "");

    const [
      profileResult,
      watchedResult,
      watchlistResult,
      reviewsResult,
    ] = await Promise.all([
      supabase.from("profiles").select("username").eq("id", user.id).maybeSingle(),
      supabase.from("watched").select("*", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("watchlist").select("*", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("reviews").select("*", { count: "exact", head: true }).eq("user_id", user.id),
    ]);

    if (profileResult.data) {
      setUsername(profileResult.data.username);
      setNewUsername(profileResult.data.username);
    }

    setWatched(watchedResult.count || 0);
    setWatchlist(watchlistResult.count || 0);
    setReviews(reviewsResult.count || 0);
    setLoading(false);
  }

  async function saveUsername() {
    const cleanUsername = newUsername.trim();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
      setMessage("Username must be 3–20 characters using letters, numbers or underscores.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { data, error: saveError } = await supabase.rpc("change_username", {
      new_username: cleanUsername,
    });

    if (saveError) {
      setMessage(saveError.message);
    } else {
      setUsername(data);
      setNewUsername(data);
      setMessage("Username saved successfully!");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#08090D] p-10 text-white">
        Loading profile...
      </main>
    );
  }

  const hasProfile = Boolean(username);

  return (
    <main className="min-h-screen bg-[#08090D] text-white">
      <Navbar />

      <section className="mx-auto max-w-4xl px-5 py-14">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[#ff263d]">
          Your account
        </p>

        <div className="mb-10 flex items-center gap-5">
  <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#ff263d] bg-[#ff263d]/10 text-3xl font-bold text-[#ff263d]">
    {username ? username.charAt(0).toUpperCase() : "M"}
  </div>

  <div>
    <h1 className="text-3xl font-bold">
      {username ? `@${username}` : "Welcome to MUVI"}
    </h1>
    <p className="mt-1 text-sm text-white/45">{email}</p>
    <p className="mt-2 text-xs text-[#ff5264]">MUVI MEMBER</p>
  </div>
</div>

        <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="mb-5 text-xl font-semibold">Profile details</h2>

          <p className="mb-2 text-sm text-white/45">Email</p>
          <p className="mb-6">{email}</p>

          <label className="mb-2 block text-sm text-white/45">
            Username
          </label>

          <input
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder="Choose your username"
            maxLength={20}
            className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 outline-none focus:border-[#ff263d]"
          />

          <p className="mt-2 text-xs text-white/40">
            3–20 characters. Letters, numbers and underscores only.
          </p>

          <button
            onClick={saveUsername}
            disabled={saving}
            className="mt-5 rounded-xl bg-[#ff263d] px-6 py-3 font-semibold transition hover:bg-[#e01835] disabled:opacity-50"
          >
            {saving ? "Saving..." : hasProfile ? "Update username" : "Create profile"}
          </button>

          {message && (
            <p className="mt-4 text-sm text-white/70">{message}</p>
          )}
        </div>

        <h2 className="mb-5 text-xl font-semibold">Your movie activity</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Movies Watched", value: watched },
            { label: "Watchlist", value: watchlist },
            { label: "Reviews Written", value: reviews },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <p className="text-3xl font-bold text-[#ff263d]">
                {item.value}
              </p>
              <p className="mt-2 text-sm text-white/50">{item.label}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
