"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useTransform, useSpring, motion, useAnimationFrame } from "framer-motion";

const FRAME_COUNT = 240;

function pad(num: number, size: number) {
  let s = num + "";
  while (s.length < size) s = "0" + s;
  return s;
}

export default function Scrollytelling() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const currentIndex = useRef(0);
  const renderedIndex = useRef(-1);
  const renderDims = useRef({ drawWidth: 0, drawHeight: 0, offsetX: 0, offsetY: 0 });
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Add smooth spring physics to the scroll progress to remove mouse-wheel jitter
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Load images
  useEffect(() => {
    const loadedImages: HTMLImageElement[] = [];
    let loadedCount = 0;
    
    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = `/sequence/ezgif-frame-${pad(i, 3)}.jpg`;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === FRAME_COUNT) {
          setImages(loadedImages);
        }
      };
      loadedImages.push(img);
    }
  }, []);

  const calculateDimensions = () => {
    if (!canvasRef.current || !images[0]) return;
    const canvas = canvasRef.current;
    const img = images[0]; // Assuming all images are the same size
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth = canvas.width;
    let drawHeight = canvas.height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
    }

    renderDims.current = { drawWidth, drawHeight, offsetX, offsetY };
    renderedIndex.current = -1; // Force re-render
  };

  useEffect(() => {
    if (images.length === FRAME_COUNT) {
      calculateDimensions();
    }
  }, [images]);

  useEffect(() => {
    window.addEventListener("resize", calculateDimensions);
    return () => window.removeEventListener("resize", calculateDimensions);
  }, [images]);

  // Update target frame index without drawing
  useEffect(() => {
    const unsubscribe = smoothProgress.on("change", (latest) => {
      currentIndex.current = Math.floor(latest * (FRAME_COUNT - 1));
    });
    return () => unsubscribe();
  }, [smoothProgress]);

  // Main render loop tied to monitor refresh rate
  useAnimationFrame(() => {
    if (images.length !== FRAME_COUNT || !canvasRef.current) return;
    if (currentIndex.current === renderedIndex.current) return; // Skip if already rendered this frame

    const ctx = canvasRef.current.getContext("2d", { alpha: false }); // alpha: false optimizes rendering if background is fully opaque
    if (!ctx) return;

    const img = images[currentIndex.current];
    if (!img) return;

    const { drawWidth, drawHeight, offsetX, offsetY } = renderDims.current;
    
    // Fill background
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    
    // Draw frame
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    
    renderedIndex.current = currentIndex.current;
  });

  // Opacities & Transforms (using the smooth progress for text too)
  const opacityIntro = useTransform(smoothProgress, [0, 0.1, 0.15, 0.2], [1, 1, 0, 0]);
  const yIntro = useTransform(smoothProgress, [0.1, 0.15], [0, -50]);

  const opacityEngineering = useTransform(smoothProgress, [0.15, 0.2, 0.35, 0.4], [0, 1, 1, 0]);
  const yEngineering = useTransform(smoothProgress, [0.15, 0.2, 0.35, 0.4], [50, 0, 0, -50]);

  const opacityNoise = useTransform(smoothProgress, [0.4, 0.45, 0.6, 0.65], [0, 1, 1, 0]);
  const yNoise = useTransform(smoothProgress, [0.4, 0.45, 0.6, 0.65], [50, 0, 0, -50]);

  const opacitySound = useTransform(smoothProgress, [0.65, 0.7, 0.8, 0.85], [0, 1, 1, 0]);
  const ySound = useTransform(smoothProgress, [0.65, 0.7, 0.8, 0.85], [50, 0, 0, -50]);

  const opacityOutro = useTransform(smoothProgress, [0.85, 0.9, 1], [0, 1, 1]);
  const yOutro = useTransform(smoothProgress, [0.85, 0.9], [50, 0]);

  return (
    <div ref={containerRef} className="relative w-full h-[500vh] bg-[#050505]">
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden">
        {/* Subtle Background Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#0A1024]/40 via-[#050505]/80 to-[#050505] z-0"></div>
        
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-10"
        />

        {/* Text Overlays */}
        <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
          
          {/* Intro */}
          <motion.div 
            style={{ opacity: opacityIntro, y: yIntro }}
            className="absolute w-full flex flex-col items-center justify-center text-center px-6"
          >
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60">
              Sony WH‑1000XM6
            </h1>
            <p className="text-xl md:text-2xl text-white/90 font-medium mb-3">
              Silence, perfected.
            </p>
            <p className="text-md md:text-lg text-white/60 max-w-lg font-light">
              Flagship wireless noise cancelling, re‑engineered for a world that never stops.
            </p>
          </motion.div>

          {/* Engineering */}
          <motion.div 
            style={{ opacity: opacityEngineering, y: yEngineering }}
            className="absolute left-6 md:left-24 w-full max-w-md flex flex-col items-start text-left"
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 text-white/90 leading-tight">
              Precision-engineered<br />for silence.
            </h2>
            <div className="space-y-4 text-white/60 text-lg font-light leading-relaxed">
              <p>Custom drivers, sealed acoustic chambers, and optimized airflow deliver studio-grade clarity.</p>
              <p>Every component is tuned for balance, power, and comfort—hour after hour.</p>
            </div>
          </motion.div>

          {/* Noise Cancelling */}
          <motion.div 
            style={{ opacity: opacityNoise, y: yNoise }}
            className="absolute right-6 md:right-24 w-full max-w-md flex flex-col items-start text-left"
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 text-white/90 leading-tight">
              Adaptive noise<br />cancelling, redefined.
            </h2>
            <div className="space-y-4 text-white/60 text-lg font-light leading-relaxed">
              <p className="flex gap-4 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D6FF] mt-2.5 flex-shrink-0 shadow-[0_0_10px_#00D6FF]"></span>
                <span>Multi-microphone array listens in every direction.</span>
              </p>
              <p className="flex gap-4 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D6FF] mt-2.5 flex-shrink-0 shadow-[0_0_10px_#00D6FF]"></span>
                <span>Real-time noise analysis adjusts to your environment.</span>
              </p>
              <p className="flex gap-4 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D6FF] mt-2.5 flex-shrink-0 shadow-[0_0_10px_#00D6FF]"></span>
                <span>Your music stays pure—planes, trains, and crowds fade away.</span>
              </p>
            </div>
          </motion.div>

          {/* Sound */}
          <motion.div 
            style={{ opacity: opacitySound, y: ySound }}
            className="absolute left-6 md:left-24 w-full max-w-md flex flex-col items-start text-left"
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 text-white/90 leading-tight">
              Immersive,<br />lifelike sound.
            </h2>
            <div className="space-y-4 text-white/60 text-lg font-light leading-relaxed">
              <p>High-performance drivers unlock detail, depth, and texture in every track.</p>
              <p>AI-enhanced upscaling restores clarity to compressed audio, so every note feels alive.</p>
            </div>
          </motion.div>

          {/* Outro */}
          <motion.div 
            style={{ opacity: opacityOutro, y: yOutro }}
            className="absolute w-full flex flex-col items-center justify-center text-center px-6"
          >
            <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 leading-tight">
              Hear everything.<br />Feel nothing else.
            </h2>
            <p className="text-xl md:text-2xl text-white/60 font-medium mb-12">
              WH‑1000XM6. Designed for focus, crafted for comfort.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-6 pointer-events-auto">
              <button className="px-8 py-4 text-lg font-medium rounded-full bg-white text-black hover:bg-gray-200 hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                Experience WH‑1000XM6
              </button>
              <a href="#specs" className="text-lg font-medium text-white/60 hover:text-white transition-colors underline underline-offset-8">
                See full specs
              </a>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
