"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, [data-cursor="interactive"]';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const [isHovering, setIsHovering] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Skip on touch / coarse-pointer devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const mouse = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    const LERP = 0.14;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      setIsVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      setIsHovering(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const animate = () => {
      ring.x += (mouse.x - ring.x) * LERP;
      ring.y += (mouse.y - ring.y) * LERP;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    document.documentElement.addEventListener("mouseenter", handleMouseEnter);

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.documentElement.removeEventListener("mouseleave", handleMouseLeave);
      document.documentElement.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, []);

  return (
    <>
      {/* Layer 1: Crisp Inner Dot (instant tracking) */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="custom-cursor pointer-events-none fixed top-0 left-0 z-[9999] mix-blend-difference will-change-transform"
        style={{ opacity: isVisible ? 1 : 0 }}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-transform duration-150 ease-out ${
            isHovering ? "h-2 w-2 scale-0" : "h-2 w-2 scale-100"
          }`}
        />
      </div>

      {/* Layer 2: Lagging Outer Ring (lerp tracking + hover morph) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="custom-cursor pointer-events-none fixed top-0 left-0 z-[9998] mix-blend-difference will-change-transform"
        style={{ opacity: isVisible ? 1 : 0 }}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full border border-white transition-all duration-200 ease-out ${
            isHovering
              ? "h-14 w-14 bg-white/90 border-transparent"
              : "h-9 w-9 bg-transparent"
          } ${isPressed ? "scale-90" : "scale-100"}`}
        />
      </div>
    </>
  );
}
