
"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function signUp() {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signUp({ email, password });
      setMessage(error ? error.message : "Account created! Check your email.");
    } catch {
      setMessage("Something went wrong. Check your Supabase connection.");
    } finally {
      setLoading(false);
    }
  }

  async function signIn() {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage(error.message);
    } else {
  router.push("/");
}
    } catch {
      setMessage("Something went wrong. Check your Supabase connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08090D] flex items-center justify-center px-5">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8">
        <h1 className="text-4xl font-black text-white">
          MUVI<span className="text-[#FF1744]">.</span>
        </h1>

        <p className="mt-2 text-white/50">Your movie journey starts here.</p>

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-8 w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white outline-none"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-4 w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white outline-none"
        />

        <button
          type="button"
          onClick={signIn}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-[#FF1744] p-3 font-bold text-white disabled:opacity-50"
        >
          Login
        </button>

        <button
          type="button"
          onClick={signUp}
          disabled={loading}
          className="mt-3 w-full rounded-lg border border-white/20 p-3 font-semibold text-white disabled:opacity-50"
        >
          Create Account
        </button>

        {message && (
          <p className="mt-5 text-center text-sm text-white/70">{message}</p>
        )}
      </div>
    </main>
  );
}
