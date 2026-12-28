"use client";

import { useState } from "react";

const DEFAULT_SLIDES = [
  "Welcome to TEKRON 3.0! Explore live robotics, drones & hardware arenas.",
  "Press [M] anytime to open the World Map across all 8 servers.",
];

export function PixelGuideWidget({
  slides = DEFAULT_SLIDES,
  defaultOpen = true,
  flushBottom = false,
}: {
  slides?: string[];
  defaultOpen?: boolean;
  flushBottom?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [idx, setIdx] = useState(0);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`fixed ${flushBottom ? "bottom-3" : "bottom-20"} right-3 sm:right-4 z-30 flex items-center gap-2 mc-panel px-2.5 py-1.5 hover:border-lime-400 transition cursor-pointer`}
        title="Open Guide"
      >
        <img
          src="/guide-char.png"
          alt="Guide"
          className="h-8 w-8 object-cover object-top"
          style={{ imageRendering: "pixelated" }}
        />
        <span className="font-pixel text-[8px] text-lime-300">GUIDE</span>
      </button>
    );
  }

  return (
    <div
      className={`fixed ${flushBottom ? "bottom-0" : "bottom-16 sm:bottom-20"} right-2 sm:right-4 z-30 flex items-end gap-0 max-w-[360px] sm:max-w-[460px] pointer-events-none`}
    >
      {/* Minecraft-beveled Dialogue Box */}
      <div className="relative tk-dialogue-box mb-3 sm:mb-4 mr-[-6px] text-left flex-1 pointer-events-auto overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#55a630] via-[#70c945] to-[#55a630]" />
        <div className="p-3 sm:p-3.5">
          <div className="flex items-center justify-between border-b-2 border-[#121318] pb-1.5 mb-2">
            <span className="flex items-center gap-2 font-pixel text-[9px] text-lime-400">
              <span className="h-2 w-2 bg-lime-400 border border-black" />
              TEKRON GUIDE
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mc-stone-btn px-1.5 py-0.5 font-pixel text-[8px] text-slate-200 hover:text-white cursor-pointer"
              aria-label="Minimize guide"
            >
              ×
            </button>
          </div>
          <p className="font-terminal text-xs sm:text-sm text-slate-100 leading-snug min-h-[42px]">
            {slides[idx]}
          </p>
          <div className="mt-2.5 flex items-center justify-between">
            <span className="font-terminal text-[10px] text-amber-300">
              TIP {idx + 1} / {slides.length}
            </span>
            {slides.length > 1 && (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
                  className="mc-stone-btn px-2.5 py-1 font-pixel text-[9px] text-white cursor-pointer"
                >
                  &lt;
                </button>
                <button
                  type="button"
                  onClick={() => setIdx((i) => (i + 1) % slides.length)}
                  className="mc-stone-btn px-2.5 py-1 font-pixel text-[9px] text-white cursor-pointer"
                >
                  &gt;
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zero-background transparent pixel woman seated flush on bottom edge */}
      <img
        src="/guide-char.png"
        alt="Tekron 3.0 Guide"
        className="w-28 sm:w-40 h-auto object-contain object-bottom shrink-0 select-none pointer-events-none"
        style={{
          imageRendering: "pixelated",
          filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.72))",
        }}
      />
    </div>
  );
}
