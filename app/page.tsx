// app/page.tsx
"use client";

import dynamic from "next/dynamic";
// import { Search, ShoppingBag, ChevronRight } from 'lucide-react'

const Scene = dynamic(() => import("@/three/canvas/scene"), { ssr: false });
export default function HomePage() {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden">
      {/* 1. FIXED 3D BACKGROUND LAYER */}
      <div className="fixed inset-0 z-0">
        <Scene />
      </div>

      {/* 2. TOP NAVIGATION BAR */}
      <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-8 py-7 md:px-16 pointer-events-none">
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-3 pointer-events-auto">
          <span className="font-serif text-3xl font-light tracking-tighter">
            V
          </span>
          <span className="font-sans text-sm tracking-[0.35em] font-medium uppercase">
            Velora
          </span>
        </a>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-10 font-sans text-[11px] tracking-[0.22em] uppercase text-white pointer-events-auto">
          <a
            href="#home"
            className="hover:text-[#1c1917] font-medium hover:border-b border-[#1c1917] pb-1"
          >
            Home
          </a>
          <a
            href="#collection"
            className="hover:text-[#1c1917] hover:border-b transition-colors"
          >
            Collection
          </a>
          <a
            href="#about"
            className="hover:text-[#1c1917] hover:border-b transition-colors"
          >
            About
          </a>
          <a
            href="#journal"
            className="hover:text-[#1c1917] hover:border-b transition-colors"
          >
            Journal
          </a>
          <a
            href="#contact"
            className="hover:text-[#1c1917] hover:border-b transition-colors"
          >
            Contact
          </a>
        </nav>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-6 pointer-events-auto text-[#1c1917]/85">
          <button
            aria-label="Search"
            className="hover:text-black transition-colors"
          >
            {/* <Search className="w-[18px] h-[18px] stroke-[1.4]" /> */}
            <svg
              fill="white"
              width="20px"
              height="20px"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M21.71,20.29,18,16.61A9,9,0,1,0,16.61,18l3.68,3.68a1,1,0,0,0,1.42,0A1,1,0,0,0,21.71,20.29ZM11,18a7,7,0,1,1,7-7A7,7,0,0,1,11,18Z" />
            </svg>
          </button>
          <button
            aria-label="Shopping Bag"
            className="hover:text-black transition-colors"
          >
            {/* <ShoppingBag className="w-[18px] h-[18px] stroke-[1.4]" /> */}
            <svg
              width="20px"
              height="20px"
              viewBox="0 0 15 15"
              fill="white"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M2.40114 6.38957L1.9042 6.33435L2.40114 6.38957ZM1.62336 13.3896L2.1203 13.4448L1.62336 13.3896ZM13.3766 13.3896L12.8797 13.4448L13.3766 13.3896ZM12.5988 6.38957L13.0958 6.33435L12.5988 6.38957ZM1.9042 6.33435L1.12642 13.3344L2.1203 13.4448L2.89808 6.44478L1.9042 6.33435ZM2.61724 15H12.3827V14H2.61724V15ZM13.8735 13.3344L13.0958 6.33435L12.1019 6.44478L12.8797 13.4448L13.8735 13.3344ZM11.6049 5H3.39502V6H11.6049V5ZM13.0958 6.33435C13.0114 5.5747 12.3693 5 11.6049 5V6C11.8597 6 12.0737 6.19157 12.1019 6.44478L13.0958 6.33435ZM12.3827 15C13.2767 15 13.9723 14.2229 13.8735 13.3344L12.8797 13.4448C12.9126 13.741 12.6807 14 12.3827 14V15ZM1.12642 13.3344C1.02769 14.2229 1.72323 15 2.61724 15V14C2.31924 14 2.08739 13.741 2.1203 13.4448L1.12642 13.3344ZM2.89808 6.44478C2.92622 6.19157 3.14025 6 3.39502 6V5C2.6307 5 1.9886 5.5747 1.9042 6.33435L2.89808 6.44478ZM4.99998 4V3.5H3.99998V4H4.99998ZM9.99998 3.5V4H11V3.5H9.99998ZM7.49998 1C8.88069 1 9.99998 2.11929 9.99998 3.5H11C11 1.567 9.43298 0 7.49998 0V1ZM4.99998 3.5C4.99998 2.11929 6.11927 1 7.49998 1V0C5.56698 0 3.99998 1.567 3.99998 3.5H4.99998Z" />
            </svg>
          </button>
        </div>
      </header>

      {/* 3. HERO SECTION (100VH) */}

      {/* Next Scroll Sections Go Below Here */}
      <section
        id="collection"
        className="relative z-10 min-h-screen pointer-events-none"
      >
        {/* Section 02 content */}
      </section>
    </main>
  );
}
