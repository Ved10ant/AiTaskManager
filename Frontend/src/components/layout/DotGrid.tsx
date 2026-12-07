import React, { useEffect, useRef } from "react";

export interface DotGridProps {
  baseColor?: string;
  activeColor?: string;
  shape?: "circle" | "square";
  dotSize?: number;
  gap?: number;
  proximity?: number;
  strength?: number;
  bounce?: number;
  tension?: number;
  returnDuration?: number;
  shockRadius?: number;
  shockStrength?: number;
  swell?: number;
  stretch?: number;
  glow?: number;
  fade?: number;
  intro?: boolean;
  className?: string;
}

interface Dot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  energy: number;
  introDelay: number;
}

const parseHex = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [58, 52, 70];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const DotGrid: React.FC<DotGridProps> = ({
  baseColor = "#241f2dff",
  activeColor = "#fcceceff",
  shape = "circle",
  dotSize = 1,
  gap = 2,
  proximity = 10,
  strength = 0.4,
  bounce = 0.2,
  tension = 0.2,
  returnDuration = 1.35,
  shockRadius = 260,
  shockStrength = 3.5,
  swell = 0.25,
  stretch = 0.25,
  glow = 2.95,
  fade = 0,
  intro = true,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseRgb = parseHex(baseColor);
    const activeRgb = parseHex(activeColor);

    let width = 0;
    let height = 0;
    let dots: Dot[] = [];
    let rafId = 0;
    const startTime = performance.now();

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const buildGrid = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const step = Math.max(4, dotSize + gap);
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const offsetX = (width - (cols - 1) * step) / 2;
      const offsetY = (height - (rows - 1) * step) / 2;
      const centerX = width / 2;
      const centerY = height / 2;

      dots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ox = offsetX + c * step;
          const oy = offsetY + r * step;
          const distFromCenter = Math.hypot(ox - centerX, oy - centerY);
          dots.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            energy: 0,
            introDelay: intro ? distFromCenter * 0.45 : 0,
          });
        }
      }
    };

    buildGrid();

    const resizeObserver = new ResizeObserver(() => {
      buildGrid();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.active) {
        pointer.vx = nx - pointer.x;
        pointer.vy = ny - pointer.y;
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = nx >= 0 && ny >= 0 && nx <= rect.width && ny <= rect.height;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (cx < 0 || cy < 0 || cx > rect.width || cy > rect.height) return;

      for (const d of dots) {
        const dx = d.x - cx;
        const dy = d.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < shockRadius) {
          const falloff = 1 - dist / shockRadius;
          const force = falloff * falloff * shockStrength * 14;
          d.vx += (dx / dist) * force;
          d.vy += (dy / dist) * force;
          d.energy = Math.min(1, d.energy + falloff * 0.9);
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("click", handleClick);

    const springK = Math.max(0.02, tension * 0.35);
    const damping = Math.min(0.94, Math.max(0.72, 0.92 - bounce * 0.12 - (1 / Math.max(0.5, returnDuration)) * 0.04));
    const speedFactor = Math.max(0.2, strength);

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      const pSpeed = Math.hypot(pointer.vx, pointer.vy);
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      for (const d of dots) {
        let introAlpha = 1;
        if (intro) {
          const t = (elapsed - d.introDelay) / 420;
          if (t <= 0) {
            continue;
          }
          introAlpha = Math.min(1, t);
        }

        if (pointer.active) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < proximity && dist > 0.001) {
            const influence = 1 - dist / proximity;
            const push = influence * speedFactor * 2.4 + Math.min(pSpeed, 30) * influence * 0.12 * speedFactor;
            d.vx += (dx / dist) * push + pointer.vx * influence * 0.14 * speedFactor;
            d.vy += (dy / dist) * push + pointer.vy * influence * 0.14 * speedFactor;
            d.energy = Math.max(d.energy, influence);
          }
        }

        // Spring back to origin
        d.vx += (d.ox - d.x) * springK;
        d.vy += (d.oy - d.y) * springK;
        d.vx *= damping;
        d.vy *= damping;
        d.x += d.vx;
        d.y += d.vy;

        const disp = Math.hypot(d.x - d.ox, d.y - d.oy);
        const targetEnergy = Math.min(1, disp / 18);
        d.energy = Math.max(d.energy * 0.92, targetEnergy);

        const mix = Math.min(1, d.energy * (0.4 + glow * 0.6));
        const r = Math.round(lerp(baseRgb[0], activeRgb[0], mix));
        const g = Math.round(lerp(baseRgb[1], activeRgb[1], mix));
        const b = Math.round(lerp(baseRgb[2], activeRgb[2], mix));

        let alpha = introAlpha;
        if (fade > 0) {
          const edgeDist = Math.min(d.ox, width - d.ox, d.oy, height - d.oy);
          const fadeZone = Math.min(width, height) * 0.25 * fade;
          if (fadeZone > 0) {
            alpha *= Math.min(1, edgeDist / fadeZone);
          }
        }

        const radius = (dotSize / 2) * (1 + d.energy * swell * 1.6);
        const vel = Math.hypot(d.vx, d.vy);
        const stretchScale = 1 + Math.min(1.5, vel * 0.08 * stretch * 4);

        ctx.save();
        ctx.translate(d.x, d.y);
        if (vel > 0.2 && stretch > 0) {
          ctx.rotate(Math.atan2(d.vy, d.vx));
          ctx.scale(stretchScale, 1 / Math.sqrt(stretchScale));
        }

        if (mix > 0.15 && glow > 0) {
          ctx.shadowColor = `rgba(${activeRgb[0]}, ${activeRgb[1]}, ${activeRgb[2]}, ${mix * glow * 0.7})`;
          ctx.shadowBlur = 8 * glow * mix;
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        if (shape === "square") {
          ctx.rect(-radius, -radius, radius * 2, radius * 2);
        } else {
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("click", handleClick);
    };
  }, [
    baseColor,
    activeColor,
    shape,
    dotSize,
    gap,
    proximity,
    strength,
    bounce,
    tension,
    returnDuration,
    shockRadius,
    shockStrength,
    swell,
    stretch,
    glow,
    fade,
    intro,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full pointer-events-none ${className}`}
    />
  );
};

export default DotGrid;
