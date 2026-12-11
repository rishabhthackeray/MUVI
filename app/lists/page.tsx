
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Movie = {
  movie_id: number;
  title: string;
  poster_path: string | null;
};

type MovieList = {
  id: number;
  name: string;
  movies: Movie[];
};

export default function ListsPage() {
  const [lists, setLists] = useState<MovieList[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadLists();
  }, []);

  async function loadLists() {
    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Please login to view your private lists.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("custom_lists")
      .select("id, name, custom_list_movies(movie_id, title, poster_path)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setLists(
        (data || []).map((list: any) => ({
          id: list.id,
          name: list.name,
          movies: list.custom_list_movies || [],
        }))
      );
    }

    setLoading(false);
  }

  async function createList() {
    if (!name.trim()) return;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please login first.");
      return;
    }

    const { error } = await supabase.from("custom_lists").insert({
      user_id: user.id,
      name: name.trim(),
    });

    if (error) {
      setMessage(error.message);
    } else {
      setName("");
      setMessage("");
      await loadLists();
    }
  }

  async function deleteList(id: number) {
    const { error } = await supabase
      .from("custom_lists")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setLists((previous) => previous.filter((list) => list.id !== id));
    }
  }

  async function removeMovie(listId: number, movieId: number) {
    const { error } = await supabase
      .from("custom_list_movies")
      .delete()
      .eq("list_id", listId)
      .eq("movie_id", movieId);

    if (error) {
      setMessage(error.message);
    } else {
      setLists((previous) =>
        previous.map((list) =>
          list.id === listId
            ? {
                ...list,
                movies: list.movies.filter(
                  (movie) => movie.movie_id !== movieId
                ),
              }
            : list
        )
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#08090d] px-6 py-10 text-white sm:px-12">
      <Link href="/" className="text-[#ff5264]">
        ← Back to MUVI
      </Link>

      <h1 className="mt-10 text-4xl font-black">My Private Lists</h1>
      <p className="mt-2 text-white/50">
        Your personal movie collections.
      </p>

      <div className="mt-8 flex max-w-xl gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && createList()}
          placeholder="e.g. Weekend Movies"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-[#ff5264]"
        />

        <button
          onClick={createList}
          className="rounded-lg bg-[#ff1744] px-5 py-3 font-bold"
        >
          Create
        </button>
      </div>

      {message && (
        <p className="mt-4 text-sm text-[#ff5264]">{message}</p>
      )}

      {loading ? (
        <p className="mt-10 text-white/50">Loading your lists...</p>
      ) : (
        <div className="mt-10 space-y-10">
          {lists.map((list) => (
            <section
              key={list.id}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">{list.name}</h2>
                  <p className="mt-1 text-sm text-white/50">
                    {list.movies.length} movies
                  </p>
                </div>

                <button
                  onClick={() => deleteList(list.id)}
                  className="text-sm text-[#ff5264] hover:text-white"
                >
                  Delete List
                </button>
              </div>

              {list.movies.length === 0 ? (
                <p className="mt-6 text-white/40">
                  No movies yet. Add movies from their detail pages!
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {list.movies.map((movie) => (
                    <div key={movie.movie_id}>
                      <Link href={`/movie/${movie.movie_id}`}>
                        {movie.poster_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                            alt={movie.title}
                            className="w-full rounded-lg transition hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex aspect-[2/3] items-center justify-center rounded-lg bg-white/10">
                            No Poster
                          </div>
                        )}
                        <h3 className="mt-2 font-semibold">
                          {movie.title}
                        </h3>
                      </Link>

                      <button
                        onClick={() =>
                          removeMovie(list.id, movie.movie_id)
                        }
                        className="mt-2 text-xs text-[#ff5264] hover:text-white"
                      >
                        Remove Movie
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {!loading && lists.length === 0 && !message && (
        <p className="mt-10 text-white/40">
          No lists yet. Create your first private list!
        </p>
      )}
    </main>
  );
}
