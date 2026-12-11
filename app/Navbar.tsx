
"use client";

import { useEffect, useState } from "react";
import LogoutButton from "./LogoutButton";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");

    const update = () => {
      setIsMobile(media.matches);
      setMenuOpen(false);
    };

    update();
    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, []);

  const links = [
    { label: "Discover", href: "/#trending" },
    { label: "Mood Finder", href: "/mood" },
    { label: "Watchlist", href: "/watchlist" },
    { label: "Watched", href: "/watched" },
    { label: "My Lists", href: "/lists" },
    { label: "Profile", href: "/profile" },
  ];

  return (
    <header className="relative z-50 border-b border-white/[0.07]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-5 sm:px-8">
        <a href="/" className="shrink-0 text-3xl font-black tracking-[-0.08em]">
          MUVI<span className="text-[#ff263d]">.</span>
        </a>

        {!isMobile ? (
          <>
            <div className="w-48 shrink-0 lg:w-64">
              <SearchBar />
            </div>

            <nav className="flex items-center gap-5 text-sm text-white/55">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <LogoutButton />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="cursor-pointer rounded-lg border border-white/15 px-4 py-2 text-xl text-white"
            aria-label="Toggle navigation"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        )}
      </div>

      {isMobile && menuOpen && (
        <nav className="absolute left-0 right-0 top-full z-[100] border-b border-white/10 bg-[#101015] p-5 shadow-2xl">
          <div className="mb-5">
            <SearchBar />
          </div>

          <div className="flex flex-col gap-5">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm text-white/75 hover:text-[#ff5264]"
              >
                {link.label}
              </a>
            ))}

            <div className="border-t border-white/10 pt-4">
              <LogoutButton />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
