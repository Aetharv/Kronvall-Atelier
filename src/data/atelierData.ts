export type ProjectTypology = 'kinetic' | 'civic' | 'acoustic';

export interface SpatialProject {
  id: string;
  index: string;
  title: string;
  location: string;
  year: string;
  typology: ProjectTypology;
  typologyLabel: string;
  spanMeters: string;
  areaSqm: string;
  client: string;
  summary: string;
  structuralNote: string;
  imagePath: string;
  aspectClass: string;
  blueprintSpecs: {
    gridModules: string;
    loadPath: string;
    actuationType: string;
  };
}

export interface MaterialPreset {
  id: 'basalt' | 'hinoki' | 'titanium';
  index: string;
  name: string;
  origin: string;
  density: string;
  acousticRating: string;
  surfaceFinish: string;
  description: string;
  shaderUniforms: {
    viscosity: number;
    contourDensity: number;
    flowSpeed: number;
    chromaticShift: number;
    accentMix: number;
    surfaceTint: [number, number, number];
  };
}

export interface PracticePrinciple {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  metric: string;
}

export const STUDIO_METRICS = [
  { label: 'Built Spatial Works', value: '14 Pavilions' },
  { label: 'CNC Joinery Tolerance', value: '0.02 mm' },
  { label: 'Active Practice Span', value: '2016–2026' },
  { label: 'Structural Citations', value: '9 Awards' },
] as const;

export const PRACTICE_PRINCIPLES: PracticePrinciple[] = [
  {
    index: '01',
    title: 'Kinetic Envelopes',
    subtitle: 'Counterweighted aluminum & wind-calibrated louvers',
    description:
      'Structures respond passively to barometric pressure, solar incidence, and pedestrian load without hydraulic noise.',
    metric: '18.4m Max Cantilever',
  },
  {
    index: '02',
    title: 'Acoustic Concrete',
    subtitle: 'Fluted basalt aggregate cast in milled timber forms',
    description:
      'Mass and micro-relief surfaces tune chamber reverberation down to sub-second clarity for live performance.',
    metric: '0.78s RT60 Target',
  },
  {
    index: '03',
    title: 'Timber Tensegrity',
    subtitle: 'Charred hinoki compression struts with steel tendons',
    description:
      'Traditional interlocking joinery reinforced by pre-stressed stainless tendons enables zero-column spans.',
    metric: '42% Mass Reduction',
  },
];

export const SPATIAL_PROJECTS: SpatialProject[] = [
  {
    id: 'basel-kinetic-pavilion',
    index: '01',
    title: 'Rhine Cantilever Canopy',
    location: 'Basel, Switzerland',
    year: '2025',
    typology: 'kinetic',
    typologyLabel: 'Kinetic Pavilion',
    spanMeters: '24.5 m',
    areaSqm: '680 m²',
    client: 'Kunsthalle Basel Civic Trust',
    summary:
      'A riverfront shelter whose 48 anodized aluminum louvers pivot silently in response to thermal wind shear off the Rhine.',
    structuralNote:
      'Post-tensioned board-formed concrete pier anchors twin steel torque tubes with concealed counterweight bearings.',
    imagePath: '/src/assets/images/basel_kinetic_pavilion_1797596278692.jpg',
    aspectClass: 'md:col-span-2 aspect-[16/10]',
    blueprintSpecs: {
      gridModules: '1200 mm orthogonal louver bay',
      loadPath: 'Eccentric pier -> twin tension rods -> bedrock caisson',
      actuationType: 'Passive anemometer + counterweight damper',
    },
  },
  {
    id: 'kyoto-timber-pavilion',
    index: '02',
    title: 'Kamo Reflecting Tea Pavilion',
    location: 'Kyoto, Japan',
    year: '2024',
    typology: 'acoustic',
    typologyLabel: 'Acoustic Interior',
    spanMeters: '11.2 m',
    areaSqm: '210 m²',
    client: 'Higashiyama Cultural Foundation',
    summary:
      'Charred hinoki timber frames float above a basalt reflecting basin, isolating contemplative interior acoustics from urban transit.',
    structuralNote:
      'Zero-fastener mortise-and-tenon roof truss rests on four recessed laminated glass shear blades.',
    imagePath: '/src/assets/images/kyoto_timber_pavilion_1797596279016.jpg',
    aspectClass: 'aspect-[4/3]',
    blueprintSpecs: {
      gridModules: '910 mm traditional ken module',
      loadPath: 'Twin-chord hinoki truss -> corner shear fins',
      actuationType: 'Sliding acoustic shoji diaphragm',
    },
  },
  {
    id: 'zurich-concrete-atrium',
    index: '03',
    title: 'Limmat Cable-Suspended Atrium',
    location: 'Zurich, Switzerland',
    year: '2025',
    typology: 'civic',
    typologyLabel: 'Civic Culture',
    spanMeters: '38.0 m',
    areaSqm: '4,200 m²',
    client: 'Stadt Zürich Hochbaudepartement',
    summary:
      'Five vertical exhibition galleries bridged by diagonal stainless-steel walkways beneath a precision north-light truss.',
    structuralNote:
      'High-strength concrete shear cores absorb lateral cable pull, leaving the central void completely column-free.',
    imagePath: '/src/assets/images/zurich_concrete_atrium_1797596280078.jpg',
    aspectClass: 'aspect-[4/3]',
    blueprintSpecs: {
      gridModules: '2400 mm vertical formwork lift',
      loadPath: 'Suspended steel catenary -> perimeter core walls',
      actuationType: 'Automated skylight daylighting louvers',
    },
  },
  {
    id: 'oslo-acoustic-hall',
    index: '04',
    title: 'Fjord Fluted Chamber Hall',
    location: 'Oslo, Norway',
    year: '2023',
    typology: 'acoustic',
    typologyLabel: 'Acoustic Interior',
    spanMeters: '19.4 m',
    areaSqm: '940 m²',
    client: 'Nordic Chamber Ensemble',
    summary:
      'Hand-milled dark basalt ribs and stepped cedar ceiling baffles scatter early reflections across an intimate 280-seat room.',
    structuralNote:
      'Box-within-box neoprene isolation slab decouples the performance chamber from adjacent harbor rail vibration.',
    imagePath: '/src/assets/images/oslo_acoustic_hall_1797596278556.jpg',
    aspectClass: 'aspect-[4/3]',
    blueprintSpecs: {
      gridModules: '180 mm variable acoustic flute pitch',
      loadPath: 'Neoprene spring bearings -> bedrock slab',
      actuationType: 'Motorized cedar canopy tuning angles',
    },
  },
  {
    id: 'geneva-kinetic-bridge',
    index: '05',
    title: 'Rhône Wind-Fin Footbridge',
    location: 'Geneva, Switzerland',
    year: '2024',
    typology: 'kinetic',
    typologyLabel: 'Kinetic Pavilion',
    spanMeters: '64.0 m',
    areaSqm: '490 m²',
    client: 'Canton de Genève Mobility',
    summary:
      'A torsionally stiff pedestrian spine wrapped in 112 rotating steel wind-fins that dampen cross-river vortex oscillation.',
    structuralNote:
      'Asymmetric inclined steel pylon concentrates stay-cable tension into a compact granite abutment.',
    imagePath: '/src/assets/images/geneva_kinetic_bridge_1797596280246.jpg',
    aspectClass: 'aspect-[4/3]',
    blueprintSpecs: {
      gridModules: '550 mm harmonic fin spacing',
      loadPath: 'Stay cable fan -> inclined box pylon',
      actuationType: 'Tuned mass + aerodynamic fin feathering',
    },
  },
  {
    id: 'naoshima-concrete-vault',
    index: '06',
    title: 'Seto Subterranean Oculus Vault',
    location: 'Naoshima, Japan',
    year: '2026',
    typology: 'civic',
    typologyLabel: 'Civic Culture',
    spanMeters: '16.0 m',
    areaSqm: '520 m²',
    client: 'Setouchi Spatial Trust',
    summary:
      'A buried monolithic concrete gallery calibrated around a single 3.2-meter oculus tracking solar azimuth across terrazzo stone.',
    structuralNote:
      'Cast-in-situ waterproof pozzolanic concrete walls act simultaneously as earth-retaining diaphragm and gallery finish.',
    imagePath: '/src/assets/images/naoshima_concrete_vault_1797596280399.jpg',
    aspectClass: 'md:col-span-2 aspect-[16/9]',
    blueprintSpecs: {
      gridModules: '1500 mm tie-rod cone matrix',
      loadPath: 'Ring-beam oculus -> monolithic shear shell',
      actuationType: 'Solar aperture blackout iris',
    },
  },
];

export const MATERIAL_PRESETS: MaterialPreset[] = [
  {
    id: 'basalt',
    index: '01',
    name: 'Cast Basalt Concrete',
    origin: 'Graubünden Quarry · Switzerland',
    density: '2,480 kg/m³',
    acousticRating: '0.62 αw',
    surfaceFinish: 'Micro-fluted board formwork',
    description:
      'High-density volcanic aggregate slows wave propagation and tightens topographic relief lines across broad structural spans.',
    shaderUniforms: {
      viscosity: 0.78,
      contourDensity: 24.0,
      flowSpeed: 0.34,
      chromaticShift: 0.008,
      accentMix: 0.42,
      surfaceTint: [0.09, 0.095, 0.105],
    },
  },
  {
    id: 'hinoki',
    index: '02',
    name: 'Charred Hinoki Timber',
    origin: 'Yoshino Forest · Japan',
    density: '490 kg/m³',
    acousticRating: '0.84 αw',
    surfaceFinish: 'Kiln-carbonized yakisugi grain',
    description:
      'Warm anisotropic cellular grain produces broader, organic wave interference patterns with heightened acoustic absorption.',
    shaderUniforms: {
      viscosity: 0.46,
      contourDensity: 15.0,
      flowSpeed: 0.56,
      chromaticShift: 0.014,
      accentMix: 0.72,
      surfaceTint: [0.14, 0.105, 0.085],
    },
  },
  {
    id: 'titanium',
    index: '03',
    name: 'Anodized Brushed Titanium',
    origin: 'Biel Precision Mill · Switzerland',
    density: '4,510 kg/m³',
    acousticRating: '0.21 αw',
    surfaceFinish: 'Directional 320-grit satin',
    description:
      'Razor-sharp metallic refraction accelerates fluid velocity decay and renders high-frequency harmonic contour spacing.',
    shaderUniforms: {
      viscosity: 0.25,
      contourDensity: 34.0,
      flowSpeed: 0.74,
      chromaticShift: 0.022,
      accentMix: 0.88,
      surfaceTint: [0.12, 0.135, 0.155],
    },
  },
];
