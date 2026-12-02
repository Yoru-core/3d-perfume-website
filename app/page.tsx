"use client";

import { Navbar } from "@/components/navbar";
import HeroContent from "@/components/sections/Hero";
import dynamic from "next/dynamic";
import { FancyVeloraLoader } from "../three/components/scene-loader";
import { Suspense, useCallback, useRef, useState } from "react";
import { Footer } from "@/components/footer";
import { useGSAP } from "@gsap/react";
import {
  Environment,
  PerspectiveCamera,
  Preload,
  Stats,
} from "@react-three/drei";
import EffectsLayer from "@/three/canvas/effects";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Canvas } from "@react-three/fiber";
import Lights from "@/three/canvas/lights";
import * as THREE from "three/webgpu";
import { scrollStore } from "@/store/scrollStore";
import { HERO_COLOR } from "@/store/sectionsColors";
import { BackgroundController } from "@/three/components/backgroundController";

const Scene = dynamic(() => import("@/three/canvas/scene"), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const [isLoaderDone, setIsLoaderDone] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setIsLoaderDone(true);
  }, []);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const storyTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#story",
          start: "top bottom", // Starts as soon as #story enters bottom of screen
          end: "top top", // Finishes when #story reaches the top of screen
          scrub: 1.2,
          onUpdate: (self) => {
            scrollStore.storyProgress = self.progress;
          },
        },
      });

      // Fade out Hero HTML & slide Story HTML in
      storyTl.to("#hero", { opacity: 0, y: -20, ease: "back.out" }, 0).fromTo(
        ".story-content",
        { opacity: 0, y: 1 },
        {
          // stagger: 0.1
          opacity: 1,
          y: 0,
          ease: "back.in",
        },
        0.2,
      );

      const ingredientsTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#ingredients",
          start: "top bottom", // Starts as soon as #story enters bottom of screen
          end: "top top", // Finishes when #story reaches the top of screen
          scrub: 1.2,
          onUpdate: (self) => {
            scrollStore.ingredientsProgress = self.progress;
          },
        },
      });

      ingredientsTl.to("ingredients-content", {
        opacity: 0,
        y: 20,
      });
    },
    { scope: containerRef },
  );
  // 87CEEB sky hex
  // 800020 burgndi hex
  return (
    <div
      className="relative min-h-screen w-full overflow-hidden"
      ref={containerRef}
    >
      <FancyVeloraLoader onComplete={handleLoaderComplete} />

      <div className="pointer-events-none fixed inset-0 z-0  h-screen w-full">
        <Canvas
          dpr={[1, 1.5]}
          gl={async (props: any) => {
            const renderer = new THREE.WebGPURenderer({
              ...props,
              antialias: true,
            });
            await renderer.init();
            return renderer;
          }}
        >
          <Stats />
          <Suspense fallback={null}>
            <color attach="background" args={[HERO_COLOR]} />
            <BackgroundController />
            <Scene />
            <fogExp2 attach="fog" args={[HERO_COLOR, 0.3]} />
            <PerspectiveCamera
              makeDefault
              far={1000}
              near={0.1}
              fov={28.719}
              position={[0, 0.08, 0.25]}
            />
            <Environment
              files="hdri/cape_hill_2k.exr"
              backgroundRotation={[0, -1.2, 0.2]}
              backgroundIntensity={2}
              environmentRotation={[0, 4.2, 0]}
              environmentIntensity={1}
            />
            <Lights />
            <EffectsLayer />
            {/*<Preload all />*/}
          </Suspense>
        </Canvas>
      </div>

      {/* Persistent 3D scene */}
      {/*className="pointer-events-none fixed inset-0 z-0"  */}
      {/* Website content */}
      <Navbar />
      <main className="relative z-10 w-full pointer-events-none">
        {/* Section 1: Hero */}
        <section id="hero" className="h-screen w-full text-black">
          <HeroContent shouldAnimate={isLoaderDone} />
        </section>

        {/* Section 2: Scent Story (Text on Left, 3D Bottle shifts Right) */}
        <section
          id="story"
          className="h-screen w-full flex items-center px-12 md:px-24"
        >
          <div className="story-content pointer-events-auto max-w-md space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-white/70">
              01 — The Story
            </p>
            <h2 className="font-serif text-4xl md:text-5xl text-white leading-tight">
              A memory bottled in crimson glass.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Inspired by twilight gardens after rain, Aurel blends dark
              blackcurrant with velvety jasmine petals and warm amber vanilla.
            </p>
          </div>
        </section>

        {/* Section 3: Ingredients */}
        <section
          id="ingredients"
          className="h-screen w-full flex items-center justify-end px-12 md:px-24"
        >
          <div className="ingredients-content pointer-events-auto max-w-md space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-white/70">
              01 — The Story
            </p>
            <h2 className="font-serif text-4xl md:text-5xl text-white leading-tight">
              A memory bottled in crimson glass.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Inspired by twilight gardens after rain, Aurel blends dark
              blackcurrant with velvety jasmine petals and warm amber vanilla.
            </p>{" "}
          </div>
        </section>

        {/* Section 4: Collection Grid (Solid curtain sliding up over 3D scene) */}
        <section
          id="collection"
          className="relative z-20 pointer-events-auto min-h-screen w-full bg-[#1a0b0e] text-white p-12"
        >
          <h2 className="font-serif text-4xl">Collection</h2>
        </section>
      </main>
      <Footer />
    </div>
  );
}
