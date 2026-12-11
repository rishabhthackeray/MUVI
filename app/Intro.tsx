
"use client";

import { useEffect, useState } from "react";

export default function Intro() {
  const [visible, setVisible] = useState(true);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setClosing(true);

      setTimeout(() => {
        setVisible(false);
      }, 700);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex min-h-screen flex-col justify-between bg-[#08090D] px-6 py-8 text-white transition-opacity duration-700 sm:px-12 sm:py-10 ${
        closing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <style jsx>{`
        @keyframes reveal {
          from {
            opacity: 0;
            transform: translateY(45px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes line {
          from {
            width: 0;
          }
          to {
            width: 100%;
          }
        }

        .reveal {
          animation: reveal 1s cubic-bezier(.2,.8,.2,1) both;
        }

        .line {
          animation: line 1.2s ease-out .5s both;
        }
      `}</style>

      <div className="flex items-center justify-between">
        <a href="/" className="text-3xl font-black tracking-[-0.09em]">
          MUVI<span className="text-[#ff263d]">.</span>
        </a>

        <span className="text-[10px] font-bold tracking-[0.3em] text-white/40">
          THE WORLD OF CINEMA
        </span>
      </div>

      <div className="my-16">
        <p className="reveal mb-8 text-xs font-bold tracking-[0.35em] text-[#ff5264]">
          YOUR NEXT FILM STARTS HERE
        </p>

        <h1 className="reveal text-5xl font-black uppercase leading-[0.92] tracking-[-0.06em] sm:text-7xl md:text-8xl lg:text-[110px]">
          Too many
          <br />
          movies.
          <br />
          <span className="text-[#ff263d]">One mood.</span>
        </h1>

        <div className="line mt-10 h-[2px] bg-[#ff263d]" />

        <p className="reveal mt-7 max-w-md text-sm leading-7 text-white/45 sm:text-base">
          Discover films worth your time. Find your next favourite.
          Your movie journey starts here.
        </p>
      </div>

      <div className="flex items-center justify-end">
        <span className="text-[10px] tracking-[0.25em] text-white/30">
          DISCOVER. TRACK. REVIEW.
        </span>
      </div>
    </div>
  );
}
