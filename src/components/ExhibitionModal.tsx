import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Layers, X } from 'lucide-react';
import type { SpatialProject } from '../data/atelierData';

interface ExhibitionModalProps {
  project: SpatialProject | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onCommissionFromProject: (project: SpatialProject) => void;
}

const MAX_SOBEL_WIDTH = 1200;

function computeSobelDraftingCanvas(
  img: HTMLImageElement
): HTMLCanvasElement | null {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  if (!naturalW || !naturalH) return null;

  const scale = Math.min(1, MAX_SOBEL_WIDTH / naturalW);
  const w = Math.max(1, Math.round(naturalW * scale));
  const h = Math.max(1, Math.round(naturalH * scale));

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) return null;

  srcCtx.drawImage(img, 0, 0, w, h);
  const srcData = srcCtx.getImageData(0, 0, w, h);
  const pixels = srcData.data;

  // Luminance buffer
  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
    lum[i] = 0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2];
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  const outData = outCtx.createImageData(w, h);
  const out = outData.data;

  // Sobel 3x3 gradient pass -> Swiss architectural blueprint aesthetic
  const gridStep = Math.max(36, Math.round(w / 18));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;

      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        out[p] = 11;
        out[p + 1] = 14;
        out[p + 2] = 20;
        out[p + 3] = 255;
        continue;
      }

      const tl = lum[(y - 1) * w + (x - 1)];
      const tc = lum[(y - 1) * w + x];
      const tr = lum[(y - 1) * w + (x + 1)];
      const ml = lum[y * w + (x - 1)];
      const mr = lum[y * w + (x + 1)];
      const bl = lum[(y + 1) * w + (x - 1)];
      const bc = lum[(y + 1) * w + x];
      const br = lum[(y + 1) * w + (x + 1)];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.85);

      const isEdge = mag > 36;
      const isStrongEdge = mag > 118;
      const isGridLine = x % gridStep === 0 || y % gridStep === 0;

      // Base dark drafting vellum (#0B0E14)
      let r = 11;
      let g = 14;
      let b = 20;

      if (isGridLine) {
        r = 34;
        g = 42;
        b = 58;
      }

      if (isEdge) {
        const edgeStrength = Math.min(1, (mag - 36) / 140);
        // Subtle crisp white/ivory architectural linework
        r = Math.round(r + (242 - r) * edgeStrength);
        g = Math.round(g + (240 - g) * edgeStrength);
        b = Math.round(b + (234 - b) * edgeStrength);
      }

      // Highlight sharp structural silhouettes with subtle International Orange datum trace
      if (isStrongEdge && (x + y) % 5 === 0) {
        r = 230;
        g = 59;
        b = 31;
      }

      out[p] = r;
      out[p + 1] = g;
      out[p + 2] = b;
      out[p + 3] = 255;
    }
  }

  outCtx.putImageData(outData, 0, 0);

  // Add precision drafting crosshairs and scale ticks on top of Sobel buffer
  outCtx.strokeStyle = 'rgba(230, 59, 31, 0.55)';
  outCtx.lineWidth = 1;
  for (let gx = gridStep * 2; gx < w - gridStep; gx += gridStep * 3) {
    for (let gy = gridStep * 2; gy < h - gridStep; gy += gridStep * 3) {
      outCtx.beginPath();
      outCtx.moveTo(gx - 6, gy);
      outCtx.lineTo(gx + 6, gy);
      outCtx.moveTo(gx, gy - 6);
      outCtx.lineTo(gx, gy + 6);
      outCtx.stroke();
    }
  }

  return outCanvas;
}

export default function ExhibitionModal({
  project,
  onClose,
  onNavigate,
  onCommissionFromProject,
}: ExhibitionModalProps) {
  const [splitPercent, setSplitPercent] = useState(42);
  const [sobelReady, setSobelReady] = useState(false);
  const [sobelError, setSobelError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sobelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Focus capture & restoration + keyboard navigation / focus trap
  useEffect(() => {
    if (!project) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus close button on mount
    const timer = window.setTimeout(() => {
      const closeBtn = dialogRef.current?.querySelector<HTMLElement>('[data-close-modal]');
      closeBtn?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate('prev');
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate('next');
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [project, onClose, onNavigate]);

  // Compute real-time Sobel drafting buffer when project changes
  useEffect(() => {
    if (!project) return;
    let cancelled = false;
    setSobelReady(false);
    setSobelError(false);

    const img = new Image();
    img.src = project.imagePath;
    img.onload = () => {
      if (cancelled) return;
      const computed = computeSobelDraftingCanvas(img);
      const target = sobelCanvasRef.current;
      if (!computed || !target) {
        setSobelError(true);
        return;
      }
      target.width = computed.width;
      target.height = computed.height;
      const ctx = target.getContext('2d');
      if (!ctx) {
        setSobelError(true);
        return;
      }
      ctx.drawImage(computed, 0, 0);
      setSobelReady(true);
    };
    img.onerror = () => {
      if (!cancelled) setSobelError(true);
    };

    return () => {
      cancelled = true;
    };
  }, [project]);

  if (!project) return null;

  const updateSplitFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.round(
      Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    );
    setSplitPercent(pct);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0B0C]/92 flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exhibition-modal-title"
        className="w-full max-w-[1220px] bg-[#141416] text-[#F7F6F2] border border-[#F7F6F2]/15 my-auto"
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4 border-b border-[#F7F6F2]/15">
          <div className="flex items-center gap-3 text-xs font-mono text-[#F7F6F2]/70 min-w-0">
            <span className="tabular-nums text-[#E63B1F] shrink-0">Plate {project.index}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.location}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline tabular-nums">{project.year}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Previous architectural work"
              className="w-11 h-11 inline-flex items-center justify-center border border-[#F7F6F2]/15 hover:border-[#E63B1F] text-[#F7F6F2] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Next architectural work"
              className="w-11 h-11 inline-flex items-center justify-center border border-[#F7F6F2]/15 hover:border-[#E63B1F] text-[#F7F6F2] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              data-close-modal
              onClick={onClose}
              aria-label="Close exhibition plate"
              className="w-11 h-11 inline-flex items-center justify-center bg-[#F7F6F2] text-[#0B0B0C] hover:bg-[#E63B1F] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Sobel Blueprint Scrubber Viewport */}
          <div className="lg:col-span-8 border-b lg:border-b-0 lg:border-r border-[#F7F6F2]/15 bg-[#0B0B0C] p-4 sm:p-6">
            <div
              ref={stageRef}
              style={{ touchAction: 'none' }}
              onPointerDown={(e) => {
                setIsDragging(true);
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                updateSplitFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!isDragging) return;
                updateSplitFromClientX(e.clientX);
              }}
              onPointerUp={(e) => {
                setIsDragging(false);
                if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
                  (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
                }
              }}
              onPointerCancel={() => setIsDragging(false)}
              className="relative w-full aspect-[16/10] overflow-hidden select-none cursor-ew-resize border border-[#F7F6F2]/10 bg-[#0B0B0C]"
            >
              {/* Base Photograph */}
              <img
                src={project.imagePath}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block pointer-events-none"
              />

              {/* Real-Time Sobel Edge Blueprint Layer clipped to splitPercent */}
              <div
                className="absolute inset-0 pointer-events-none overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              >
                <canvas
                  ref={sobelCanvasRef}
                  className={`w-full h-full object-cover block ${sobelReady ? 'opacity-100' : 'opacity-0'}`}
                />
                {sobelError && (
                  <div className="absolute inset-0 bg-[#0B0E14] flex items-center justify-center text-xs font-mono text-[#F7F6F2]/70">
                    Drafting filter unavailable for this plate
                  </div>
                )}
              </div>

              {/* Scrubber Divider Line */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-px bg-[#E63B1F] pointer-events-none"
                style={{ left: `${splitPercent}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-[#0B0B0C] border border-[#E63B1F] flex items-center justify-center text-[#F7F6F2]">
                  <Layers className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Crisp Corner Readouts */}
              <div className="absolute top-3 left-3 px-2 py-1 bg-[#0B0B0C]/90 border border-[#F7F6F2]/15 text-[11px] font-mono text-[#F7F6F2] pointer-events-none">
                Sobel Drafting Edge
              </div>
              <div className="absolute top-3 right-3 px-2 py-1 bg-[#0B0B0C]/90 border border-[#F7F6F2]/15 text-[11px] font-mono text-[#F7F6F2] pointer-events-none">
                Photographic Plate
              </div>
            </div>

            {/* Dedicated Range Control for Keyboard & Mobile Precision */}
            <div className="mt-4 flex items-center gap-4">
              <label
                htmlFor="sobel-scrubber"
                className="text-xs font-mono text-[#F7F6F2]/75 whitespace-nowrap shrink-0"
              >
                Blueprint Overlay
              </label>
              <input
                id="sobel-scrubber"
                type="range"
                min={0}
                max={100}
                value={splitPercent}
                onChange={(e) => setSplitPercent(Number(e.target.value))}
                style={{ touchAction: 'none' }}
                className="swiss-range w-full h-6"
              />
              <span className="font-mono text-xs tabular-nums text-[#E63B1F] w-10 text-right shrink-0">
                {splitPercent}%
              </span>
            </div>
          </div>

          {/* Architectural Monograph Details */}
          <div className="lg:col-span-4 p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-[#F7F6F2]/60 mb-2">
                {project.typologyLabel} <span aria-hidden="true">·</span> {project.client}
              </p>
              <h2
                id="exhibition-modal-title"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F7F6F2] mb-4"
                style={{ textWrap: 'balance' }}
              >
                {project.title}
              </h2>
              <p className="text-sm sm:text-base text-[#F7F6F2]/80 leading-relaxed mb-6">
                {project.summary}
              </p>

              <div className="border-t border-[#F7F6F2]/15 pt-4 space-y-3 text-xs">
                <div className="flex justify-between gap-4">
                  <span className="text-[#F7F6F2]/60">Clear Span</span>
                  <span className="font-mono tabular-nums text-[#F7F6F2]">{project.spanMeters}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#F7F6F2]/60">Footprint</span>
                  <span className="font-mono tabular-nums text-[#F7F6F2]">{project.areaSqm}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#F7F6F2]/60">Grid Module</span>
                  <span className="font-mono text-right text-[#F7F6F2]">
                    {project.blueprintSpecs.gridModules}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#F7F6F2]/60">Actuation</span>
                  <span className="text-right text-[#F7F6F2]">
                    {project.blueprintSpecs.actuationType}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F7F6F2]/15">
                <p className="text-xs font-mono text-[#F7F6F2]/55 mb-1.5">Structural Load Path</p>
                <p className="text-xs text-[#F7F6F2]/85 leading-relaxed">
                  {project.blueprintSpecs.loadPath}. {project.structuralNote}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onCommissionFromProject(project)}
              className="w-full min-h-[44px] px-5 py-3 bg-[#E63B1F] text-white text-sm font-semibold hover:bg-[#c82f16] transition-colors cursor-pointer whitespace-nowrap"
            >
              Request Similar Commission
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
