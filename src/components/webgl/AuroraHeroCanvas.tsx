'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  initPerformanceBootstrap,
  isPageActivityAllowed,
  subscribePageActivity,
} from '@/lib/performance';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform float u_light;

  // Compact 2D Simplex-like Value Noise
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    // Top-anchored coordinate space (y=1 is top of hero, y=0 is bottom)
    vec2 p = vec2((uv.x - 0.5) * aspect, 1.0 - uv.y);
    vec2 mouseP = vec2((u_mouse.x - 0.5) * aspect, 1.0 - u_mouse.y);

    // Interactive cursor warp
    float mouseDist = length(p - mouseP);
    vec2 warp = normalize(p - mouseP + 0.0001) * exp(-mouseDist * 3.2) * 0.08;

    float n1 = fbm(p * 1.65 + warp + vec2(u_time * 0.06, -u_time * 0.04));
    float n2 = fbm(p * 2.8 - warp + vec2(-u_time * 0.05, u_time * 0.03) + n1 * 0.65);

    // Dual-lobe top ambient aurora:
    // Left lobe: soft light neutral grey (abu-abu muda)
    // Right lobe: soft warm light orange (oren muda)
    vec2 leftCenter = vec2(-0.28 * aspect, 0.04);
    vec2 rightCenter = vec2(0.24 * aspect, 0.03);

    float leftGlow = exp(-length((p + vec2(n1 * 0.14 - 0.07, n2 * 0.1)) - leftCenter) * 2.15);
    float rightGlow = exp(-length((p + vec2(n2 * 0.14 - 0.07, n1 * 0.1)) - rightCenter) * 2.2);
    float centerCrown = exp(-length(vec2(p.x * 0.65, p.y + 0.05)) * 2.65);

    vec3 colLeft = vec3(0.55, 0.56, 0.58);
    vec3 colRight = vec3(0.84, 0.56, 0.36);
    vec3 colCrown = vec3(0.42, 0.40, 0.38);

    vec3 color = vec3(0.0);
    color += colLeft * leftGlow * (0.78 + 0.24 * n1);
    color += colRight * rightGlow * (0.78 + 0.24 * n2);
    color += colCrown * centerCrown * 0.16;

    // Interactive subtle cursor spotlight in the hero void
    float cursorHalo = exp(-mouseDist * 4.5) * 0.09;
    color += mix(colLeft, colRight, u_mouse.x) * cursorHalo * 1.35;

    // Vertical decay so bottom of hero dissolves seamlessly into pure #000000
    float verticalMask = smoothstep(0.92, 0.02, 1.0 - uv.y);
    color *= verticalMask;

    // Subtle procedural star-dust particles in the dark hero canvas
    vec2 starGrid = uv * vec2(aspect * 38.0, 38.0);
    vec2 gv = fract(starGrid) - 0.5;
    vec2 id = floor(starGrid);
    float rnd = hash(id);
    if (rnd > 0.965) {
      vec2 offset = (vec2(hash(id + 1.3), hash(id + 7.1)) - 0.5) * 0.6;
      float d = length(gv - offset);
      float twinkle = 0.5 + 0.5 * sin(u_time * (1.2 + rnd * 2.5) + rnd * 40.0);
      float spark = smoothstep(0.06, 0.0, d) * twinkle * 0.35 * smoothstep(0.02, 0.35, uv.y);
      color += vec3(0.92, 0.90, 0.88) * spark * (1.0 - u_light);
    }

    // Light mode pastel aurora blend: left light grey (abu-abu muda), right light orange (oren muda)
    vec3 lightBase = vec3(0.985, 0.985, 0.99);
    vec3 lightTintLeft = vec3(0.80, 0.81, 0.83);
    vec3 lightTintRight = vec3(1.0, 0.80, 0.64);
    vec3 lightColor = lightBase;
    lightColor = mix(lightColor, lightTintLeft, clamp(leftGlow * (0.68 + 0.2 * n1) * verticalMask, 0.0, 0.72));
    lightColor = mix(lightColor, lightTintRight, clamp(rightGlow * (0.68 + 0.2 * n2) * verticalMask, 0.0, 0.72));

    gl_FragColor = vec4(mix(color, lightColor, u_light), 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function AuroraHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [useCssFallback, setUseCssFallback] = useState(false);

  useEffect(() => {
    const perf = initPerformanceBootstrap();
    if (perf.disableWebGL || perf.tier === 'lite') {
      setUseCssFallback(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setUseCssFallback(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setUseCssFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setUseCssFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setUseCssFallback(true);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uLight = gl.getUniformLocation(program, 'u_light');

    let targetMouseX = 0.5;
    let targetMouseY = 0.78;
    let currentMouseX = 0.5;
    let currentMouseY = 0.78;
    let currentLight = document.documentElement.dataset.theme === 'light' ? 1.0 : 0.0;
    let isVisible = false;
    let pageAllowed = isPageActivityAllowed();
    let rafId = 0;
    let mouseAttached = false;
    let rectLeft = 0;
    let rectTop = 0;
    let rectWidth = 1;
    let rectHeight = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const rect = canvas.getBoundingClientRect();
      rectLeft = rect.left + window.scrollX;
      rectTop = rect.top + window.scrollY;
      rectWidth = Math.max(1, rect.width);
      rectHeight = Math.max(1, rect.height);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onMouseMove = (e: MouseEvent) => {
      targetMouseX = Math.min(1, Math.max(0, (e.pageX - rectLeft) / rectWidth));
      targetMouseY = Math.min(1, Math.max(0, 1.0 - (e.pageY - rectTop) / rectHeight));
    };

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      currentMouseX += (targetMouseX - currentMouseX) * 0.05;
      currentMouseY += (targetMouseY - currentMouseY) * 0.05;

      const isLightMode = document.documentElement.dataset.theme === 'light' ? 1.0 : 0.0;
      currentLight += (isLightMode - currentLight) * 0.18;

      const elapsed = (now - startTime) * 0.001;
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, currentMouseX, currentMouseY);
      gl.uniform1f(uLight, currentLight);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const render = (now: number) => {
      if (!isVisible || !pageAllowed) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(render);
    };

    const syncState = () => {
      const active = isVisible && pageAllowed;
      if (active) {
        if (!mouseAttached) {
          window.addEventListener('mousemove', onMouseMove, { passive: true });
          mouseAttached = true;
        }
        if (!rafId) {
          rafId = requestAnimationFrame(render);
        }
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (mouseAttached) {
          window.removeEventListener('mousemove', onMouseMove);
          mouseAttached = false;
        }
      }
    };

    resize();
    // Draw one initial frame immediately so first paint after preloader never flashes blank
    drawFrame(performance.now());
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        syncState();
      },
      { threshold: 0, rootMargin: '20px 0px' }
    );
    observer.observe(canvas);

    const unsubActivity = subscribePageActivity((allowed) => {
      pageAllowed = allowed;
      syncState();
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      unsubActivity();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      if (mouseAttached) window.removeEventListener('mousemove', onMouseMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  if (useCssFallback) {
    return <div className="aurora-css-fallback" aria-hidden="true" />;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
