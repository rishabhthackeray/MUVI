
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
};

type MovieList = {
  id: number;
  name: string;
};

export default function AddToList({ movie }: { movie: Movie }) {
  const [lists, setLists] = useState<MovieList[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadLists() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Login to add movies to your lists.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("custom_lists")
        .select("id, name")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) setMessage(error.message);
      else setLists(data || []);

      setLoading(false);
    }

    loadLists();
  }, []);

  async function addMovie() {
    if (!selected) return;

    setLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("custom_list_movies")
      .insert({
        list_id: Number(selected),
        movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
      });

    if (error?.code === "23505") {
      setMessage("Movie is already in this list.");
    } else if (error) {
      setMessage(error.message);
    } else {
      setMessage("Movie added to your list!");
    }

    setLoading(false);
  }

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-3">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          disabled={loading}
          className="rounded-lg border border-white/10 bg-[#15151c] px-4 py-3 text-white"
        >
          <option value="">
            {loading ? "Loading lists..." : "Choose a private list"}
          </option>

          {lists.map((list) => (
            <option key={list.id} value={list.id}>
              {list.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={addMovie}
          disabled={!selected || loading}
          className="rounded-lg border border-[#ff1744] px-5 py-3 font-bold text-[#ff5264] hover:bg-[#ff1744] hover:text-white disabled:opacity-40"
        >
          + Add to List
        </button>
      </div>

      {message && (
        <p className="mt-3 text-sm text-white/60">{message}</p>
      )}
    </div>
  );
}
