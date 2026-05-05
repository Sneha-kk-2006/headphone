"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";

interface NavbarProps {
  alwaysVisible?: boolean;
}

export default function Navbar({ alwaysVisible = false }: NavbarProps) {
  const { scrollY } = useScroll();
  
  // If alwaysVisible is true, these transforms will effectively be ignored in style 
  // because we'll just set static values.
  const scrollOpacity = useTransform(scrollY, [0, 50], [0, 1]);
  const scrollBackdropBlur = useTransform(scrollY, [0, 50], ["blur(0px)", "blur(12px)"]);
  const scrollBackgroundColor = useTransform(
    scrollY,
    [0, 50],
    ["rgba(5, 5, 5, 0)", "rgba(5, 5, 5, 0.75)"]
  );

  return (
    <motion.nav
      style={{ 
        opacity: alwaysVisible ? 1 : scrollOpacity, 
        backgroundColor: alwaysVisible ? "rgba(5, 5, 5, 0.75)" : scrollBackgroundColor, 
        backdropFilter: alwaysVisible ? "blur(12px)" : scrollBackdropBlur 
      }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 text-white/90 border-b border-white/5"
    >
      <Link href="/" className="text-xl font-medium tracking-tight hover:text-white transition-colors">
        WH‑1000XM6
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm font-medium">
        <Link href="/" className="hover:text-white transition-colors text-white/60">Overview</Link>
        <Link href="/technology" className="hover:text-white transition-colors text-white/60">Technology</Link>
        <Link href="/noise-cancelling" className="hover:text-white transition-colors text-white/60">Noise Cancelling</Link>
        <Link href="/specs" className="hover:text-white transition-colors text-white/60">Specs</Link>
      </div>
      <div>
        <button className="px-5 py-2 text-sm font-medium rounded-full bg-white/10 hover:bg-white/20 transition-all border border-white/10 relative overflow-hidden group">
          <span className="relative z-10 text-white shadow-sm">Experience WH‑1000XM6</span>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0050FF] to-[#00D6FF] opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
        </button>
      </div>
    </motion.nav>
  );
}
