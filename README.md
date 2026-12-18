# Kronvall Atelier

A kinetic architecture and spatial design studio showcase built with Swiss editorial typography, a synchronized Three.js WebGL2/GLSL3 fluid-contour shader stage, a real-time Sobel drafting-filter blueprint scrubber, and a locally validated commission brief drawer — hosted at kronvall.ai.studio.

## Highlights

- **WebGL2 / GLSL3 Fluid Contour Stage**: Interactive fluid topography driven by damped pointer advection, a 24-node viscous trail ring buffer, click-originated radial ripple waves, and toggleable architectural X-Ray vision.
- **Synchronized Material Physics Studio**: Switch between *Cast Basalt Concrete*, *Charred Hinoki Timber*, and *Anodized Brushed Titanium* to update engineering readouts and live shader parameters across both viewports, with off-screen rendering paused automatically via `IntersectionObserver` and adaptive DPR scaling.
- **Spatial Works Archive & Sobel Blueprint Scrubber**: Filterable 6-project architectural monograph grid with a focus-trapped darkroom exhibition modal that computes a real-time Sobel edge-detection drafting overlay directly over project photography.
- **Swiss Monochrome Grid & Accessibility**: Built on a `#F7F6F2` paper / `#0B0B0C` obsidian / `#E63B1F` International Orange palette, `Archivo` + `Playfair Display` + `JetBrains Mono` typography, magnetic pointer physics on desktop, touch-safe mobile scrolling, and Calm / `prefers-reduced-motion` support.

## Tech Stack

- **Framework**: React 19 + Vite 8 + TypeScript
- **Styling**: Tailwind CSS v4
- **Graphics**: Three.js (`WebGLRenderer`, custom `ShaderMaterial` with `THREE.GLSL3`)
- **Icons**: Lucide React

## Local Development

```bash
npm install
npm run dev
```

To type-check and build for production:

```bash
npm run lint
npm run build
```
