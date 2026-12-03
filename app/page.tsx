"use client";

import { Navbar } from "@/components/navbar";
import HeroContent from "@/components/sections/Hero";
import dynamic from "next/dynamic";
import { FancyVeloraLoader } from "../three/components/scene-loader";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Footer } from "@/components/footer";
import { useGSAP } from "@gsap/react";
import {
  CameraControls,
  Environment,
  OrbitControls,
  PerspectiveCamera,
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
import { StoryContent } from "@/components/sections/Story";

const Scene = dynamic(() => import("@/three/canvas/scene"), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const [isLoaderDone, setIsLoaderDone] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setIsLoaderDone(true);
  }, []);
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useEffect(() => {
    const cam = cameraRef.current;
    if (!cam) return;

    // Create a context so React 18+ StrictMode cleans up animations cleanly
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        delay: 0.4, // Brief pause on the reflection before moving
        defaults: {
          duration: 2.6,
          ease: "power3.inOut",
        },
      });

      tl.to(cam.position, { z: 0.25 }, 0).to(cam.rotation, { x: 0 }, 0); // '0' runs both at the exact same time
    });

    return () => ctx.revert();
  }, [isLoaderDone]);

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
          stagger: 0.1,
          opacity: 1,
          y: 0,
          ease: "back.in",
        },
        0,
      );

      const ingredientsTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#ingredients",
          start: "top bottom", // Starts as soon as #story enters bottom of screen
          end: "+=800", // Finishes when #story reaches the top of screen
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
              ref={cameraRef}
              makeDefault
              far={1000}
              near={0.1}
              fov={28.719}
              position={[0, 0.08, -0.1]}
              rotation={[-0.4, 0, 0]}
            />
            <Environment
              files="hdri/cape_hill_2k.exr"
              environmentRotation={[0, 4.2, 0]}
              environmentIntensity={1}
            />
            <Lights />
            {/*<EffectsLayer />*/}
          </Suspense>
        </Canvas>
      </div>

      <Navbar />
      <main className="relative z-10 w-full pointer-events-none">
        <section id="hero" className="h-screen w-full text-black">
          <HeroContent shouldAnimate={isLoaderDone} />
        </section>

        <section
          id="story"
          className="h-screen w-full flex items-center px-12 md:px-24"
        >
          <StoryContent />
        </section>

        <section
          id="ingredients"
          className="h-screen w-full flex items-center justify-end px-12 md:px-24"
        >
          <StoryContent />
        </section>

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
