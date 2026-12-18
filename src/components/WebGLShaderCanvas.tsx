import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { MaterialPreset } from '../data/atelierData';

interface WebGLShaderCanvasProps {
  preset: MaterialPreset;
  calmMode: boolean;
  mode: 'hero' | 'material';
  className?: string;
  onXrayChange?: (active: boolean) => void;
}

const TRAIL_CAPACITY = 24;
const CLICK_WAVE_CAPACITY = 6;

// Three.js GLSL3 automatically injects `#version 300 es`, `precision highp float;`,
// and standard ShaderMaterial attributes (`position`, `uv`) + matrices.
const VERTEX_SHADER = `
out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec2 uMouseVel;
uniform float uMouseEnergy;
uniform vec4 uTrail[${TRAIL_CAPACITY}];
uniform vec4 uClickWaves[${CLICK_WAVE_CAPACITY}];
uniform float uXray;
uniform float uViscosity;
uniform float uContourDensity;
uniform float uFlowSpeed;
uniform float uChromaticShift;
uniform float uAccentMix;
uniform vec3 uSurfaceTint;

in vec2 vUv;
out vec4 fragColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
   -0.577350269189626,
    0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec2 computeField(vec2 p, float t, float aspect) {
  vec2 q = vec2(p.x * aspect, p.y);

  // Smooth Gaussian pointer advection & viscous trail wake
  vec2 mouseDelta = vec2((p.x - uMouse.x) * aspect, p.y - uMouse.y);
  float mouseDistSq = dot(mouseDelta, mouseDelta);
  float pointerInfluence = exp(-mouseDistSq * 9.5);
  vec2 advect = -uMouseVel * pointerInfluence * 0.16;

  float trailSwell = 0.0;
  for (int i = 0; i < ${TRAIL_CAPACITY}; i++) {
    vec4 node = uTrail[i];
    float age = max(0.0, uTime - node.w);
    float vel = node.z;
    if (vel > 0.001 && age < 3.4) {
      vec2 d = vec2((p.x - node.x) * aspect, p.y - node.y);
      float distSq = dot(d, d);
      float dist = sqrt(distSq);
      float onset = smoothstep(0.0, 0.18, age);
      float decay = onset * exp(-age * (0.9 + uViscosity * 0.9)) * exp(-distSq * 6.8);
      float swell = cos(dist * 10.5 - age * 3.8) * 0.55 + 0.45;
      trailSwell += swell * decay * vel * 0.24;
      advect += d * (decay * vel * 0.12);
    }
  }

  // Click-originated propagating circular ripples
  float clickRipple = 0.0;
  float waveCrest = 0.0;
  for (int i = 0; i < ${CLICK_WAVE_CAPACITY}; i++) {
    vec4 cw = uClickWaves[i];
    float age = max(0.0, uTime - cw.z);
    float strength = cw.w;
    if (strength > 0.001 && age < 4.5) {
      vec2 d = vec2((p.x - cw.x) * aspect, p.y - cw.y);
      float dist = length(d);
      float radius = age * 0.62;
      float ringDist = dist - radius;
      float onset = smoothstep(0.0, 0.06, age);
      float env = onset * exp(-age * 0.72) * exp(-(ringDist * ringDist) * 18.0);
      float osc = cos(ringDist * 26.0);
      clickRipple += osc * env * strength * 0.46;
      waveCrest += max(0.0, osc) * env * strength;
      if (dist > 0.0005) {
        advect += (d / dist) * (osc * env * strength * 0.045);
      }
    }
  }

  vec2 flowed = q + advect;
  float warpA = snoise(flowed * 1.35 + vec2(t * 0.12, -t * 0.09));
  float warpB = snoise(flowed * 2.4 + vec2(-t * 0.08, t * 0.13) + warpA * 0.52);

  float pointerPull = pointerInfluence * (0.12 + uMouseEnergy * 0.22);
  float val = warpA * 0.55 + warpB * 0.35 + trailSwell + clickRipple + pointerPull;

  return vec2(val, clamp(waveCrest, 0.0, 1.5));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float t = uTime * uFlowSpeed;

  vec2 centerData = computeField(vUv, t, aspect);
  float fCenter = centerData.x;
  float waveCrest = centerData.y;
  float fShift  = computeField(vUv + vec2(uChromaticShift, -uChromaticShift * 0.6), t, aspect).x;

  // Crisp GLSL3 fwidth iso-contours with silky edge anti-aliasing
  float scaled = fCenter * uContourDensity;
  float contourDist = abs(fract(scaled - 0.5) - 0.5) / max(fwidth(scaled), 0.0001);
  float contourLine = 1.0 - smoothstep(0.0, 1.55, contourDist);

  // Secondary major index contour every 4th band
  float majorScaled = fCenter * (uContourDensity * 0.25);
  float majorDist = abs(fract(majorScaled - 0.5) - 0.5) / max(fwidth(majorScaled), 0.0001);
  float majorLine = 1.0 - smoothstep(0.0, 1.8, majorDist);

  // Chromatic accent edge along high-velocity disturbances & expanding ripples
  float energyDiff = clamp(abs(fCenter - fShift) * 6.5 + waveCrest * 0.9, 0.0, 1.0);

  // Subtle architectural grid reference lines
  vec2 gridUv = vec2(vUv.x * aspect, vUv.y) * 6.0;
  vec2 gridCell = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), 0.0001);
  float gridLine = 1.0 - min(min(gridCell.x, gridCell.y), 1.0);

  vec3 obsidian = vec3(0.043, 0.043, 0.047);
  vec3 baseCol = mix(obsidian, uSurfaceTint, clamp(fCenter * 0.5 + 0.5, 0.0, 1.0));

  vec3 contourInk = vec3(0.86, 0.85, 0.82);
  vec3 orangeAccent = vec3(0.902, 0.231, 0.122); // #E63B1F

  vec3 standardCol = baseCol;
  standardCol = mix(standardCol, vec3(0.18, 0.18, 0.2), gridLine * 0.16);
  standardCol = mix(standardCol, contourInk, contourLine * 0.34);
  standardCol = mix(standardCol, vec3(0.97, 0.965, 0.95), majorLine * 0.58);

  float accentMask = clamp((majorLine * energyDiff * 1.45 + waveCrest * 0.35) * uAccentMix, 0.0, 1.0);
  standardCol = mix(standardCol, orangeAccent, accentMask);

  // Architectural X-Ray Vision Pass: radiographic attenuation, inner sub-strata & CAD grid
  float gradSlope = length(vec2(dFdx(fCenter), dFdy(fCenter))) * 48.0;
  float xrayDensity = clamp(gradSlope, 0.0, 1.0);

  float innerScaled = fShift * (uContourDensity * 1.75);
  float innerDist = abs(fract(innerScaled - 0.5) - 0.5) / max(fwidth(innerScaled), 0.0001);
  float innerLine = 1.0 - smoothstep(0.0, 1.45, innerDist);

  vec2 subGridUv = vec2(vUv.x * aspect, vUv.y) * 18.0;
  vec2 subGridCell = abs(fract(subGridUv - 0.5) - 0.5) / max(fwidth(subGridUv), 0.0001);
  float subGridLine = 1.0 - min(min(subGridCell.x, subGridCell.y), 1.0);

  vec3 xrayVoid = vec3(0.025, 0.032, 0.044);
  vec3 xrayBone = vec3(0.94, 0.95, 0.96);
  vec3 xrayCool = vec3(0.56, 0.66, 0.78);

  vec3 xrayCol = mix(xrayVoid, vec3(0.11, 0.145, 0.19), xrayDensity * 0.85);
  xrayCol = mix(xrayCol, xrayCool, subGridLine * 0.18);
  xrayCol = mix(xrayCol, xrayBone, gridLine * 0.38);
  xrayCol = mix(xrayCol, xrayCool, innerLine * 0.42);
  xrayCol = mix(xrayCol, xrayBone, contourLine * 0.78);
  xrayCol = mix(xrayCol, vec3(1.0), majorLine * 0.92);
  xrayCol = mix(xrayCol, orangeAccent, clamp(waveCrest * 0.7 + majorLine * xrayDensity * 0.45, 0.0, 1.0));

  vec3 col = mix(standardCol, xrayCol, uXray);

  // Vignette framing
  float vig = smoothstep(1.25, 0.25, length((vUv - 0.5) * vec2(1.0, 0.85)));
  col *= mix(0.68, 1.0, vig);

  fragColor = vec4(col, 1.0);
}
`;

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function checkWebGL2Available(): boolean {
  if (typeof document === 'undefined') return false;
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return false;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}

export default function WebGLShaderCanvas({
  preset,
  calmMode,
  mode,
  className = '',
  onXrayChange,
}: WebGLShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef(preset);
  presetRef.current = preset;
  const onXrayChangeRef = useRef(onXrayChange);
  onXrayChangeRef.current = onXrayChange;

  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (calmMode || !checkWebGL2Available()) {
      setFallbackActive(true);
      return;
    }

    setFallbackActive(false);

    const isSoftwareGl = detectSoftwareGl();
    const initialMaxDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    let currentDpr = initialMaxDpr;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(currentDpr);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'crosshair';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const trailBuffer: THREE.Vector4[] = Array.from(
      { length: TRAIL_CAPACITY },
      () => new THREE.Vector4(0.5, 0.5, 0, -10)
    );
    let trailHead = 0;

    const clickWavesBuffer: THREE.Vector4[] = Array.from(
      { length: CLICK_WAVE_CAPACITY },
      () => new THREE.Vector4(0.5, 0.5, -10, 0)
    );
    let clickWaveHead = 0;

    const initialUniforms = presetRef.current.shaderUniforms;
    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width * currentDpr, height * currentDpr) },
      uMouse: { value: new THREE.Vector2(0.52, 0.48) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uMouseEnergy: { value: 0 },
      uTrail: { value: trailBuffer },
      uClickWaves: { value: clickWavesBuffer },
      uXray: { value: 0 },
      uViscosity: { value: initialUniforms.viscosity },
      uContourDensity: { value: initialUniforms.contourDensity },
      uFlowSpeed: { value: initialUniforms.flowSpeed },
      uChromaticShift: { value: initialUniforms.chromaticShift },
      uAccentMix: { value: initialUniforms.accentMix },
      uSurfaceTint: { value: new THREE.Vector3(...initialUniforms.surfaceTint) },
    };

    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer & damping state (zero GC in loop)
    const targetMouse = new THREE.Vector2(0.52, 0.48);
    const prevDampedMouse = new THREE.Vector2(0.52, 0.48);
    const targetVel = new THREE.Vector2(0, 0);
    let targetEnergy = 0;
    let lastTrailStamp = 0;
    let xrayTarget = 0;
    let lastDownPointerType = 'mouse';

    // Lifecycle & adaptive DPR state
    let disposed = false;
    let isVisible = true;
    let contextLost = false;
    let frameId = 0;
    let lastTimestamp = performance.now();
    let elapsedSimTime = 0;

    // Rolling frame-time buffer (16 samples)
    const frameWindow = new Float32Array(16);
    let frameSamples = 0;
    let frameIdx = 0;
    let dprCooldown = 0;

    const updateSize = () => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      renderer.setPixelRatio(currentDpr);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w * currentDpr, h * currentDpr);
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const handlePointerEnter = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1);
      targetMouse.set(nx, ny);
      uniforms.uMouse.value.set(nx, ny);
      prevDampedMouse.set(nx, ny);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1);
      targetMouse.set(nx, ny);
    };

    const triggerClickRippleAndXray = (nx: number, ny: number) => {
      targetMouse.set(nx, ny);
      targetEnergy = 1.2;
      clickWavesBuffer[clickWaveHead].set(nx, ny, elapsedSimTime, 1.15);
      clickWaveHead = (clickWaveHead + 1) % CLICK_WAVE_CAPACITY;
      xrayTarget = xrayTarget > 0.5 ? 0 : 1;
      onXrayChangeRef.current?.(xrayTarget > 0.5);
    };

    const handlePointerDown = (e: PointerEvent) => {
      lastDownPointerType = e.pointerType;
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1);
      triggerClickRippleAndXray(nx, ny);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (lastDownPointerType !== 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1);
      triggerClickRippleAndXray(nx, ny);
    };

    canvas.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerdown', handlePointerDown, { passive: true });
    canvas.addEventListener('click', handleCanvasClick, { passive: true });

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      setFallbackActive(true);
    };

    const handleContextRestored = () => {
      contextLost = false;
      setFallbackActive(false);
      lastTimestamp = performance.now();
      scheduleNextFrame();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !isVisible || contextLost) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const scheduleNextFrame = () => {
      if (disposed || !isVisible || contextLost || document.hidden) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || !isVisible || contextLost || document.hidden) return;

      const now = performance.now();
      const rawDtMs = now - lastTimestamp;
      lastTimestamp = now;

      // Ignore large tab-switch / offscreen spikes in rolling frame-time average
      if (rawDtMs > 0 && rawDtMs < 150) {
        frameWindow[frameIdx] = rawDtMs;
        frameIdx = (frameIdx + 1) % frameWindow.length;
        if (frameSamples < frameWindow.length) frameSamples++;

        if (dprCooldown > 0) {
          dprCooldown -= rawDtMs;
        } else if (!isSoftwareGl && frameSamples === frameWindow.length && currentDpr > 0.75) {
          let sum = 0;
          for (let i = 0; i < frameWindow.length; i++) sum += frameWindow[i];
          const avgMs = sum / frameWindow.length;
          if (avgMs > 28) {
            currentDpr = currentDpr > 1.0 ? 1.0 : 0.75;
            dprCooldown = 2500;
            updateSize();
          }
        }
      }

      const dt = Math.min(rawDtMs / 1000, 0.05);
      elapsedSimTime += dt;

      // Smoothly damp pointer + compute viscous velocity from damped motion
      const pUniforms = presetRef.current.shaderUniforms;
      const dampRate = 6.5;

      uniforms.uTime.value = elapsedSimTime;
      uniforms.uMouse.value.x = THREE.MathUtils.damp(uniforms.uMouse.value.x, targetMouse.x, 12, dt);
      uniforms.uMouse.value.y = THREE.MathUtils.damp(uniforms.uMouse.value.y, targetMouse.y, 12, dt);

      const safeDt = Math.max(dt, 0.004);
      const vx = THREE.MathUtils.clamp((uniforms.uMouse.value.x - prevDampedMouse.x) / safeDt, -2.5, 2.5);
      const vy = THREE.MathUtils.clamp((uniforms.uMouse.value.y - prevDampedMouse.y) / safeDt, -2.5, 2.5);
      prevDampedMouse.copy(uniforms.uMouse.value);

      targetVel.set(vx, vy);
      uniforms.uMouseVel.value.x = THREE.MathUtils.damp(uniforms.uMouseVel.value.x, targetVel.x, 8, dt);
      uniforms.uMouseVel.value.y = THREE.MathUtils.damp(uniforms.uMouseVel.value.y, targetVel.y, 8, dt);

      const speed = Math.min(Math.hypot(vx, vy) * 0.45, 1.15);
      targetEnergy = Math.min(Math.max(THREE.MathUtils.damp(targetEnergy, 0, 2.6, dt), speed), 1.15);
      uniforms.uMouseEnergy.value = THREE.MathUtils.damp(
        uniforms.uMouseEnergy.value,
        targetEnergy,
        7,
        dt
      );

      // Stamp smoothly along the damped cursor path every ~22ms
      if (elapsedSimTime - lastTrailStamp > 0.022 && speed > 0.02) {
        trailBuffer[trailHead].set(
          uniforms.uMouse.value.x,
          uniforms.uMouse.value.y,
          speed,
          elapsedSimTime
        );
        trailHead = (trailHead + 1) % TRAIL_CAPACITY;
        lastTrailStamp = elapsedSimTime;
      }

      uniforms.uXray.value = THREE.MathUtils.damp(uniforms.uXray.value, xrayTarget, 5.5, dt);

      uniforms.uViscosity.value = THREE.MathUtils.damp(
        uniforms.uViscosity.value,
        pUniforms.viscosity,
        dampRate,
        dt
      );
      uniforms.uContourDensity.value = THREE.MathUtils.damp(
        uniforms.uContourDensity.value,
        pUniforms.contourDensity,
        dampRate,
        dt
      );
      uniforms.uFlowSpeed.value = THREE.MathUtils.damp(
        uniforms.uFlowSpeed.value,
        pUniforms.flowSpeed,
        dampRate,
        dt
      );
      uniforms.uChromaticShift.value = THREE.MathUtils.damp(
        uniforms.uChromaticShift.value,
        pUniforms.chromaticShift,
        dampRate,
        dt
      );
      uniforms.uAccentMix.value = THREE.MathUtils.damp(
        uniforms.uAccentMix.value,
        pUniforms.accentMix,
        dampRate,
        dt
      );

      uniforms.uSurfaceTint.value.x = THREE.MathUtils.damp(
        uniforms.uSurfaceTint.value.x,
        pUniforms.surfaceTint[0],
        dampRate,
        dt
      );
      uniforms.uSurfaceTint.value.y = THREE.MathUtils.damp(
        uniforms.uSurfaceTint.value.y,
        pUniforms.surfaceTint[1],
        dampRate,
        dt
      );
      uniforms.uSurfaceTint.value.z = THREE.MathUtils.damp(
        uniforms.uSurfaceTint.value.z,
        pUniforms.surfaceTint[2],
        dampRate,
        dt
      );

      renderer.render(scene, camera);
      scheduleNextFrame();
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextVisible = entry.isIntersecting;
        if (nextVisible && !isVisible) {
          isVisible = true;
          lastTimestamp = performance.now();
          scheduleNextFrame();
        } else if (!nextVisible && isVisible) {
          isVisible = false;
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      if (!document.hidden && isVisible && !contextLost) {
        lastTimestamp = performance.now();
        scheduleNextFrame();
      } else {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Initial draw
    renderer.render(scene, camera);
    scheduleNextFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvas.removeEventListener('pointerenter', handlePointerEnter);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('click', handleCanvasClick);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.remove(quad);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [calmMode, mode]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-[#0B0B0C] ${className}`}
      aria-label={
        mode === 'hero'
          ? 'Interactive architectural fluid topography canvas'
          : `Synchronized material response preview for ${preset.name}`
      }
    >
      {fallbackActive && (
        <div className="absolute inset-0 flex flex-col justify-between p-6 bg-[#0B0B0C] text-[#F7F6F2]">
          <svg
            viewBox="0 0 800 480"
            className="w-full h-full opacity-75"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <pattern id={`swiss-grid-${mode}`} width="64" height="64" patternUnits="userSpaceOnUse">
                <path
                  d="M 64 0 L 0 0 0 64"
                  fill="none"
                  stroke="rgba(247,246,242,0.1)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="800" height="480" fill={`url(#swiss-grid-${mode})`} />
            {Array.from({ length: 12 }).map((_, idx) => {
              const offset = idx * 22;
              return (
                <path
                  key={idx}
                  d={`M -40 ${110 + offset} C 180 ${65 + offset * 0.7}, 360 ${
                    195 + offset * 0.5
                  }, 560 ${125 + offset * 0.8} S 760 ${180 + offset * 0.4}, 840 ${135 + offset}`}
                  fill="none"
                  stroke={idx === 4 ? '#E63B1F' : 'rgba(247,246,242,0.38)'}
                  strokeWidth={idx === 4 ? 1.75 : 1}
                />
              );
            })}
          </svg>
          <div className="relative z-10 flex items-center justify-between text-xs font-mono text-[#F7F6F2]/70">
            <span>Static Topographic Projection</span>
            <span>{preset.name}</span>
          </div>
        </div>
      )}
    </div>
  );
}
