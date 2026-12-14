import {useEffect, useRef, useState} from 'react';
import {BIRTHDAY_CONFIG} from '../../config/birthday.config';

interface HologramCanvasProps {
  celebrationActive: boolean;
}

interface HoloParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  isViolet: boolean;
  phase: number;
}

export function HologramCanvas({celebrationActive}: HologramCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFallbackMode(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = 420;
    const height = 540;
    canvas.width = width;
    canvas.height = height;

    let loadedImg: HTMLImageElement | null = null;
    let isDisposed = false;
    let rafId = 0;

    const img = new Image();
    img.src = BIRTHDAY_CONFIG.recipient.hologramImage;
    img.onload = () => {
      if (!isDisposed) {
        loadedImg = img;
      }
    };
    img.onerror = () => {
      if (!isDisposed) setFallbackMode(true);
    };

    const particles: HoloParticle[] = Array.from({length: 110}, (_, i) => ({
      x: 60 + Math.random() * 300,
      y: 45 + Math.random() * 440,
      vy: -(0.35 + Math.random() * 0.9),
      vx: (Math.random() - 0.5) * 0.22,
      size: 0.9 + Math.random() * 1.8,
      alpha: 0.25 + Math.random() * 0.7,
      isViolet: i % 5 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const startTime = performance.now();

    const renderFrame = (now: number) => {
      if (isDisposed) return;
      const t = (now - startTime) * 0.001;
      const intensity = celebrationActive ? 1.2 : 1.0;

      ctx.clearRect(0, 0, width, height);

      if (loadedImg) {
        const scale = Math.max(width / loadedImg.naturalWidth, height / loadedImg.naturalHeight);
        const drawW = loadedImg.naturalWidth * scale;
        const drawH = loadedImg.naturalHeight * scale;
        const drawX = (width - drawW) / 2;
        const drawY = (height - drawH) / 2;

        // Subtle optical projection flicker
        const flicker = 0.92 + 0.05 * Math.sin(t * 6.8) + 0.03 * Math.cos(t * 13.1);

        ctx.save();
        ctx.globalAlpha = flicker;
        ctx.drawImage(loadedImg, drawX, drawY, drawW, drawH);
        ctx.restore();

        // Moving horizontal holographic scan sweep
        const sweepY = ((t * 72) % (height + 50)) - 25;
        const sweepGrad = ctx.createLinearGradient(0, sweepY - 22, 0, sweepY + 22);
        sweepGrad.addColorStop(0, 'rgba(0, 217, 255, 0)');
        sweepGrad.addColorStop(0.5, `rgba(0, 217, 255, ${0.18 * intensity})`);
        sweepGrad.addColorStop(1, 'rgba(0, 217, 255, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = sweepGrad;
        ctx.fillRect(0, sweepY - 22, width, 44);
        ctx.restore();

        // Subtle occasional optical signal refraction band
        if (Math.sin(t * 1.85) > 0.97 && !prefersReducedMotion) {
          const sliceY = 140 + Math.floor((Math.sin(t * 29) * 0.5 + 0.5) * 240);
          ctx.save();
          ctx.globalAlpha = 0.28;
          ctx.drawImage(
            loadedImg,
            0,
            (sliceY / height) * loadedImg.naturalHeight,
            loadedImg.naturalWidth,
            10,
            Math.sin(t * 50) > 0 ? 4 : -4,
            sliceY,
            width,
            8,
          );
          ctx.restore();
        }
      }

      // Fine horizontal optical scanlines across chamber
      ctx.save();
      ctx.fillStyle = 'rgba(4, 10, 24, 0.14)';
      for (let sy = 0; sy < height; sy += 3) {
        ctx.fillRect(0, sy, width, 1);
      }
      ctx.restore();

      // Rising luminous holographic particles
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.y += p.vy * (celebrationActive ? 1.4 : 1);
          p.x += p.vx + Math.sin(t * 1.5 + p.phase) * 0.14;
          if (p.y < 24) {
            p.y = height - 42;
            p.x = 70 + Math.random() * (width - 140);
          }
        }
        const twinkle = 0.5 + 0.5 * Math.sin(t * 3.4 + p.phase);
        const alpha = Math.min(1, p.alpha * twinkle * intensity);
        ctx.fillStyle = p.isViolet
          ? `rgba(155, 92, 255, ${alpha})`
          : `rgba(0, 217, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Pulsing concentric waves around the circular emitter base
      const platX = width / 2;
      const platY = height - 46;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let wave = 0; wave < 2; wave++) {
        const progress = (t * 0.52 + wave * 0.5) % 1;
        const rx = 50 + progress * 118;
        const ry = 10 + progress * 22;
        ctx.strokeStyle = `rgba(0, 217, 255, ${(1 - progress) * 0.55 * intensity})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(platX, platY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [celebrationActive]);

  if (fallbackMode) {
    return (
      <div className="relative flex w-full max-w-[240px] flex-col items-center justify-center overflow-hidden rounded-xl">
        <img
          src={BIRTHDAY_CONFIG.recipient.hologramImage}
          alt={BIRTHDAY_CONFIG.recipient.name}
          referrerPolicy="no-referrer"
          className="h-auto w-full rounded-xl object-cover"
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="hologram-canvas"
      aria-label={`Half-body holographic projection of ${BIRTHDAY_CONFIG.recipient.name}`}
      className="h-auto w-full max-w-[240px] rounded-xl select-none"
    />
  );
}
