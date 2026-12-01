import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";
interface FancyVeloraLoaderProps {
  onComplete?: () => void;
}

export function FancyVeloraLoader({ onComplete }: FancyVeloraLoaderProps) {
  const { progress } = useProgress();
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [unmount, setUnmount] = useState(false);

  // Smoothly interpolate progress numbers so it never jumps abruptly
  useEffect(() => {
    let raf: number;
    const animate = () => {
      setDisplayProgress((prev) => {
        const diff = progress - prev;
        if (Math.abs(diff) < 0.2) return progress;
        return prev + diff * 0.08;
      });
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  // Trigger dramatic exit sequence at 100%
  useEffect(() => {
    if (Math.round(displayProgress) >= 100 && progress === 100) {
      const doneTimer = setTimeout(() => setIsDone(true), 400);
      const unmountTimer = setTimeout(() => setUnmount(true), 1600);
      setTimeout(() => onComplete?.(), 1600);
      return () => {
        clearTimeout(doneTimer);
        clearTimeout(unmountTimer);
      };
    }
  }, [displayProgress, progress]);

  if (unmount) return null;

  const pct = Math.min(100, Math.round(displayProgress));

  return (
    <div
      className={`bg-black fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-all duration-1000 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        isDone
          ? "pointer-events-none opacity-0 scale-105"
          : "opacity-100 scale-100"
      }`}
      style={{
        background:
          "bg-black radial-gradient(circle at 50% 45%, #d68c8c 0%, #c87c7c 55%, #a85d5d 100%)",
      }}
    >
      {/* Subtle Ambient Light Glow behind Bottle */}
      <div
        className="absolute h-80 w-80 rounded-full bg-white/15 blur-3xl transition-transform duration-1000"
        style={{ transform: `scale(${0.8 + (pct / 100) * 0.4})` }}
      />

      {/* Concentric Water Ripples */}
      <div className="pointer-events-none absolute flex items-center justify-center">
        <div className="h-56 w-56 animate-ping rounded-full border border-white/15 [animation-duration:3.5s]" />
        <div className="absolute h-80 w-80 animate-ping rounded-full border border-white/10 [animation-duration:4.5s] [animation-delay:1s]" />
      </div>

      {/* Center Editorial Lockup */}
      <div
        className={`relative z-10 flex flex-col items-center transition-all duration-700 ${
          isDone ? "-translate-y-4 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        {/* Top Tagline */}
        <span className="mb-6 text-[9px] font-light tracking-[0.45em] text-white/75 uppercase">
          Haute Parfumerie
        </span>

        {/* Studded Bottle SVG Silhouette with Liquid Fill */}
        <div className="relative mb-8 h-32 w-20">
          <svg
            viewBox="0 0 80 130"
            className="h-full w-full drop-shadow-[0_10px_25px_rgba(120,40,40,0.35)]"
            fill="none"
          >
            <defs>
              {/* Clip path matching bottle body */}
              <clipPath id="bottle-clip">
                <rect x="16" y="44" width="48" height="76" rx="10" />
              </clipPath>

              {/* Shimmer gradient for liquid */}
              <linearGradient id="liquid-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                <stop offset="50%" stopColor="rgba(255,225,225,0.25)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.45)" />
              </linearGradient>
            </defs>

            {/* Cap */}
            <rect
              x="29"
              y="10"
              width="22"
              height="18"
              rx="2"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="1"
              fill="rgba(255,255,255,0.1)"
            />
            {/* Neck */}
            <path
              d="M32 28 H48 L52 44 H28 Z"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="1"
              fill="rgba(255,255,255,0.05)"
            />

            {/* Rising Perfume Liquid inside Body */}
            <g clipPath="url(#bottle-clip)">
              <rect
                x="16"
                y={120 - (76 * pct) / 100}
                width="48"
                height={(76 * pct) / 100}
                fill="url(#liquid-grad)"
                className="transition-all duration-150 ease-out"
              />
              {/* Liquid Surface Meniscus Line */}
              <line
                x1="16"
                y1={120 - (76 * pct) / 100}
                x2="64"
                y2={120 - (76 * pct) / 100}
                stroke="rgba(255,255,255,0.9)"
                strokeWidth="1"
              />
            </g>

            {/* Glass Bottle Outer Frame */}
            <rect
              x="16"
              y="44"
              width="48"
              height="76"
              rx="10"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="1.2"
            />

            {/* Subtle Studded Grid Accent Lines */}
            <line
              x1="32"
              y1="45"
              x2="32"
              y2="119"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.75"
            />
            <line
              x1="48"
              y1="45"
              x2="48"
              y2="119"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.75"
            />
            <line
              x1="17"
              y1="70"
              x2="63"
              y2="70"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.75"
            />
            <line
              x1="17"
              y1="95"
              x2="63"
              y2="95"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.75"
            />

            {/* Center Label Plaque */}
            <rect
              x="22"
              y="72"
              width="36"
              height="20"
              rx="1"
              fill="#0a0a0a"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth="0.75"
            />
          </svg>
        </div>

        {/* Brand Wordmark */}
        <h1 className="text-lg font-light tracking-[0.5em] text-white uppercase pl-[0.5em]">
          Velora
        </h1>

        {/* Hairline Divider & Tabular Counter */}
        <div className="mt-5 flex items-center gap-4">
          <div className="h-px w-12 bg-white/30" />
          <span className="font-mono text-[11px] font-light tracking-[0.3em] text-white/90">
            {String(pct).padStart(3, "0")}%
          </span>
          <div className="h-px w-12 bg-white/30" />
        </div>
      </div>
    </div>
  );
}
