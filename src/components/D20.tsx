import { FC, Ref, useEffect, useImperativeHandle, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

/** A flat-shaded icosahedron (d20) on Canvas 2D. Call roll() to spin it. */

export interface D20Handle {
  roll: () => void;
}

const PHI = (1 + Math.sqrt(5)) / 2;
const V: number[][] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
].map((v) => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
});

const F = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

const LIGHT = (() => {
  const l = [-0.5, -0.7, 0.9];
  const n = Math.hypot(l[0], l[1], l[2]);
  return l.map((x) => x / n);
})();

export const D20: FC<{ ref?: Ref<D20Handle>; onSettle?: () => void }> = ({ ref, onSettle }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ roll: () => void }>({ roll: () => {} });
  const settleRef = useRef(onSettle);
  useEffect(() => {
    settleRef.current = onSettle;
  }, [onSettle]);

  useImperativeHandle(ref, () => ({ roll: () => api.current.roll() }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduced = prefersReducedMotion();
    let W = 0;
    let H = 0;
    let dpr = 1;
    let rx = 0.5;
    let ry = 0.3;
    let vx = 0.18;
    let vy = 0.26;
    let rolling = false;
    let rollEnd = 0;

    const fit = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const s = Math.min(W, H) * 0.4;
      const cx = W / 2;
      const cy = H / 2;
      const cX = Math.cos(rx);
      const sX = Math.sin(rx);
      const cY = Math.cos(ry);
      const sY = Math.sin(ry);
      const P = V.map(([x, y, z]) => {
        const y1 = y * cX - z * sX;
        const z1 = y * sX + z * cX;
        const x2 = x * cY + z1 * sY;
        const z2 = -x * sY + z1 * cY;
        return [x2, y1, z2];
      });
      const faces = F.map((f) => {
        const [a, b, c] = f.map((i) => P[i]);
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const nl = Math.hypot(n[0], n[1], n[2]);
        n = n.map((x) => x / nl);
        const z = (a[2] + b[2] + c[2]) / 3;
        return { pts: [a, b, c], n, z };
      });
      faces.sort((p, q) => p.z - q.z);
      // shadow
      const g = ctx.createRadialGradient(cx, cy + s * 1.15, 0, cx, cy + s * 1.15, s * 0.9);
      g.addColorStop(0, 'rgba(0,0,0,0.45)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - s, cy + s * 0.8, s * 2, s * 0.7);
      for (const f of faces) {
        if (f.n[2] < -0.02) continue; // back-face
        const lambert = Math.max(0, f.n[0] * LIGHT[0] + f.n[1] * LIGHT[1] + f.n[2] * LIGHT[2]);
        const k = 0.35 + lambert * 0.75;
        const r = Math.min(255, Math.round(10 * k + 6));
        const gg = Math.min(255, Math.round(141 * k + 14));
        const b = Math.min(255, Math.round(255 * k + 10));
        ctx.beginPath();
        f.pts.forEach((p, i) => {
          const X = cx + p[0] * s;
          const Y = cy + p[1] * s;
          if (i) ctx.lineTo(X, Y);
          else ctx.moveTo(X, Y);
        });
        ctx.closePath();
        ctx.fillStyle = `rgb(${r},${gg},${b})`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(190,225,255,0.55)';
        ctx.lineWidth = 1.2;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
    };

    let raf = 0;
    let visible = false;
    let last = performance.now();
    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (rolling) {
        const left = Math.max(0, rollEnd - now) / 1400;
        vx = 0.25 + 14 * left * left;
        vy = 0.3 + 11 * left * left;
        if (now >= rollEnd) {
          rolling = false;
          settleRef.current?.();
        }
      } else {
        vx += (0.18 - vx) * dt * 2;
        vy += (0.26 - vy) * dt * 2;
      }
      rx += vx * dt;
      ry += vy * dt;
      draw();
      if (visible && !document.hidden && (!reduced || rolling)) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    api.current.roll = () => {
      if (reduced) {
        rx += 1.7;
        ry += 2.3;
        draw();
        settleRef.current?.();
        return;
      }
      rolling = true;
      rollEnd = performance.now() + 1400;
      start();
    };

    fit();
    draw();
    const ro = new ResizeObserver(() => {
      fit();
      draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const onVis = () => !document.hidden && visible && start();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={canvasRef} className="d20" aria-hidden="true" />;
};
