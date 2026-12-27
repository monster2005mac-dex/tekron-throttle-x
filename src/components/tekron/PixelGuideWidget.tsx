"use client";

import { useState } from "react";

const DEFAULT_SLIDES = [
  "Welcome to TEKRON 3.0! Join us for cutting-edge robotics, drones & hardware battles.",
  "Use the EXPLORE button to enter the floating-island arena map.",
];

export function PixelGuideWidget({ slides = DEFAULT_SLIDES }: { slides?: string[] }) {
  const [open, setOpen] = useState(true);
  const [idx, setIdx] = useState(0);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-30 tk-brand-pill rounded-full px-3 py-1.5 font-pixel text-[9px] text-purple-200 hover:text-white cursor-pointer"
      >
        ? GUIDE
      </button>
    );
  }

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex items-end gap-2.5 max-w-[330px] sm:max-w-[390px]">
      <div className="tk-dialogue-box rounded-lg p-3 text-left flex-1">
        <div className="flex items-center justify-between border-b border-purple-500/35 pb-1.5 mb-2">
          <span className="font-pixel text-[9px] text-cyan-300">GUIDE_BOT</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="font-pixel text-[10px] text-violet-300 hover:text-white cursor-pointer"
            aria-label="Close guide"
          >
            ×
          </button>
        </div>
        <p className="font-terminal text-xs sm:text-sm text-violet-50 leading-snug min-h-[40px]">
          {slides[idx]}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-terminal text-[10px] text-violet-300">
            {idx + 1} / {slides.length}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
              className="rounded border border-purple-400/60 bg-purple-950/70 px-2 py-0.5 font-pixel text-[9px] text-white hover:bg-purple-800 cursor-pointer"
            >
              &lt;
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % slides.length)}
              className="rounded border border-purple-400/60 bg-purple-950/70 px-2 py-0.5 font-pixel text-[9px] text-white hover:bg-purple-800 cursor-pointer"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      <img
        src="/guide-char.jpg"
        alt="Tekron 3.0 Guide"
        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 border-purple-400/80 object-cover shadow-[0_0_20px_rgba(123,63,228,0.6)] tk-float shrink-0"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}
