import { FC, useEffect, useRef } from 'react';
import { canHover, isTypingTarget, prefersReducedMotion } from '../../lib/motion';

/**
 * Procedural isometric keyboard rendered with Canvas 2D.
 *
 * - Orthographic camera: every horizontal plane maps to the screen through an
 *   affine transform, so keycap tops, rounded corners and legends are drawn with
 *   ctx.setTransform and come out correctly foreshortened.
 * - Keycap skirts are the convex hull of the base and top outlines.
 * - Keys travel when pressed (pointer, touch or the visitor's real keyboard).
 * - When idle, the board types by itself; the caption strip below describes
 *   the service printed on the key.
 * - Paused off-screen / in hidden tabs; a single static frame under reduced motion.
 */

type Kind = 'paper' | 'ink' | 'accent';

interface KeyDef {
  id: string;
  label: string;
  w: number; // in key units
  kind: Kind;
  caption?: string;
  keys?: string[]; // KeyboardEvent.key values (lower-case) that press this key
  big?: boolean;
}

interface Key extends KeyDef {
  x: number;
  y: number;
  press: number; // 0..1 animated
  target: number; // 0 or 1
  hover: number;
  flash: number;
}

const G = 0.14; // gap between keys, in key units
const ROW_W = 6 + 5 * G;

const ROWS: KeyDef[][] = [
  [
    { id: 'esc', label: 'Esc', w: 2 + G, kind: 'accent', keys: ['escape'], caption: 'Esc — Escode s.r.o.', big: true },
    { id: 'dev', label: 'dev', w: 1, kind: 'paper', caption: 'Software development' },
    { id: 'test', label: 'test', w: 1, kind: 'paper', caption: 'Manual and automated testing' },
    { id: 'qa', label: 'qa', w: 1, kind: 'paper', caption: 'Quality assurance' },
    { id: 'cons', label: 'cons', w: 1, kind: 'paper', caption: 'Consulting services' },
  ],
  [
    { id: 'E1', label: 'E', w: 1, kind: 'ink', keys: ['e'] },
    { id: 'S', label: 'S', w: 1, kind: 'ink', keys: ['s'] },
    { id: 'C', label: 'C', w: 1, kind: 'ink', keys: ['c'] },
    { id: 'O', label: 'O', w: 1, kind: 'paper', keys: ['o'] },
    { id: 'D', label: 'D', w: 1, kind: 'paper', keys: ['d'] },
    { id: 'E2', label: 'E', w: 1, kind: 'paper', keys: ['e'] },
  ],
  [
    { id: 'e2e', label: 'e2e', w: 1, kind: 'paper', caption: 'End-to-end testing' },
    { id: 'api', label: 'api', w: 1, kind: 'paper', caption: 'API integration tests' },
    { id: 'perf', label: 'perf', w: 1, kind: 'paper', caption: 'Performance tests' },
    { id: 'sec', label: 'sec', w: 1, kind: 'paper', caption: 'Security tests' },
    { id: 'enter', label: '↵', w: 2 + G, kind: 'ink', keys: ['enter'], caption: 'Report — detailed results and updated test scenarios', big: true },
  ],
  [
    { id: 'uml', label: 'uml', w: 1, kind: 'paper', caption: 'Test scripts based on UML diagrams' },
    { id: 'rpg', label: 'rpg', w: 1, kind: 'paper', caption: 'RPG teambuilding' },
    { id: 'en', label: 'en', w: 1, kind: 'paper', caption: 'English lectures and translations' },
    { id: 'space', label: '', w: 3 + 2 * G, kind: 'paper', keys: [' '], caption: 'Software Development, Testing and Consulting Services' },
  ],
];

const PALETTE: Record<Kind, { top: string; top2: string; side: string; side2: string; fg: string }> = {
  paper: { top: '#e8edf5', top2: '#fbfcfe', side: '#b8c4d7', side2: '#97a5bd', fg: '#1d2a45' },
  ink: { top: '#0f1a33', top2: '#22304f', side: '#050a16', side2: '#000000', fg: '#eef2f7' },
  accent: { top: '#0e182d', top2: '#1c2c4e', side: '#0a9dff', side2: '#0062c4', fg: '#ffffff' },
};

const KEY_H = 0.42; // keycap height (units)
const PLATE_H = 0.34;
const TAPER = 0.09; // top face inset per side
const RADIUS = 0.13;

interface Props {
  onCaption?: (caption: string, keyId: string) => void;
}

export const KeyboardCanvas: FC<Props> = ({ onCaption }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef(onCaption);
  captionRef.current = onCaption;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const fine = canHover();

    // ---- build key list ----
    const keys: Key[] = [];
    ROWS.forEach((row, r) => {
      let x = 0;
      row.forEach((d) => {
        keys.push({ ...d, x, y: r * (1 + G), press: 0, target: 0, hover: 0, flash: 0 });
        x += d.w + G;
      });
    });
    const boardW = ROW_W;
    const boardD = ROWS.length * (1 + G) - G;
    const PAD = 0.42;
    const cxW = boardW / 2;
    const cyW = boardD / 2;

    // ---- camera ----
    let W = 0;
    let H = 0;
    let dpr = 1;
    let unit = 60; // px per key unit
    let ox = 0;
    let oy = 0;
    const cam = { yaw: -0.5, elev: 0.86, tYaw: -0.5, tElev: 0.86 };
    const pointer = { x: 0, y: 0, active: false };
    let scrollTilt = 0;

    const camVals = () => {
      const ca = Math.cos(cam.yaw);
      const sa = Math.sin(cam.yaw);
      const sp = Math.sin(cam.elev);
      const cp = Math.cos(cam.elev);
      return { ca, sa, sp, cp };
    };

    // world (x,y,z) in key units, centred on the board
    const project = (x: number, y: number, z: number, c = camVals()) => {
      const X = x - cxW;
      const Y = y - cyW;
      const rx = X * c.ca - Y * c.sa;
      const ry = X * c.sa + Y * c.ca;
      return [ox + unit * rx, oy + unit * (ry * c.sp - z * c.cp)];
    };

    // affine transform for the horizontal plane at height z (input: world x,y)
    const planeMatrix = (z: number, c = camVals()) => {
      const a = unit * c.ca;
      const b = unit * c.sa * c.sp;
      const cc = -unit * c.sa;
      const d = unit * c.ca * c.sp;
      const e = ox - a * cxW - cc * cyW;
      const f = oy - b * cxW - d * cyW - unit * z * c.cp;
      return [a, b, cc, d, e, f] as const;
    };

    const fit = () => {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      // measure board bbox at base camera with unit=1, origin 0
      const saveYaw = cam.yaw;
      const saveElev = cam.elev;
      cam.yaw = -0.5;
      cam.elev = 0.86;
      unit = 1;
      ox = 0;
      oy = 0;
      const c = camVals();
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      const corners = [
        [-PAD, -PAD],
        [boardW + PAD, -PAD],
        [boardW + PAD, boardD + PAD],
        [-PAD, boardD + PAD],
      ];
      corners.forEach(([x, y]) => {
        [0, PLATE_H + KEY_H].forEach((z) => {
          const [sx, sy] = project(x, y, z, c);
          minX = Math.min(minX, sx);
          maxX = Math.max(maxX, sx);
          minY = Math.min(minY, sy);
          maxY = Math.max(maxY, sy);
        });
      });
      cam.yaw = saveYaw;
      cam.elev = saveElev;
      const bw = maxX - minX;
      const bh = maxY - minY;
      unit = Math.min((W * 0.9) / bw, (H * 0.86) / bh);
      ox = W / 2 - unit * (minX + bw / 2);
      oy = H / 2 - unit * (minY + bh / 2) - H * 0.02;
    };

    // ---- geometry helpers ----
    const rrPath = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    // sampled outline of a rounded rect in world coords
    const outline = (x: number, y: number, w: number, d: number, r: number, z: number, c: ReturnType<typeof camVals>) => {
      const pts: number[][] = [];
      const corners = [
        [x + w - r, y + r, -Math.PI / 2],
        [x + w - r, y + d - r, 0],
        [x + r, y + d - r, Math.PI / 2],
        [x + r, y + r, Math.PI],
      ];
      corners.forEach(([cx, cy, a0]) => {
        for (let i = 0; i <= 3; i++) {
          const a = a0 + (i / 3) * (Math.PI / 2);
          pts.push(project(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z, c));
        }
      });
      return pts;
    };

    const hull = (pts: number[][]) => {
      const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower: number[][] = [];
      for (const q of p) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
        lower.push(q);
      }
      const upper: number[][] = [];
      for (let i = p.length - 1; i >= 0; i--) {
        const q = p[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
        upper.push(q);
      }
      upper.pop();
      lower.pop();
      return lower.concat(upper);
    };

    const fillPoly = (pts: number[][]) => {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fill();
    };

    // Text in world units: fonts are set in px at 100x and scaled down, because
    // browsers handle sub-pixel font sizes inconsistently.
    const text = (str: string, x: number, y: number, size: number, align: CanvasTextAlign = 'left', weight = 600) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.01, 0.01);
      ctx.font = `${weight} ${Math.round(size * 100)}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textAlign = align;
      ctx.fillText(str, 0, 0);
      ctx.restore();
    };

    // ---- effects state ----
    const ripples: { t: number }[] = [];
    let led = 0;

    // ---- draw ----
    const draw = (time: number) => {
      const c = camVals();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // contact shadow
      const sh = outline(-PAD + 0.25, -PAD + 0.45, boardW + PAD * 2, boardD + PAD * 2, 0.5, -0.25, c);
      ctx.save();
      if ('filter' in ctx) ctx.filter = 'blur(18px)';
      ctx.fillStyle = 'rgba(10, 20, 50, 0.28)';
      fillPoly(sh);
      ctx.restore();

      // plate (case)
      const pr = 0.38;
      const base = outline(-PAD, -PAD, boardW + PAD * 2, boardD + PAD * 2, pr, 0, c);
      const top = outline(-PAD, -PAD, boardW + PAD * 2, boardD + PAD * 2, pr, PLATE_H, c);
      const caseG = ctx.createLinearGradient(0, oy - unit * 2, 0, oy + unit * 3);
      caseG.addColorStop(0, '#121d36');
      caseG.addColorStop(1, '#050912');
      ctx.fillStyle = caseG;
      fillPoly(hull(base.concat(top)));

      const m = planeMatrix(PLATE_H, c);
      ctx.setTransform(m[0] * dpr, m[1] * dpr, m[2] * dpr, m[3] * dpr, m[4] * dpr, m[5] * dpr);
      const plateG = ctx.createLinearGradient(0, -PAD, 0, boardD + PAD);
      plateG.addColorStop(0, '#14203a');
      plateG.addColorStop(1, '#0b1427');
      ctx.fillStyle = plateG;
      rrPath(-PAD, -PAD, boardW + PAD * 2, boardD + PAD * 2, pr);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 0.02;
      ctx.stroke();
      // engraving + LED
      ctx.fillStyle = 'rgba(238,242,247,0.32)';
      ctx.textBaseline = 'middle';
      text('Escode', -PAD + 0.14, boardD + PAD / 2 + 0.01, 0.17);
      ctx.fillStyle = `rgba(10,141,255,${0.35 + led * 0.65})`;
      ctx.beginPath();
      ctx.arc(boardW + PAD - 0.2, boardD + PAD / 2, 0.06, 0, Math.PI * 2);
      ctx.fill();
      if (led > 0.05) {
        ctx.fillStyle = `rgba(80,190,255,${led * 0.25})`;
        ctx.beginPath();
        ctx.arc(boardW + PAD - 0.2, boardD + PAD / 2, 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      // ripples from esc
      ripples.forEach((rp) => {
        const age = (time - rp.t) / 1100;
        if (age > 1) return;
        const k = keys[0];
        ctx.strokeStyle = `rgba(10,141,255,${(1 - age) * 0.8})`;
        ctx.lineWidth = 0.035;
        const grow = age * 2.6;
        rrPath(k.x - grow, k.y - grow, k.w + grow * 2, 1 + grow * 2, RADIUS + grow);
        ctx.stroke();
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // keys, back to front
      const order = keys
        .map((k) => ({ k, depth: (k.x + k.w / 2 - cxW) * c.sa + (k.y + 0.5 - cyW) * c.ca }))
        .sort((a, b) => a.depth - b.depth);

      for (const { k } of order) {
        const pal = PALETTE[k.kind];
        const travel = KEY_H * 0.7 * k.press;
        const z0 = PLATE_H;
        const z1 = PLATE_H + KEY_H - travel + k.hover * 0.025;
        const b = outline(k.x, k.y, k.w, 1, RADIUS, z0, c);
        const t = outline(k.x + TAPER, k.y + TAPER * 0.6, k.w - TAPER * 2, 1 - TAPER * 1.9, RADIUS * 0.9, z1, c);
        const hp = hull(b.concat(t));
        const [, syTop] = project(k.x, k.y, z1, c);
        const [, syBot] = project(k.x, k.y + 1, z0, c);
        const sg = ctx.createLinearGradient(0, syTop, 0, syBot);
        sg.addColorStop(0, pal.side);
        sg.addColorStop(1, pal.side2);
        ctx.fillStyle = sg;
        fillPoly(hp);

        // top face
        const tm = planeMatrix(z1, c);
        ctx.setTransform(tm[0] * dpr, tm[1] * dpr, tm[2] * dpr, tm[3] * dpr, tm[4] * dpr, tm[5] * dpr);
        const tx = k.x + TAPER;
        const ty = k.y + TAPER * 0.6;
        const tw = k.w - TAPER * 2;
        const td = 1 - TAPER * 1.9;
        const tg = ctx.createLinearGradient(0, ty, 0, ty + td);
        tg.addColorStop(0, pal.top2);
        tg.addColorStop(1, pal.top);
        ctx.fillStyle = tg;
        rrPath(tx, ty, tw, td, RADIUS * 0.9);
        ctx.fill();
        // dish highlight
        ctx.strokeStyle = k.kind === 'ink' ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 0.02;
        rrPath(tx + 0.03, ty + 0.03, tw - 0.06, td - 0.06, RADIUS * 0.75);
        ctx.stroke();
        // flash glow on press
        if (k.flash > 0.01) {
          ctx.fillStyle = k.kind === 'accent' ? `rgba(190,232,255,${k.flash * 0.35})` : `rgba(10,141,255,${k.flash * 0.32})`;
          rrPath(tx, ty, tw, td, RADIUS * 0.9);
          ctx.fill();
        }
        // legend
        if (k.label) {
          ctx.fillStyle = pal.fg;
          const letter = k.label.length === 1 && /[A-Z]/.test(k.label);
          const fs = k.big ? 0.3 : letter ? 0.32 : 0.21;
          ctx.textBaseline = 'alphabetic';
          if (k.id === 'enter') text(k.label, tx + tw - 0.14, ty + td - 0.16, fs, 'right');
          else text(k.label, tx + 0.13, ty + td - 0.16, fs);
          if (k.id === 'esc') {
            ctx.fillStyle = '#0a9dff';
            text('</>', tx + tw - 0.14, ty + 0.36, 0.22, 'right', 700);
          }
          if (k.kind === 'ink' && letter && (k.id === 'E1' || k.id === 'S' || k.id === 'C')) {
            ctx.fillStyle = '#0a8dff';
            ctx.fillRect(tx + 0.13, ty + 0.14, 0.16, 0.035);
          }
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    // ---- interaction ----
    const hitTest = (sx: number, sy: number): Key | null => {
      const c = camVals();
      // test front-to-back
      const order = keys
        .map((k) => ({ k, depth: (k.x + k.w / 2 - cxW) * c.sa + (k.y + 0.5 - cyW) * c.ca }))
        .sort((a, b) => b.depth - a.depth);
      for (const { k } of order) {
        const z = PLATE_H + KEY_H - KEY_H * 0.7 * k.press;
        const [a, b, cc, d, e, f] = planeMatrix(z, c);
        const det = a * d - b * cc;
        const px = sx - e;
        const py = sy - f;
        const wx = (d * px - cc * py) / det;
        const wy = (-b * px + a * py) / det;
        if (wx >= k.x && wx <= k.x + k.w && wy >= k.y && wy <= k.y + 1) return k;
      }
      return null;
    };

    let lastUser = -1e9;
    let hovered: Key | null = null;
    const pressKey = (k: Key, user: boolean) => {
      k.target = 1;
      k.flash = 1;
      led = 1;
      if (k.id === 'esc') ripples.push({ t: performance.now() });
      if (ripples.length > 4) ripples.shift();
      if (k.caption) captionRef.current?.(k.caption, k.id);
      else captionRef.current?.(k.label, k.id);
      if (user) lastUser = performance.now();
      kick();
    };
    const releaseKey = (k: Key) => {
      k.target = 0;
      kick();
    };

    const localXY = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    let downKey: Key | null = null;
    const onDown = (e: PointerEvent) => {
      const [x, y] = localXY(e);
      const k = hitTest(x, y);
      if (k) {
        downKey = k;
        pressKey(k, true);
      }
    };
    const onUp = () => {
      if (downKey) releaseKey(downKey);
      downKey = null;
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = localXY(e);
      if (fine) {
        pointer.x = (x / W) * 2 - 1;
        pointer.y = (y / H) * 2 - 1;
        pointer.active = true;
      }
      const k = e.pointerType === 'mouse' ? hitTest(x, y) : null;
      if (k !== hovered) {
        hovered = k;
        canvas.style.cursor = k ? 'pointer' : 'default';
      }
      kick();
    };
    const onLeave = () => {
      pointer.active = false;
      hovered = null;
      onUp();
      kick();
    };

    const keyMap = new Map<string, Key[]>();
    keys.forEach((k) => k.keys?.forEach((kk) => keyMap.set(kk, [...(keyMap.get(kk) || []), k])));
    let visible = false;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!visible || e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      const list = keyMap.get(e.key.toLowerCase());
      if (!list) return;
      list.forEach((k) => pressKey(k, true));
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const list = keyMap.get(e.key.toLowerCase());
      list?.forEach(releaseKey);
    };

    // ---- idle auto-typing ----
    const script: string[] = ['E1', 'S', 'C', 'O', 'D', 'E2', '', 'test', 'e2e', 'api', 'perf', 'sec', 'enter', '', 'esc', '', 'dev', 'qa', 'uml', 'rpg', 'en', 'cons', 'space'];
    let si = 0;
    let nextAuto = 900;
    const autoTick = (now: number) => {
      if (now - lastUser < 5000 || now < nextAuto) return;
      const id = script[si % script.length];
      si++;
      if (!id) {
        nextAuto = now + 1300;
        return;
      }
      const k = keys.find((kk) => kk.id === id);
      if (k) {
        pressKey(k, false);
        window.setTimeout(() => releaseKey(k), 150);
      }
      const isLetter = id.length <= 2 && /^[A-Z]/.test(id);
      nextAuto = now + (isLetter ? 190 : 1700);
    };

    // ---- loop ----
    let raf = 0;
    let running = false;
    let last = performance.now();
    const start = performance.now();

    const step = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;

      let busy = false;
      // camera
      if (!reduced) {
        cam.tYaw = -0.5 + Math.sin(t * 0.22) * 0.06 + (pointer.active ? pointer.x * 0.16 : 0) + scrollTilt * 0.12;
        cam.tElev = 0.86 + Math.sin(t * 0.17) * 0.025 - (pointer.active ? pointer.y * 0.08 : 0) - scrollTilt * 0.1;
      }
      const ease = 1 - Math.pow(0.002, dt);
      cam.yaw += (cam.tYaw - cam.yaw) * ease;
      cam.elev += (cam.tElev - cam.elev) * ease;
      if (Math.abs(cam.tYaw - cam.yaw) > 0.0005 || Math.abs(cam.tElev - cam.elev) > 0.0005) busy = true;

      // keys
      for (const k of keys) {
        const goal = Math.max(k.target, k === downKey ? 1 : 0);
        const sp = goal > k.press ? 1 - Math.pow(0.00001, dt) : 1 - Math.pow(0.002, dt);
        k.press += (goal - k.press) * sp;
        const hv = k === hovered ? 1 : 0;
        k.hover += (hv - k.hover) * (1 - Math.pow(0.001, dt));
        k.flash *= Math.pow(0.04, dt);
        if (Math.abs(goal - k.press) > 0.002 || k.flash > 0.01 || Math.abs(hv - k.hover) > 0.01) busy = true;
      }
      led *= Math.pow(0.06, dt);
      if (led > 0.02 || ripples.some((r) => now - r.t < 1100)) busy = true;

      if (!reduced) autoTick(now);
      draw(now);
      if (running && (!reduced || busy)) raf = requestAnimationFrame(step);
    };

    const kick = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    const setRunning = (on: boolean) => {
      running = on;
      if (on) kick();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    // ---- observers ----
    fit();
    draw(performance.now());
    const ro = new ResizeObserver(() => {
      fit();
      draw(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      setRunning(visible && !document.hidden);
    });
    io.observe(canvas);
    const onVis = () => setRunning(visible && !document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const onScroll = () => {
      const r = canvas.getBoundingClientRect();
      scrollTilt = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
      kick();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // redraw once webfonts arrive so legends use IBM Plex Mono
    document.fonts?.ready.then(() => draw(performance.now()));

    return () => {
      setRunning(false);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="hero-kb__canvas"
      role="img"
      aria-label="An interactive keyboard. Its keys are labelled with Escode services: development, testing, quality assurance, consulting, end-to-end, API, performance and security tests, UML-based test scripts, RPG teambuilding and English lectures."
    />
  );
};
