"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
export default function HeroContent({
  shouldAnimate,
}: {
  shouldAnimate: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!shouldAnimate) return;
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.fromTo(
        ".hero-eyebrow",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8 },
      )
        .fromTo(
          ".hero-title",
          { opacity: 0, y: 45 },
          { opacity: 1, y: 0, duration: 1.1 },
          "-=0.45",
        )
        .fromTo(
          ".hero-description",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8 },
          "-=0.55",
        )
        .fromTo(
          ".hero-button",
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.7 },
          "-=0.4",
        )
        .fromTo(
          ".animate-scroll-line",
          { yPercent: -100 },
          {
            yPercent: 250,
            duration: 1.6,
            ease: "power1.inOut",
            repeat: -1,
          },
        )
        .fromTo("separator-line", { opacity: 0, duration: 0.7 }, { opacity: 1 })
        .fromTo(
          "bottom-text",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8 },
        );
    },
    { scope: container, dependencies: [shouldAnimate] },
  );
  // 87CEEB sky hex
  // 800020 burgndi hex
  return (
    <section
      ref={container}
      className=" pointer-events-none relative flex min-h-screen w-full items-center justify-between px-[7%] text-white text-shadow-lg"
    >
      {/* Left content */}
      <div
        className="absolute top-1/10 left-1/6 xl:left-[7%] xl:top-1/3
        xl:-translate-y-1/2 max-w-[440px]
       "
      >
        <p
          className="text-center xl:text-left  hero-eyebrow mb-6 text-[10px] tracking-[0.3em]
            opacity-0"
        >
          THE ART OF FRAGRANCE — 01
        </p>

        <h1
          className="hero-title xl:font-(--font-cormorant)
          text-4xl text-center font-bold
          xl:text-left
          xl:text-[clamp(3.5rem,5.5vw,4.3rem)]
          xl:leading-[1.2] xl:tracking-[-0.04em]
          opacity-0"
        >
          <span className="block italic">Leave a little</span>

          <span className="block">wonder behind.</span>
        </h1>

        <p
          className="hero-description mt-7 max-w-[300px]
          text-[14px] leading-6 tracking-wide
         opacity-0 hidden xl:block"
        >
          A fragrance that lingers beyond the moment. Discover a world of
          elegance, emotion and unforgettable sensations.
        </p>

        {/*<a
          href="#collection"
          className="hero-button pointer-events-auto mt-9
            inline-flex items-center gap-8 rounded-full
       px-6 py-3
            text-[10px] tracking-[0.16em]
            opacity-0 transition-all duration-300
            hover:text-[#9e6069]
            border border-[#542D39]
              bg-[#542D39] text-[#FFF0E8]
              hover:bg-[#793F4B]"
        >
          DISCOVER THE SCENT
          <span>↗</span>
        </a>*/}
      </div>

      {/*Right Side*/}

      <div
        className="absolute right-[7%] top-1/2
          hidden -translate-y-1/2
          max-w-[210px]  bottom-text"
      >
        <p className="mb-5 text-[9px] tracking-[0.25em] hero-eyebrow">
          FRAGRANCE Nº 001
        </p>

        <div className="mb-5 h-px w-full bg-white separator-line" />

        <h2
          className="font-(--font-cormorant)
          text-4xl italic leading-tight hero-title"
        >
          Born to be
          <br />
          remembered.
        </h2>

        <div className="mt-8 hero-description">
          <p className="mb-3 text-[12px] tracking-[0.2em] text-li">
            THE NOTES:
          </p>

          <p className="text-xs leading-6 ">
            Blackcurrant
            <br />
            Jasmine
            <br />
            Vanilla
          </p>
        </div>

        <div className="mt-6 h-px w-full bg-white separator-line" />

        <div
          className="hero-description mt-4 flex justify-between
          text-[10px] tracking-widest "
        >
          <span>EAU DE PARFUM</span>
          <span>50 ML</span>
        </div>
      </div>
      <div
        className="pointer-events-auto absolute bottom-10
           left-1/2 -translate-x-1/2
           flex flex-col items-center gap-3
            transition-opacity
           hover:opacity-60"
      >
        <span className="text-[9px] tracking-[0.3em]">SCROLL TO EXPLORE</span>
        <span className="relative h-10 w-px overflow-hidden bg-white/30">
          <span
            className=" h-4
            bg-[#FFF0E8] animate-scroll-line"
          />
        </span>
      </div>
      {/* Bottom editorial detail */}
    </section>
  );
}
