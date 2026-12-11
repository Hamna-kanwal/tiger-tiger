"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const SNOW_CHARS = ["\u2744", "\u2745"];

export default function Snowfall({
  endAtId,
  count = 55,
  color = "#8FC5ED",
  shadowColor = "rgba(78, 26, 81, 0.25)",
  activeMonths = [11],
  forceShow = false,
}) {
  const canvasRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const month = new Date().getMonth();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setEnabled((forceShow || activeMonths.includes(month)) && !reducedMotion);
  }, [forceShow, activeMonths]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const endElement = document.getElementById(endAtId);
    if (!canvas || !endElement) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const flakeSize = 24;
    const spritePadding = 12;
    const spriteDim = flakeSize + spritePadding * 2;

    const sprites = SNOW_CHARS.map((char) => {
      const offscreen = document.createElement("canvas");
      offscreen.width = spriteDim * dpr;
      offscreen.height = spriteDim * dpr;
      const oCtx = offscreen.getContext("2d");
      oCtx.scale(dpr, dpr);
      oCtx.fillStyle = color;
      oCtx.textAlign = "center";
      oCtx.textBaseline = "middle";
      oCtx.shadowColor = shadowColor;
      oCtx.shadowBlur = 3;
      oCtx.font = `${flakeSize}px sans-serif`;
      oCtx.fillText(char, spriteDim / 2, spriteDim / 2);
      return offscreen;
    });

    let width = 0;
    let height = 0;
    let flakes = [];
    let animationId = null;
    let lastTime = performance.now();

    const createFlake = (startAtTop = false) => ({
      x: Math.random() * (width || window.innerWidth),
      y: startAtTop ? -spriteDim : Math.random() * (height || window.innerHeight),
      spriteIndex: Math.floor(Math.random() * sprites.length),
      speedY: 40 + Math.random() * 60,
      opacity: 0.6 + Math.random() * 0.4,
    });

    const resize = () => {
      const rect = endElement.getBoundingClientRect();
      const newWidth = document.documentElement.clientWidth;
      const newHeight = Math.max(rect.bottom + window.scrollY, 0);
      if (newWidth === width && newHeight === height) return;

      const prevWidth = width;
      width = newWidth;
      height = newHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetTotal = window.innerWidth < 768 ? Math.floor(count / 2) : count;

      if (flakes.length === 0) {
        flakes = Array.from({ length: targetTotal }, () => createFlake(false));
      } else {
        if (prevWidth > 0) {
          const ratio = width / prevWidth;
          flakes.forEach((f) => {
            f.x *= ratio;
          });
        }
        while (flakes.length < targetTotal) {
          flakes.push(createFlake(false));
        }
        if (flakes.length > targetTotal) {
          flakes.length = targetTotal;
        }
      }
    };

    const draw = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;

        if (f.y > height + spriteDim) {
          f.y = -spriteDim;
          f.x = Math.random() * width;
          f.speedY = 40 + Math.random() * 60;
          f.opacity = 0.6 + Math.random() * 0.4;
        }

        ctx.globalAlpha = f.opacity;
        ctx.drawImage(
          sprites[f.spriteIndex],
          f.x - spriteDim / 2,
          f.y - spriteDim / 2,
          spriteDim,
          spriteDim
        );
      }

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (animationId !== null) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      } else if (animationId === null) {
        lastTime = performance.now();
        animationId = requestAnimationFrame(draw);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(endElement);
    resizeObserver.observe(document.body);

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);

    resize();
    lastTime = performance.now();
    animationId = requestAnimationFrame(draw);

    return () => {
      if (animationId !== null) cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [enabled, endAtId, count, color, shadowColor]);

  if (!enabled) return null;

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