import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import TopBar from './components/TopBar';
import MagneticCursor from './components/MagneticCursor';
import WebGLShaderCanvas from './components/WebGLShaderCanvas';
import ArchitecturalImage from './components/ArchitecturalImage';
import ExhibitionModal from './components/ExhibitionModal';
import CommissionDrawer from './components/CommissionDrawer';
import {
  MATERIAL_PRESETS,
  PRACTICE_PRINCIPLES,
  SPATIAL_PROJECTS,
  STUDIO_METRICS,
  type ProjectTypology,
  type SpatialProject,
} from './data/atelierData';

type FilterTypology = 'all' | ProjectTypology;

function useScrollReveal() {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '-40px 0px', threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

export default function App() {
  const [calmMode, setCalmMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [activeFilter, setActiveFilter] = useState<FilterTypology>('all');
  const [activeMaterialId, setActiveMaterialId] =
    useState<(typeof MATERIAL_PRESETS)[number]['id']>('basalt');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [commissionOpen, setCommissionOpen] = useState(false);
  const [commissionTypology, setCommissionTypology] = useState<ProjectTypology>('kinetic');
  const [commissionRefProject, setCommissionRefProject] = useState<string | undefined>(undefined);
  const [heroXray, setHeroXray] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setCalmMode(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const activePreset = useMemo(
    () => MATERIAL_PRESETS.find((m) => m.id === activeMaterialId) ?? MATERIAL_PRESETS[0],
    [activeMaterialId]
  );

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return SPATIAL_PROJECTS;
    return SPATIAL_PROJECTS.filter((p) => p.typology === activeFilter);
  }, [activeFilter]);

  const selectedProject = useMemo(
    () => SPATIAL_PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  const handleNavigateModal = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProjectId) return;
      const list = filteredProjects.length > 0 ? filteredProjects : SPATIAL_PROJECTS;
      const idx = list.findIndex((p) => p.id === selectedProjectId);
      if (idx === -1) return;
      const nextIdx =
        direction === 'next' ? (idx + 1) % list.length : (idx - 1 + list.length) % list.length;
      setSelectedProjectId(list[nextIdx].id);
    },
    [selectedProjectId, filteredProjects]
  );

  const handleOpenCommission = useCallback((typology: ProjectTypology = 'kinetic', refTitle?: string) => {
    setCommissionTypology(typology);
    setCommissionRefProject(refTitle);
    setCommissionOpen(true);
  }, []);

  const handleCommissionFromProject = useCallback(
    (project: SpatialProject) => {
      setSelectedProjectId(null);
      handleOpenCommission(project.typology, project.title);
    },
    [handleOpenCommission]
  );

  const practiceReveal = useScrollReveal();
  const worksReveal = useScrollReveal();
  const materialsReveal = useScrollReveal();
  const atelierReveal = useScrollReveal();

  return (
    <div id="top" className="min-h-screen bg-[#F7F6F2] text-[#0B0B0C]">
      <MagneticCursor calmMode={calmMode} />
      <TopBar onOpenCommission={() => handleOpenCommission('kinetic')} />

      <main>
        {/* 1. Asymmetric Swiss Hero + Live WebGL Fluid Contour Stage */}
        <section className="border-b border-[#0B0B0C]/15">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Typographic Column */}
            <div className="lg:col-span-5 px-4 sm:px-8 py-10 sm:py-14 lg:py-16 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-[#0B0B0C]/15">
              <div>
                <p className="font-mono text-xs text-[#52525B] mb-6">
                  Zurich <span aria-hidden="true">·</span> Kyoto <span aria-hidden="true">·</span>{' '}
                  Spatial Research Practice
                </p>

                <h1
                  className="text-[clamp(2.35rem,4.4vw,4.35rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#0B0B0C] mb-6"
                  style={{ textWrap: 'balance' }}
                >
                  Kinetic structures shaped by wind, stone, and tension.
                </h1>

                <p className="font-serif italic text-lg sm:text-xl text-[#0B0B0C]/80 mb-5 leading-snug">
                  Architecture calibrated as a physical instrument.
                </p>

                <p className="text-[15px] sm:text-base text-[#52525B] leading-relaxed max-w-[46ch]">
                  Kronvall Atelier engineers movable canopies, acoustic basalt chambers, and
                  long-span timber tensegrity pavilions across Europe and Japan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#works"
                  data-magnetic
                  data-magnetic-scale="1.85"
                  data-magnetic-label="Works"
                  className="min-h-[44px] px-6 py-3 bg-[#0B0B0C] text-[#F7F6F2] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#E63B1F] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Explore Archive</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => setCalmMode((c) => !c)}
                  aria-pressed={calmMode}
                  className="min-h-[44px] px-4 py-2.5 border border-[#0B0B0C]/25 text-xs font-mono text-[#0B0B0C] inline-flex items-center gap-2 hover:border-[#0B0B0C] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  {calmMode ? (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#E63B1F]" aria-hidden="true" />
                      <span>Resume Motion</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pause Motion</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right WebGL Fluid Contour Viewport */}
            <div className="lg:col-span-7 relative bg-[#0B0B0C] min-h-[360px] sm:min-h-[440px] lg:min-h-[560px] flex flex-col">
              <div className="relative flex-1 w-full h-full">
                <WebGLShaderCanvas
                  preset={activePreset}
                  calmMode={calmMode}
                  mode="hero"
                  onXrayChange={setHeroXray}
                />
              </div>

              {/* Solid surface readout strip (zero backdrop-filter over WebGL) */}
              <div className="bg-[#0B0B0C] border-t border-[#F7F6F2]/15 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#F7F6F2]/75">
                <span className="tabular-nums">47.3769° N, 8.5417° E</span>
                <span>
                  Field Response <span aria-hidden="true">·</span>{' '}
                  <strong className="font-medium text-[#F7F6F2]">{activePreset.name}</strong>
                  {heroXray && (
                    <>
                      {' '}
                      <span aria-hidden="true">·</span>{' '}
                      <span className="text-[#E63B1F]">X-Ray</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Full-Width Verified Metrics Strip Below Hero Split */}
          <div className="border-t border-[#0B0B0C]/15 bg-[#EFECE4]/65">
            <div className="max-w-[1440px] mx-auto grid grid-cols-2 lg:grid-cols-4">
              {STUDIO_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="px-4 sm:px-8 py-5 flex flex-col gap-1 border-[#0B0B0C]/15 border-b lg:border-b-0 [&:nth-child(n+3)]:border-b-0 [&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0"
                >
                  <span className="text-xs font-mono text-[#52525B]">{item.label}</span>
                  <span className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-[#0B0B0C]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Continuous Editorial Marquee Divider (Pauses under Calm Mode / Reduced Motion) */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-[#0B0B0C]/15 bg-[#0B0B0C] text-[#F7F6F2] py-3 select-none"
        >
          <div
            className={`flex w-max whitespace-nowrap font-mono text-xs tracking-wide ${
              calmMode ? 'animate-swiss-marquee animate-swiss-marquee-paused' : 'animate-swiss-marquee'
            }`}
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="px-4 text-[#F7F6F2]/80">
                Kinetic Envelopes <span className="text-[#E63B1F] px-2">·</span> Acoustic Concrete{' '}
                <span className="text-[#E63B1F] px-2">·</span> Timber Tensegrity{' '}
                <span className="text-[#E63B1F] px-2">·</span> Zurich &amp; Kyoto{' '}
                <span className="text-[#E63B1F] px-2">·</span> Structural Monographs{' '}
                <span className="text-[#E63B1F] px-2">·</span>
              </span>
            ))}
          </div>
        </div>

        {/* 2. Practice Thesis */}
        <section
          id="practice"
          ref={practiceReveal.ref}
          className={`reveal-section ${
            practiceReveal.visible ? 'is-visible' : ''
          } border-b border-[#0B0B0C]/15`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-xs text-[#52525B] mb-2">Structural Thesis</p>
                <h2
                  className="text-3xl sm:text-4xl font-bold tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Three disciplines of spatial equilibrium
                </h2>
              </div>
              <div className="lg:col-span-8 flex items-end">
                <p className="text-base text-[#52525B] max-w-[62ch] leading-relaxed">
                  Every commission begins as a structural force diagram. Rather than masking load
                  paths behind cladding, our buildings expose their counterweights, acoustic flutes,
                  and timber tendons as legible architectural form.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#0B0B0C]/15 divide-y md:divide-y-0 md:divide-x divide-[#0B0B0C]/15">
              {PRACTICE_PRINCIPLES.map((item) => (
                <article
                  key={item.index}
                  className="py-8 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-4">
                      <span className="font-mono text-xs text-[#E63B1F] tabular-nums">
                        {item.index}.
                      </span>
                      <span className="font-mono text-xs text-[#52525B] tabular-nums">
                        {item.metric}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold tracking-tight mb-1.5">{item.title}</h3>
                    <p className="font-serif italic text-sm text-[#52525B] mb-4">{item.subtitle}</p>
                    <p className="text-sm text-[#0B0B0C]/80 leading-relaxed">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Spatial Works Archive (Filterable Bento + Sobel Exhibition Modal) */}
        <section
          id="works"
          ref={worksReveal.ref}
          className={`reveal-section ${
            worksReveal.visible ? 'is-visible' : ''
          } border-b border-[#0B0B0C]/15`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="font-mono text-xs text-[#52525B] mb-2">
                  Built Monographs <span aria-hidden="true">·</span> 2023–2026
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  Selected Spatial Works
                </h2>
              </div>

              {/* Clean Segmented Filter Controls */}
              <div
                role="tablist"
                aria-label="Filter architectural works by typology"
                className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFECE4] border border-[#0B0B0C]/12"
              >
                {(
                  [
                    ['all', 'All Works'],
                    ['kinetic', 'Kinetic Pavilions'],
                    ['civic', 'Civic Culture'],
                    ['acoustic', 'Acoustic Interiors'],
                  ] as const
                ).map(([key, label]) => {
                  const active = activeFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveFilter(key)}
                      className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#0B0B0C] text-[#F7F6F2]'
                          : 'text-[#52525B] hover:text-[#0B0B0C]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {filteredProjects.map((project) => {
                const useWideSpan = activeFilter === 'all' && project.aspectClass.includes('col-span-2');
                return (
                  <article
                    key={project.id}
                    className={`group border border-[#0B0B0C]/15 bg-white flex flex-col ${
                      useWideSpan ? 'md:col-span-2' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      data-magnetic
                      data-magnetic-scale="2.2"
                      data-magnetic-label="Inspect"
                      className="text-left w-full flex flex-col flex-1 cursor-pointer"
                    >
                      <div
                        className={`relative w-full overflow-hidden bg-[#141416] ${
                          useWideSpan ? 'aspect-[16/9]' : 'aspect-[4/3]'
                        }`}
                      >
                        <ArchitecturalImage
                          src={project.imagePath}
                          alt={`${project.title} in ${project.location}`}
                          title={project.title}
                          index={project.index}
                          className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        />
                        <span className="absolute bottom-4 right-4 px-3 py-1.5 bg-[#0B0B0C] text-[#F7F6F2] font-mono text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                          Open Blueprint Scrubber
                        </span>
                      </div>

                      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-t border-[#0B0B0C]/10">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#52525B] mb-1.5">
                            <span className="tabular-nums text-[#E63B1F]">{project.index}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.typologyLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.location}</span>
                          </div>
                          <h3 className="text-xl font-bold tracking-tight text-[#0B0B0C] group-hover:text-[#E63B1F] transition-colors">
                            {project.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3 font-mono text-xs text-[#52525B] tabular-nums shrink-0">
                          <span>{project.spanMeters}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.year}</span>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Synchronized Material & Kinetic Mechanism Studio */}
        <section
          id="materials"
          ref={materialsReveal.ref}
          className={`reveal-section ${
            materialsReveal.visible ? 'is-visible' : ''
          } border-b border-[#0B0B0C]/15 bg-[#EFECE4]/50`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
            <div className="mb-10">
              <p className="font-mono text-xs text-[#52525B] mb-2">
                Material Physics Studio <span aria-hidden="true">·</span> Synchronized Shader Field
              </p>
              <h2
                className="text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl"
                style={{ textWrap: 'balance' }}
              >
                Surface calibration across stone, timber, and titanium
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#0B0B0C]/15 bg-white">
              {/* Material Tactile Selector */}
              <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#0B0B0C]/15 flex flex-col justify-between divide-y divide-[#0B0B0C]/15">
                {MATERIAL_PRESETS.map((preset) => {
                  const selected = preset.id === activeMaterialId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActiveMaterialId(preset.id)}
                      aria-pressed={selected}
                      data-magnetic
                      data-magnetic-scale="1.6"
                      className={`w-full text-left p-5 sm:p-6 transition-colors duration-150 cursor-pointer flex-1 flex flex-col justify-center ${
                        selected ? 'bg-[#0B0B0C] text-[#F7F6F2]' : 'bg-white text-[#0B0B0C] hover:bg-[#F7F6F2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            selected ? 'text-[#E63B1F]' : 'text-[#52525B]'
                          }`}
                        >
                          Material {preset.index}
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            selected ? 'text-[#F7F6F2]/70' : 'text-[#52525B]'
                          }`}
                        >
                          {preset.density}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold tracking-tight mb-1">
                        {preset.name}
                      </h3>
                      <p
                        className={`text-xs font-mono mb-3 ${
                          selected ? 'text-[#F7F6F2]/65' : 'text-[#52525B]'
                        }`}
                      >
                        {preset.origin} <span aria-hidden="true">·</span> {preset.acousticRating}
                      </p>
                      <p
                        className={`text-sm leading-relaxed ${
                          selected ? 'text-[#F7F6F2]/85' : 'text-[#52525B]'
                        }`}
                      >
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Synchronized Live WebGL Shader Preview Viewport */}
              <div className="lg:col-span-7 flex flex-col bg-[#0B0B0C]">
                <div className="relative flex-1 min-h-[300px] sm:min-h-[360px]">
                  <WebGLShaderCanvas preset={activePreset} calmMode={calmMode} mode="material" />
                </div>

                {/* Solid Spec Telemetry Strip */}
                <div className="bg-[#141416] text-[#F7F6F2] border-t border-[#F7F6F2]/15 px-5 sm:px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="block font-mono text-[#F7F6F2]/55 mb-1">Surface Finish</span>
                    <span className="font-medium">{activePreset.surfaceFinish}</span>
                  </div>
                  <div>
                    <span className="block font-mono text-[#F7F6F2]/55 mb-1">Viscosity Index</span>
                    <span className="font-mono tabular-nums text-[#E63B1F]">
                      {activePreset.shaderUniforms.viscosity.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[#F7F6F2]/55 mb-1">Contour Density</span>
                    <span className="font-mono tabular-nums">
                      {activePreset.shaderUniforms.contourDensity.toFixed(0)} lines/u
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[#F7F6F2]/55 mb-1">Absorption</span>
                    <span className="font-mono tabular-nums">{activePreset.acousticRating}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Atelier Closing & Commission CTA */}
        <section
          id="atelier"
          ref={atelierReveal.ref}
          className={`reveal-section ${atelierReveal.visible ? 'is-visible' : ''}`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs text-[#52525B] mb-3">
                New Commissions <span aria-hidden="true">·</span> 2027–2029 Window
              </p>
              <h2
                className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0B0B0C] mb-5"
                style={{ textWrap: 'balance' }}
              >
                Initiate an architectural feasibility study with our Zurich or Kyoto studio.
              </h2>
              <p className="text-base text-[#52525B] max-w-[58ch] leading-relaxed">
                We accept four civic, cultural, or acoustic pavilion commissions annually. Share site
                coordinates and target spatial spans to schedule an engineering review.
              </p>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                type="button"
                onClick={() => handleOpenCommission('kinetic')}
                data-magnetic
                data-magnetic-scale="1.9"
                data-magnetic-label="Brief"
                className="min-h-[48px] px-7 py-3.5 bg-[#E63B1F] text-white text-sm font-semibold hover:bg-[#0B0B0C] transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                Start Commission Brief
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Swiss Footer */}
      <footer className="border-t border-[#0B0B0C]/15 bg-[#F7F6F2]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#52525B]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-bold text-[#0B0B0C]">Kronvall Atelier</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Limmatquai 92, Zurich</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Nakagyo-ku, Kyoto</span>
          </div>
          <div className="flex items-center gap-6 font-mono">
            <a href="#practice" className="hover:text-[#0B0B0C] transition-colors">
              Practice
            </a>
            <a href="#works" className="hover:text-[#0B0B0C] transition-colors">
              Works
            </a>
            <a href="#materials" className="hover:text-[#0B0B0C] transition-colors">
              Materials
            </a>
            <span className="tabular-nums">© 2026</span>
          </div>
        </div>
      </footer>

      <ExhibitionModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onNavigate={handleNavigateModal}
        onCommissionFromProject={handleCommissionFromProject}
      />

      <CommissionDrawer
        open={commissionOpen}
        initialTypology={commissionTypology}
        referenceProjectTitle={commissionRefProject}
        onClose={() => setCommissionOpen(false)}
      />
    </div>
  );
}
