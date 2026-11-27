'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BrandMark } from '@/components/ui/BrandMark';
import { useLanguage } from '@/context/LanguageContext';
import { initPerformanceBootstrap, isPageActivityAllowed, subscribePageActivity } from '@/lib/performance';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const CARD_GLSL_VERT = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// WebGL Iridescent Dark Obsidian + Topographic Contour + Specular Sheen Shader
const CARD_GLSL_FRAG = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_tilt;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 uv = v_uv;

    // Deep matte carbon base
    vec3 base = vec3(0.05, 0.052, 0.058);

    // Subtle organic topographic contour rings
    float n = noise(uv * 4.2 + vec2(0.3, -u_time * 0.04)) * 0.65
            + noise(uv * 8.5 - vec2(u_time * 0.03, 0.2)) * 0.35;
    float contour = abs(fract(n * 9.0) - 0.5);
    float line = smoothstep(0.055, 0.015, contour);
    base += vec3(0.085, 0.09, 0.105) * line;

    // Dynamic holographic/metallic specular sweep responding to 3D card swing & tilt
    float sweepPos = 0.5 + u_tilt.x * 0.75 + u_tilt.y * 0.45 + sin(u_time * 0.9) * 0.08;
    float diag = (uv.x * 0.78 + uv.y * 0.62);
    float specBand = exp(-pow((diag - sweepPos) * 4.2, 2.0));
    float thinSheen = exp(-pow((diag - sweepPos - 0.08) * 11.0, 2.0));

    vec3 holo = mix(vec3(0.35, 0.38, 0.52), vec3(0.75, 0.34, 0.22), uv.y);
    base += holo * specBand * 0.22;
    base += vec3(0.95) * thinSheen * 0.14;

    // Subtle edge rim highlight
    float edge = smoothstep(0.46, 0.5, max(abs(uv.x - 0.5), abs(uv.y - 0.5)));
    base += vec3(0.14) * edge;

    gl_FragColor = vec4(base, 1.0);
  }
`;

interface RopeNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
}

export function LanyardBadgeWebGL() {
  const { t } = useLanguage();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ropeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardWrapperRef = useRef<HTMLDivElement | null>(null);
  const cardShaderRef = useRef<HTMLCanvasElement | null>(null);

  const [isFlipped, setIsFlipped] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [cardHovered, setCardHovered] = useState(false);
  const [useCssCardBg, setUseCssCardBg] = useState(false);
  const [stageActive, setStageActive] = useState(false);

  const tiltUniformRef = useRef({ x: 0, y: 0 });

  // WebGL Shader inside the 3D Card Face (strictly viewport-gated, CSS fallback only if WebGL unavailable)
  useEffect(() => {
    const perf = initPerformanceBootstrap();
    if (useCssCardBg) return;
    const canvas = cardShaderRef.current;
    const stage = stageRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) {
      setUseCssCardBg(true);
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, CARD_GLSL_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, CARD_GLSL_FRAG);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setUseCssCardBg(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setUseCssCardBg(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setUseCssCardBg(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uTilt = gl.getUniformLocation(prog, 'u_tilt');

    canvas.width = 240;
    canvas.height = 340;
    gl.viewport(0, 0, canvas.width, canvas.height);

    let isVisible = false;
    let pageAllowed = isPageActivityAllowed();
    let raf = 0;
    const t0 = performance.now();
    const minCardMs = perf.targetFps < 60 ? Math.floor(1000 / perf.targetFps) : 0;
    let lastCardDraw = 0;

    const drawCard = (now: number) => {
      gl.uniform1f(uTime, (now - t0) * 0.001);
      gl.uniform2f(uTilt, tiltUniformRef.current.x, tiltUniformRef.current.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const render = (now: number) => {
      if (!isVisible || !pageAllowed) {
        raf = 0;
        return;
      }
      if (minCardMs === 0 || now - lastCardDraw >= minCardMs) {
        lastCardDraw = now;
        drawCard(now);
      }
      raf = requestAnimationFrame(render);
    };

    const syncLoop = () => {
      if (isVisible && pageAllowed) {
        if (!raf) {
          raf = requestAnimationFrame(render);
        }
      } else {
        stopLoop();
      }
    };

    drawCard(performance.now());

    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        syncLoop();
      },
      { threshold: 0, rootMargin: '20px 0px' }
    );
    obs.observe(stage || canvas);

    const unsubActivity = subscribePageActivity((allowed) => {
      pageAllowed = allowed;
      syncLoop();
    });

    return () => {
      stopLoop();
      unsubActivity();
      obs.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [useCssCardBg]);

  // Real-time Verlet Rope Lanyard + 3D Rigid-Body Pendulum Simulation (Viewport-Gated)
  useEffect(() => {
    const stage = stageRef.current;
    const ropeCanvas = ropeCanvasRef.current;
    const cardEl = cardWrapperRef.current;
    if (!stage || !ropeCanvas || !cardEl) return;

    const ctx = ropeCanvas.getContext('2d');
    if (!ctx) return;

    const perf = initPerformanceBootstrap();
    const minPhysicsMs = perf.targetFps < 60 ? Math.floor(1000 / perf.targetFps) : 0;

    const SEGMENTS = 16;
    const ROPE_LENGTH = 215;
    const segLen = ROPE_LENGTH / SEGMENTS;

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let anchorX = width / 2;
    const anchorY = 0;

    const metalGrad = ctx.createLinearGradient(-6, 5, 6, 24);
    metalGrad.addColorStop(0, '#71717a');
    metalGrad.addColorStop(0.5, '#e4e4e7');
    metalGrad.addColorStop(1, '#27272a');

    const nodes: RopeNode[] = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const x = anchorX + Math.sin(i * 0.12) * 28;
      const y = anchorY + i * segLen;
      nodes.push({ x, y, oldX: x - i * 0.6, oldY: y });
    }

    let isDragging = false;
    let dragPointerId = -1;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let pointerDownPos = { x: 0, y: 0 };
    let pointerMovedDist = 0;
    let stageDocLeft = 0;
    let stageDocTop = 0;

    let rotX = 0;
    let rotY = 0;
    let rotZ = 0;
    let hoverTiltX = 0;
    let hoverTiltY = 0;

    let isVisible = false;
    let pageAllowed = isPageActivityAllowed();
    let pointerListenersAttached = false;
    let rafId = 0;
    let lastPhysicsNow = 0;

    const updateStageOrigin = () => {
      const rect = stage.getBoundingClientRect();
      stageDocLeft = rect.left + window.scrollX;
      stageDocTop = rect.top + window.scrollY;
    };

    const drawRopeAndCard = () => {
      ctx.clearRect(0, 0, width, height);

      const isLightMode = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(nodes[0].x + 6, nodes[0].y);
      for (let i = 1; i <= SEGMENTS; i++) {
        ctx.lineTo(nodes[i].x + 6, nodes[i].y + 6);
      }
      ctx.strokeStyle = isLightMode ? 'rgba(0, 0, 0, 0.14)' : 'rgba(0, 0, 0, 0.65)';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      for (let i = 1; i < SEGMENTS; i++) {
        const xc = (nodes[i].x + nodes[i + 1].x) * 0.5;
        const yc = (nodes[i].y + nodes[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(nodes[i].x, nodes[i].y, xc, yc);
      }
      ctx.lineTo(nodes[SEGMENTS].x, nodes[SEGMENTS].y);
      ctx.strokeStyle = '#0d0d10';
      ctx.lineWidth = 18;
      ctx.lineCap = 'butt';
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 19.5;
      ctx.globalCompositeOperation = 'destination-over';
      ctx.stroke();
      ctx.restore();

      const strapChars = ['•', 'A', 'N', 'D', 'M', '•', 'A', 'N', 'D', 'M'];
      ctx.save();
      ctx.font = '9px "Ragick", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 2; i < SEGMENTS - 1; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const angle = Math.atan2(curr.y - prev.y, curr.x - prev.x);
        const label = strapChars[i % strapChars.length];
        ctx.save();
        ctx.translate(curr.x, curr.y);
        ctx.rotate(angle - Math.PI / 2);
        ctx.fillStyle = label === '•' ? '#FE5631' : 'rgba(255, 255, 255, 0.82)';
        ctx.fillText(label, 0, 0);
        ctx.restore();
      }
      ctx.restore();

      const end = nodes[SEGMENTS];
      const prevEnd = nodes[SEGMENTS - 1];
      const ropeAngle = Math.atan2(end.y - prevEnd.y, end.x - prevEnd.x) - Math.PI / 2;

      ctx.save();
      ctx.translate(end.x, end.y);
      ctx.rotate(ropeAngle * 0.65);

      ctx.strokeStyle = 'rgba(210, 215, 225, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      drawRoundedRectPath(ctx, -11, -3, 22, 10, 4);
      ctx.stroke();

      ctx.fillStyle = metalGrad;
      ctx.beginPath();
      drawRoundedRectPath(ctx, -4.5, 5, 9, 18, 3);
      ctx.fill();
      ctx.restore();

      cardEl.style.transform = `translate3d(${end.x - 115}px, ${end.y + 16}px, 0) perspective(1100px) rotateX(${rotX.toFixed(
        2
      )}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const simulate = (now: number) => {
      if (!isVisible || !pageAllowed) {
        rafId = 0;
        return;
      }

      if (minPhysicsMs > 0 && now - lastPhysicsNow < minPhysicsMs) {
        rafId = requestAnimationFrame(simulate);
        return;
      }
      lastPhysicsNow = now;

      const damping = 0.986;
      const gravity = 0.58;

      // 1. Verlet integration step
      for (let i = 1; i <= SEGMENTS; i++) {
        if (isDragging && i === SEGMENTS) continue;
        const n = nodes[i];
        const vx = (n.x - n.oldX) * damping;
        const vy = (n.y - n.oldY) * damping;
        n.oldX = n.x;
        n.oldY = n.y;
        n.x += vx;
        n.y += vy + gravity;
      }

      // 2. Constraint relaxation
      const constraintIters = perf.tier === 'lite' ? 6 : isDragging ? 8 : 12;
      for (let iter = 0; iter < constraintIters; iter++) {
        nodes[0].x = anchorX;
        nodes[0].y = anchorY;

        for (let i = 0; i < SEGMENTS; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (segLen - dist) / dist;

          if (i === 0) {
            if (!(isDragging && i + 1 === SEGMENTS)) {
              b.x += dx * diff;
              b.y += dy * diff;
            }
          } else if (isDragging && i + 1 === SEGMENTS) {
            a.x -= dx * diff * 0.85;
            a.y -= dy * diff * 0.85;
          } else {
            a.x -= dx * diff * 0.5;
            a.y -= dy * diff * 0.5;
            b.x += dx * diff * 0.5;
            b.y += dy * diff * 0.5;
          }
        }
      }

      // 4. Compute 3D Card orientation
      const end = nodes[SEGMENTS];
      const prevEnd = nodes[SEGMENTS - 1];
      const ropeAngle = Math.atan2(end.y - prevEnd.y, end.x - prevEnd.x) - Math.PI / 2;
      const endVx = end.x - end.oldX;
      const endVy = end.y - end.oldY;

      const targetRotZ = Math.max(
        -32,
        Math.min(32, -endVx * 1.65 + ((ropeAngle * 180) / Math.PI) * 0.35)
      );
      const targetRotY = Math.max(-28, Math.min(28, endVx * 2.4 + hoverTiltY));
      const targetRotX = Math.max(-22, Math.min(22, -endVy * 1.6 + hoverTiltX));

      rotZ += (targetRotZ - rotZ) * 0.16;
      rotY += (targetRotY - rotY) * 0.14;
      rotX += (targetRotX - rotX) * 0.14;

      tiltUniformRef.current.x = rotY / 28;
      tiltUniformRef.current.y = rotX / 22;

      drawRopeAndCard();
      rafId = requestAnimationFrame(simulate);
    };

    const wakePhysics = () => {
      if (isVisible && pageAllowed && !rafId) {
        rafId = requestAnimationFrame(simulate);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      width = stage.clientWidth;
      height = stage.clientHeight;
      anchorX = width / 2;
      ropeCanvas.width = Math.max(1, Math.floor(width * dpr));
      ropeCanvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes[0].x = anchorX;
      nodes[0].y = anchorY;
      updateStageOrigin();
      drawRopeAndCard();
      wakePhysics();
    };
    resize();
    window.addEventListener('resize', resize);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragPointerId = e.pointerId;
      cardEl.setPointerCapture(e.pointerId);
      updateStageOrigin();
      const endNode = nodes[SEGMENTS];
      const pointerX = e.pageX - stageDocLeft;
      const pointerY = e.pageY - stageDocTop;
      dragOffsetX = pointerX - endNode.x;
      dragOffsetY = pointerY - endNode.y;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      pointerMovedDist = 0;
      setHasInteracted(true);
      wakePhysics();
    };

    const onPointerMove = (e: PointerEvent) => {
      const px = e.pageX - stageDocLeft;
      const py = e.pageY - stageDocTop;

      if (isDragging && e.pointerId === dragPointerId) {
        pointerMovedDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        const clampedX = Math.max(80, Math.min(width - 80, px - dragOffsetX));
        const clampedY = Math.max(60, Math.min(height - 190, py - dragOffsetY));
        const end = nodes[SEGMENTS];
        end.oldX = end.x;
        end.oldY = end.y;
        end.x = clampedX;
        end.y = clampedY;
        wakePhysics();
      } else {
        const end = nodes[SEGMENTS];
        const cardCenterX = end.x;
        const cardCenterY = end.y + 165;
        const dist = Math.hypot(px - cardCenterX, py - cardCenterY);
        if (dist < 280) {
          hoverTiltY = ((px - cardCenterX) / 280) * 16;
          hoverTiltX = -((py - cardCenterY) / 280) * 14;
          wakePhysics();
        } else if (Math.abs(hoverTiltX) > 0.05 || Math.abs(hoverTiltY) > 0.05) {
          hoverTiltX *= 0.92;
          hoverTiltY *= 0.92;
          wakePhysics();
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && e.pointerId === dragPointerId) {
        isDragging = false;
        dragPointerId = -1;
        if (cardEl.hasPointerCapture(e.pointerId)) {
          cardEl.releasePointerCapture(e.pointerId);
        }
        if (pointerMovedDist < 6) {
          setIsFlipped((prev) => !prev);
        }
        wakePhysics();
      }
    };

    const attachPointerListeners = () => {
      if (pointerListenersAttached) return;
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp);
      pointerListenersAttached = true;
    };

    const detachPointerListeners = () => {
      if (!pointerListenersAttached) return;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      pointerListenersAttached = false;
    };

    const syncStageActivity = (impulseOnResume: boolean) => {
      const active = isVisible && pageAllowed;
      setStageActive(active);
      if (active) {
        attachPointerListeners();
        if (impulseOnResume) {
          nodes[SEGMENTS].oldX -= 10;
        }
        wakePhysics();
      } else {
        isDragging = false;
        hoverTiltX = 0;
        hoverTiltY = 0;
        detachPointerListeners();
        stopLoop();
      }
    };

    const onThemeChange = () => {
      if (isVisible) drawRopeAndCard();
    };

    cardEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('andm-theme-change', onThemeChange);

    const obs = new IntersectionObserver(
      (entries) => {
        const nextVis = Boolean(entries[0]?.isIntersecting);
        const becameVisible = !isVisible && nextVis;
        isVisible = nextVis;
        syncStageActivity(becameVisible);
      },
      { threshold: 0, rootMargin: '20px 0px' }
    );
    obs.observe(stage);

    const unsubActivity = subscribePageActivity((allowed) => {
      const becameAllowed = !pageAllowed && allowed;
      pageAllowed = allowed;
      syncStageActivity(becameAllowed && isVisible);
    });

    return () => {
      stopLoop();
      unsubActivity();
      obs.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('andm-theme-change', onThemeChange);
      cardEl.removeEventListener('pointerdown', onPointerDown);
      detachPointerListeners();
    };
  }, []);

  return (
    <div ref={stageRef} className="lanyard-badge-stage" data-frame-active={stageActive ? 'true' : 'false'}>
      {/* Verlet Lanyard Physics Canvas */}
      <canvas
        ref={ropeCanvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />

      {/* Interactive 3D Developer Pass Card */}
      <div
        ref={cardWrapperRef}
        data-cursor={t('lanyard_cursor_drag')}
        role="button"
        tabIndex={0}
        aria-label="Interactive 3D ANDM Developer ID Card — Drag to swing or click to flip"
        onMouseEnter={() => setCardHovered(true)}
        onMouseLeave={() => setCardHovered(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsFlipped((f) => !f);
          }
        }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '230px',
          height: '326px',
          transformOrigin: '50% 0%',
          transformStyle: 'preserve-3d',
          cursor: 'grab',
          zIndex: 3,
          willChange: 'transform',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* FRONT OF ID BADGE */}
          <div
            className="lanyard-badge-face"
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '14px',
              overflow: 'hidden',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              background: '#0b0b0e',
            }}
          >
            {/* Live WebGL Topographic + Iridescent Foil Shader Surface (CSS fallback if WebGL unavailable) */}
            {useCssCardBg ? (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(circle at 28% 24%, rgba(56, 189, 248, 0.16) 0%, transparent 52%), radial-gradient(circle at 76% 76%, rgba(254, 86, 49, 0.14) 0%, transparent 56%), linear-gradient(155deg, #12131a 0%, #09090d 55%, #0b0b0f 100%)',
                }}
              />
            ) : (
              <canvas
                ref={cardShaderRef}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  display: 'block',
                }}
              />
            )}

            {/* Top Lanyard Slot Cutout */}
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '42px',
                height: '6px',
                borderRadius: '999px',
                background: 'var(--bg-primary)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                zIndex: 2,
                transition: 'background-color 0.25s ease',
              }}
            />

            {/* Top-Left Official Symbol (logo2.svg / logo.svg) */}
            <div
              style={{
                position: 'absolute',
                top: '22px',
                left: '20px',
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <BrandMark
                variant="logo"
                tone={cardHovered ? 'accent' : 'mono'}
                glitch={false}
                height={17}
                ariaLabel="ANDM Logo"
              />
            </div>

            {/* Bottom-Left Developer Identity */}
            <div
              style={{
                position: 'absolute',
                bottom: '24px',
                left: '20px',
                right: '78px',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 500,
                  color: 'rgba(255, 255, 255, 0.65)',
                  marginBottom: '4px',
                }}
              >
                {t('lanyard_greeting')}
              </div>
              <div style={{ marginBottom: '7px' }}>
                <BrandMark
                  variant="stacked"
                  tone={cardHovered ? 'accent' : 'white'}
                  glitch={false}
                  height={22}
                  ariaLabel="ANDM"
                />
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.54rem',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'rgba(255, 255, 255, 0.5)',
                  borderTop: '1px solid rgba(255, 255, 255, 0.16)',
                  paddingTop: '5px',
                }}
              >
                {t('lanyard_role')}
              </div>
            </div>

            {/* Right Edge Giant Vertical Official Vector Wordmark (nama-singkat / nama-singkat2) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                right: '-10px',
                width: '74px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  transform: 'rotate(90deg)',
                  transformOrigin: 'center center',
                  flexShrink: 0,
                }}
              >
                <BrandMark
                  variant="wordmark"
                  tone={cardHovered ? 'accent' : 'white'}
                  glitch={false}
                  width={296}
                  ariaLabel="ANDM"
                />
              </div>
            </div>
          </div>

          {/* BACK OF ID BADGE (Revealed on Click/Tap Flip) */}
          <div
            className="lanyard-badge-face"
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '14px',
              overflow: 'hidden',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              background: 'linear-gradient(165deg, #121217 0%, #070709 100%)',
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              padding: '24px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              {/* Official Horizontal Lockup: logoxnama-singkat1.svg (Logo | ANDM) */}
              <div style={{ marginBottom: '16px' }}>
                <BrandMark
                  variant="horizontal"
                  tone="accent"
                  glitch={false}
                  height={22}
                  ariaLabel="ANDM"
                />
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.56rem',
                  letterSpacing: '0.16em',
                  color: 'rgba(255, 255, 255, 0.42)',
                  marginBottom: '8px',
                }}
              >
                {t('lanyard_back_tag')}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-grotesk)',
                  fontSize: '1.02rem',
                  fontWeight: 700,
                  color: '#ffffff',
                  marginBottom: '6px',
                }}
              >
                {t('lanyard_back_title')}
              </div>
              <p
                style={{
                  fontSize: '0.7rem',
                  lineHeight: 1.5,
                  color: 'rgba(255, 255, 255, 0.55)',
                }}
              >
                {t('lanyard_back_desc')}
              </p>
            </div>

            <div>
              {/* Brutalist Barcode Vector */}
              <svg
                width="100%"
                height="36"
                viewBox="0 0 180 36"
                fill="none"
                style={{ marginBottom: '10px' }}
              >
                {[
                  2, 7, 11, 18, 22, 29, 33, 36, 44, 50, 54, 62, 68, 73, 81, 86, 92, 99, 104, 112,
                  118, 125, 131, 138, 144, 151, 158, 164, 172,
                ].map((x, idx) => (
                  <rect
                    key={x}
                    x={x}
                    y="2"
                    width={idx % 3 === 0 ? '3.5' : '1.5'}
                    height="32"
                    fill={idx % 7 === 0 ? '#FE5631' : 'rgba(255,255,255,0.82)'}
                  />
                ))}
              </svg>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.56rem',
                  color: 'rgba(255, 255, 255, 0.45)',
                }}
              >
                <span>ID-ANDM-{new Date().getFullYear()}</span>
                <span>IDN // GMT+7</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Interactive Physics Prompt */}
      <div
        style={{
          position: 'absolute',
          bottom: '22px',
          left: 0,
          right: 0,
          width: '100%',
          padding: '0 0.75rem',
          textAlign: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: 'clamp(0.46rem, 2.15vw, 0.66rem)',
          letterSpacing: 'clamp(0.04em, 0.3vw, 0.2em)',
          lineHeight: 1.4,
          textTransform: 'uppercase',
          color: 'var(--text-subtle)',
          opacity: hasInteracted ? 0.45 : 0.8,
          transition: 'opacity 0.4s ease, color 0.25s ease',
          pointerEvents: 'none',
          whiteSpace: 'normal',
        }}
      >
        {t('lanyard_prompt')}
      </div>
    </div>
  );
}
