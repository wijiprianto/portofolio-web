'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface CursorNeonCanvasProps {
  children?: ReactNode;
}

export function CursorNeonCanvas({ children }: CursorNeonCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let targetX = -9999;
    let targetY = -9999;
    let currentX = -9999;
    let currentY = -9999;
    let targetHover = 0;
    let currentHover = 0;

    const spacing = 26;
    const baseRadius = 1.25;
    const maxRadius = 3.2;
    const effectRadius = 180;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const handlePointerMove = (e: PointerEvent | MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      targetHover = 1;

      if (currentX === -9999) {
        currentX = targetX;
        currentY = targetY;
      }
    };

    const handleLeave = () => {
      targetHover = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    const render = () => {
      if (targetX !== -9999) {
        currentX += (targetX - currentX) * 0.1;
        currentY += (targetY - currentY) * 0.1;
      }
      currentHover += (targetHover - currentHover) * 0.09;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const cols = Math.ceil(window.innerWidth / spacing) + 1;
      const rows = Math.ceil(window.innerHeight / spacing) + 1;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * spacing;
          const y = j * spacing;

          const dx = currentX - x;
          const dy = currentY - y;
          const dist = Math.hypot(dx, dy);

          if (dist < effectRadius && currentHover > 0.01) {
            const t = 1 - dist / effectRadius;
            const smooth = t * t * (3 - 2 * t) * currentHover;
            const radius = baseRadius + (maxRadius - baseRadius) * smooth;

            const r = Math.round(148 + (37 - 148) * smooth);
            const g = Math.round(163 + (99 - 163) * smooth);
            const b = Math.round(184 + (235 - 184) * smooth);
            const alpha = 0.25 + smooth * 0.65;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.26)';
            ctx.fill();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mousemove', handlePointerMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [mounted]);

  return (
    <>
      {children}
      {mounted &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />,
          document.body
        )}
    </>
  );
}