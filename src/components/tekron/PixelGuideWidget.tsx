"use client";

import { useState } from "react";

const DEFAULT_SLIDES = [
  "Welcome to TEKRON 3.0! Explore live robotics, drones & hardware arenas.",
  "Press [M] anytime to open the Biome World Map across all 8 servers.",
];

export function PixelGuideWidget({
  slides = DEFAULT_SLIDES,
  defaultOpen = true,
}: {
  slides?: string[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [idx, setIdx] = useState(0);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-30 mc-stone-btn px-3 py-1.5 font-pixel text-[9px] text-lime-300 hover:text-white cursor-pointer"
      >
        ? GUIDE
      </button>
    );
  }

  return (
    <div className="fixed bottom-16 right-3 sm:bottom-20 sm:right-5 z-30 flex items-end gap-1.5 max-w-[340px] sm:max-w-[430px] pointer-events-none">
      <div className="tk-dialogue-box p-3.5 text-left flex-1 pointer-events-auto">
        <div className="flex items-center justify-between border-b-2 border-[#121318] pb-1.5 mb-2">
          <span className="font-pixel text-[9px] text-lime-400">GUIDE_BOT</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="font-pixel text-[10px] text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close guide"
          >
            ×
          </button>
        </div>
        <p className="font-terminal text-xs sm:text-sm text-slate-100 leading-snug min-h-[40px]">
          {slides[idx]}
        </p>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="font-terminal text-[10px] text-amber-300">
            {idx + 1} / {slides.length}
          </span>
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
        </div>
      </div>

      {/* Zero-background transparent pixel-art guide sprite */}
      <img
        src="/guide-char.png"
        alt="Tekron 3.0 Guide"
        className="w-24 sm:w-32 h-auto object-contain tk-float shrink-0 select-none pointer-events-none"
        style={{
          imageRendering: "pixelated",
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.65))",
        }}
      />
    </div>
  );
}
