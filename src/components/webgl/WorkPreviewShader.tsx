'use client';

import React, { useEffect, useRef } from 'react';

export interface WorkShaderItem {
  id: string;
  title: string;
  category: string;
  year: string;
  accentA: string;
  accentB: string;
  code: string;
}

interface WorkPreviewShaderProps {
  items: WorkShaderItem[];
  activeIndex: number | null;
  pointerPos: { x: number; y: number };
}

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_tex;
  uniform float u_time;
  uniform vec2 u_velo;
  uniform float u_hover;

  void main() {
    vec2 uv = v_uv;

    // Liquid wave displacement driven by cursor velocity + time
    float waveX = sin(uv.y * 9.0 + u_time * 3.8) * u_velo.x * 0.045;
    float waveY = cos(uv.x * 8.0 + u_time * 3.2) * u_velo.y * 0.045;
    float ripple = sin(length(uv - 0.5) * 16.0 - u_time * 5.0) * 0.006 * (1.0 - u_hover * 0.4);

    vec2 dispUv = clamp(uv + vec2(waveX + ripple, waveY + ripple), 0.005, 0.995);

    // Subtle RGB Chromatic Aberration proportional to cursor velocity
    float shift = clamp(length(u_velo) * 0.022 + 0.0025, 0.0, 0.028);
    float r = texture2D(u_tex, clamp(dispUv + vec2(shift, 0.0), 0.005, 0.995)).r;
    float g = texture2D(u_tex, dispUv).g;
    float b = texture2D(u_tex, clamp(dispUv - vec2(shift, 0.0), 0.005, 0.995)).b;

    vec3 col = vec3(r, g, b);

    // Subtle scanline & vignette polish
    float vig = smoothstep(0.95, 0.25, length(uv - 0.5));
    col *= 0.82 + 0.18 * vig;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createArtworkCanvas(item: WorkShaderItem, index: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  // Base dark gradient
  const grad = ctx.createLinearGradient(0, 0, 640, 400);
  grad.addColorStop(0, '#09090d');
  grad.addColorStop(0.55, item.accentA);
  grad.addColorStop(1, '#050507');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 400);

  // Radial orb highlight
  const orb = ctx.createRadialGradient(460, 130, 10, 460, 130, 260);
  orb.addColorStop(0, item.accentB);
  orb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 640, 400);

  // Brutalist architectural grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1;
  for (let x = 40; x < 640; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 400);
    ctx.stroke();
  }
  for (let y = 40; y < 400; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(640, y);
    ctx.stroke();
  }

  // Unique geometric motif per project
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = 1.5;
  if (index % 3 === 0) {
    for (let r = 36; r <= 150; r += 28) {
      ctx.beginPath();
      ctx.arc(470, 195, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (index % 3 === 1) {
    for (let i = 0; i < 6; i++) {
      ctx.strokeRect(360 + i * 14, 75 + i * 14, 190 - i * 28, 190 - i * 28);
    }
  } else {
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const x = 330 + i * 22;
      const y = 200 + Math.sin(i * 0.8) * 85;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Giant cropped brutalist index number in Ragick
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.font = '180px "Ragick", sans-serif';
  ctx.fillText(`0${index + 1}`, 28, 210);

  // Top metadata bar in Ragick
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '15px "Ragick", sans-serif';
  ctx.fillText(`// ${item.code}`, 34, 44);
  ctx.fillText(item.year, 548, 44);

  // Bottom editorial title lockup in Ragick
  ctx.fillStyle = '#ffffff';
  ctx.font = '36px "Ragick", sans-serif';
  ctx.fillText(item.title.toUpperCase(), 34, 332);

  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.font = '15px "Ragick", sans-serif';
  ctx.fillText(item.category, 34, 362);

  return c;
}

export function WorkPreviewShader({ items, activeIndex, pointerPos }: WorkPreviewShaderProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    currX: 0,
    currY: 0,
    targetX: 0,
    targetY: 0,
    veloX: 0,
    veloY: 0,
    activeIdx: -1,
  });

  useEffect(() => {
    stateRef.current.targetX = pointerPos.x;
    stateRef.current.targetY = pointerPos.y;
  }, [pointerPos.x, pointerPos.y]);

  useEffect(() => {
    stateRef.current.activeIdx = activeIndex ?? -1;
  }, [activeIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
    if (!gl) return;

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

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Pre-generate WebGL textures for each project
    const textures = items.map((item, idx) => {
      const tex = gl.createTexture();
      const art = createArtworkCanvas(item, idx);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
      return tex;
    });

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uVelo = gl.getUniformLocation(prog, 'u_velo');
    const uHover = gl.getUniformLocation(prog, 'u_hover');

    canvas.width = 640;
    canvas.height = 400;
    gl.viewport(0, 0, 640, 400);

    let rafId = 0;
    let lastBound = -1;
    let cancelled = false;
    const t0 = performance.now();

    // Re-rasterize WebGL artwork textures once the Ragick typeface is guaranteed ready
    if (typeof document !== 'undefined' && document.fonts) {
      Promise.all([
        document.fonts.load('36px "Ragick"'),
        document.fonts.load('180px "Ragick"'),
        document.fonts.ready,
      ])
        .then(() => {
          if (cancelled) return;
          items.forEach((item, idx) => {
            const tex = textures[idx];
            if (!tex) return;
            const art = createArtworkCanvas(item, idx);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
          });
          lastBound = -1;
        })
        .catch(() => {});
    }

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const st = stateRef.current;

      const dx = st.targetX - st.currX;
      const dy = st.targetY - st.currY;
      st.currX += dx * 0.14;
      st.currY += dy * 0.14;

      st.veloX = Math.max(-1.5, Math.min(1.5, dx * 0.012));
      st.veloY = Math.max(-1.5, Math.min(1.5, dy * 0.012));

      if (wrapperRef.current) {
        const tilt = Math.max(-7, Math.min(7, dx * 0.04));
        wrapperRef.current.style.transform = `translate3d(${st.currX + 26}px, ${st.currY - 110}px, 0) rotate(${tilt}deg) scale(${
          st.activeIdx >= 0 ? 1 : 0.84
        })`;
        wrapperRef.current.style.opacity = st.activeIdx >= 0 ? '1' : '0';
      }

      if (st.activeIdx >= 0 && textures[st.activeIdx]) {
        if (lastBound !== st.activeIdx) {
          gl.bindTexture(gl.TEXTURE_2D, textures[st.activeIdx]);
          lastBound = st.activeIdx;
        }
        gl.uniform1f(uTime, (now - t0) * 0.001);
        gl.uniform2f(uVelo, st.veloX, st.veloY);
        gl.uniform1f(uHover, 1.0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      textures.forEach((t) => t && gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [items]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '310px',
        height: '194px',
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85)',
        pointerEvents: 'none',
        zIndex: 60,
        opacity: 0,
        transition: 'opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'transform, opacity',
      }}
      className="work-preview-floating"
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
      <style>{`
        @media (max-width: 900px), (hover: none) {
          .work-preview-floating {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

