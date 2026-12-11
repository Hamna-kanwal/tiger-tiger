"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const SNOW_CHARS = ["\u2744", "\u2745", "\u2746"];

/**
 * Snowfall overlay that covers the page from the very top (navbar)
 * down to the bottom of the element with id = endAtId.
 */
export default function Snowfall({
  endAtId,
  count = 55,
  color = "#B8D9F5",
  shadowColor = "rgba(78, 26, 81, 0.25)",
  activeMonths = [11],
  forceShow = false,
}) {
  const canvasRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  // Decide on the client to avoid hydration mismatch
  useEffect(() => {
    const month = new Date().getMonth();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setEnabled((forceShow || activeMonths.includes(month)) && !reducedMotion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceShow]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const endElement = document.getElementById(endAtId);
    if (!canvas || !endElement) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let flakes = [];
    let animationId = null;
    let isVisible = true;

    const createFlake = (startAtTop = false) => {
      const isChar = Math.random() > 0.45;
      const size = isChar ? 10 + Math.random() * 14 : 2 + Math.random() * 3;
      return {
        x: Math.random() * width,
        y: startAtTop ? -20 : Math.random() * height,
        size,
        isChar,
        char: SNOW_CHARS[Math.floor(Math.random() * SNOW_CHARS.length)],
        speedY: 0.4 + Math.random() * 1.1,
        speedX: -0.3 + Math.random() * 0.6,
        swing: Math.random() * Math.PI * 2,
        swingSpeed: 0.005 + Math.random() * 0.015,
        opacity: 0.6 + Math.random() * 0.4,
      };
    };

    // Canvas covers from the top of the page to the bottom of the end element
    const resize = () => {
      const rect = endElement.getBoundingClientRect();
      const newWidth = document.documentElement.clientWidth;
      const newHeight = Math.max(rect.bottom + window.scrollY, 0);
      if (newWidth === width && newHeight === height) return;

      width = newWidth;
      height = newHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const total = window.innerWidth < 768 ? Math.floor(count / 2) : count;
      flakes = Array.from({ length: total }, () => createFlake());
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = shadowColor;
      ctx.shadowBlur = 3;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swing += f.swingSpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.swing) * 0.5;

        if (f.y > height + 20 || f.x < -20 || f.x > width + 20) {
          flakes[i] = createFlake(true);
          continue;
        }

        ctx.globalAlpha = f.opacity;
        if (f.isChar) {
          ctx.font = `${f.size}px sans-serif`;
          ctx.fillText(f.char, f.x, f.y);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(draw);
    };

    const play = () => {
      if (animationId === null && isVisible && !document.hidden) {
        animationId = requestAnimationFrame(draw);
      }
    };

    const pause = () => {
      if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    };

    const handleVisibility = () => (document.hidden ? pause() : play());

    // Pause when the snow area is scrolled out of view
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        play();
      } else {
        pause();
      }
    });
    intersectionObserver.observe(canvas);

    // Recalculate when slider images/video load or layout changes
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(endElement);
    resizeObserver.observe(document.body);

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);

    resize();
    play();

    return () => {
      pause();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [enabled, endAtId, count, color, shadowColor]);

  if (!enabled) return null;

  // Rendered directly in <body> so header and slider share one continuous canvas
  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 60,
      }}
    />,
    document.body
  );
}