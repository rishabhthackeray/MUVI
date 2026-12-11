
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function LogoutButton() {
  const [email, setEmail] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
      setLoaded(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setEmail(session?.user.email ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (!error) {
      router.push("/login");
      router.refresh();
    }
  }

  if (!loaded) return null;

  return email ? (
    <div className="flex items-center gap-3">
      <span className="hidden text-xs text-white/60 sm:block">
        {email}
      </span>
      <button
        onClick={handleLogout}
        className="rounded-full border border-white/15 px-5 py-2 text-xs font-semibold text-white transition hover:border-[#ff263d] hover:text-[#ff5264]"
      >
        Logout
      </button>
    </div>
  ) : (
    <a
      href="/login"
      className="rounded-full border border-white/15 px-5 py-2 text-xs font-semibold transition hover:border-[#ff263d] hover:text-[#ff5264]"
    >
      Sign in
    </a>
  );
}
