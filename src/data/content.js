export const ASSET_PATHS = {
  staticModel: '/models/room_static_baked.glb',
  interactiveModel: '/models/room_interactive.glb',
  dracoDecoder: '/draco/',
  skyTexture: '/textures/skyline_dusk.webp',
  holoHudTexture: '/textures/holo_hud.webp',
  serverFrontTexture: '/textures/server_front_emissive.webp',
  screens: {
    SCR_ProjectsWall: '/textures/SCR_ProjectsWall.webp',
    SCR_Monitor_L: '/textures/SCR_Monitor_L.webp',
    SCR_Monitor_C: '/textures/SCR_Monitor_C.webp',
    SCR_Monitor_R: '/textures/SCR_Monitor_R.webp',
    SCR_AICommand: '/textures/ai_command_screen.webp'
  }
};

export const STATIC_NODE_NAMES = [
  'BAKE_Shell_Concrete',
  'BAKE_Walnut_Wood',
  'BAKE_Steel_Furniture',
  'BAKE_Plants_Decor'
];

export const ROOM_BOUNDS = {
  minX: -5.6,
  maxX: 5.6,
  minY: 0.35,
  maxY: 5.05,
  minZ: -4.6,
  maxZ: 6.75,
  targetMinX: -5.2,
  targetMaxX: 5.2,
  targetMinY: 0.2,
  targetMaxY: 4.6,
  targetMinZ: -4.3,
  targetMaxZ: 6.2
};

export const HERO_CAMERA = {
  position: [-3.25, 1.96, 6.62],
  target: [-0.05, 1.44, -1.90],
  horizontalFovDeg: 82.57,
  verticalFov16x9Deg: 52.57,
  focalLengthMm: 20.5,
  sensorMm: 36
};

export const MAKER_LAB_HIT_BOX = {
  minX: -4.15,
  maxX: -0.45,
  minY: 0.45,
  maxY: 2.95,
  minZ: -5.0,
  maxZ: -3.35
};

export const ZONES = [
  {
    id: 'Overview',
    label: 'Overview',
    shortLabel: 'Overview',
    subtitle: 'Full Studio View',
    hotspotNode: 'INT_Hotspot_Overview',
    focusNode: 'INT_Focus_Overview',
    fallbackCamera: [-3.25, 1.96, 6.62],
    fallbackTarget: [-0.05, 1.44, -1.90],
    description: 'Locked hero perspective of The Nerve studio.'
  },
  {
    id: 'HoloCore',
    label: 'Holo Core',
    shortLabel: 'Holo Core',
    subtitle: 'Volumetric Turbine Projection',
    hotspotNode: 'INT_Hotspot_HoloCore',
    focusNode: 'INT_Focus_HoloCore',
    fallbackCamera: [-2.85, 1.95, 1.45],
    fallbackTarget: [-1.35, 1.15, -0.40],
    description: 'Interactive wireframe shader over an unlit procedural projection.'
  },
  {
    id: 'ProjectsWall',
    label: 'Projects and Case Studies',
    shortLabel: 'Projects',
    subtitle: 'Lounge Display Wall',
    hotspotNode: 'INT_Hotspot_ProjectsWall',
    focusNode: 'INT_Focus_ProjectsWall',
    fallbackCamera: [2.20, 1.85, -2.25],
    fallbackTarget: [5.76, 1.85, -2.65],
    description: 'Portfolio showcase slot backed by editable placeholder cards.'
  },
  {
    id: 'AICommand',
    label: 'AI Command',
    shortLabel: 'AI Command',
    subtitle: 'Kiosk and Server Bay',
    hotspotNode: 'INT_Hotspot_AICommand',
    focusNode: 'INT_Focus_AICommand',
    fallbackCamera: [-0.35, 1.48, -0.95],
    fallbackTarget: [1.05, 1.15, -2.75],
    description: 'Local scripted command terminal inspecting this scene pipeline.'
  },
  {
    id: 'Workstation',
    label: 'Workstation',
    shortLabel: 'Workstation',
    subtitle: 'Triple-Monitor Desk',
    hotspotNode: 'INT_Hotspot_Workstation',
    focusNode: 'INT_Focus_Workstation',
    fallbackCamera: [0.75, 1.72, 4.65],
    fallbackTarget: [2.10, 1.05, 2.55],
    description: 'Authoring stack and real-time WebGL runtime architecture.'
  },
  {
    id: 'MakerLab',
    label: 'Maker Lab',
    shortLabel: 'Maker Lab',
    subtitle: 'Alcove Workbench and 3D Printer',
    hotspotNode: 'INT_Hotspot_MakerLab',
    focusNode: 'INT_Focus_MakerLab',
    fallbackCamera: [-2.45, 1.55, -1.65],
    fallbackTarget: [-2.35, 1.30, -4.35],
    description: 'Parametric CAD prototyping workflow from Sculta to Blender.'
  }
];

export const ZONE_MAP = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export const SITE_COPY = {
  brandTitle: 'The Nerve',
  brandTagline: 'Interactive 3D Studio',
  loadingTitle: 'Loading Studio Scene',
  loadingSubtitle: 'Initializing baked geometry and local Draco decoder',
  closeLabel: 'Close panel',
  perfLabel: 'Perf',
  overviewHint: 'Drag to orbit, scroll to zoom, or select a zone in the dock or 3D room.'
};

export const HOLO_CORE_CONTENT = {
  title: 'Holo Core Inspection',
  wireframeLabel: 'Show wireframe overlay',
  speedLabel: 'Rotation speed (rad/s)',
  noteTitle: 'How the hologram is built',
  noteBody:
    'The turbine core is modeled parametrically in Sculta and exported without a baked wireframe modifier. At runtime, Three.js generates an EdgesGeometry line pass in #4CF4FF with additive blending over a fresnel-faded inner shell, paired with a procedural shader mist cone and an emitter hotspot above threshold for selective bloom.'
};

export const PROJECTS_CONTENT = {
  title: 'Projects and Case Studies',
  subtitle: 'Neutral placeholders ready to be replaced in web/src/data/content.js.',
  notice: 'Template entries below: replace titles, summaries, and tags in content.js.',
  cards: [
    {
      id: 'slot-01',
      slotLabel: 'Project Slot 01',
      title: 'Add project title here',
      category: 'Category placeholder',
      summary: 'Replace with a concise description of the project scope, tools, and outcome.',
      tags: ['Tag one', 'Tag two', 'Tag three']
    },
    {
      id: 'slot-02',
      slotLabel: 'Project Slot 02',
      title: 'Add project title here',
      category: 'Category placeholder',
      summary: 'Replace with a concise description of the architecture, hardware, or software deliverable.',
      tags: ['Tag one', 'Tag two']
    },
    {
      id: 'slot-03',
      slotLabel: 'Project Slot 03',
      title: 'Add project title here',
      category: 'Category placeholder',
      summary: 'Replace with a concise description of your case study and visual references.',
      tags: ['Tag one', 'Tag two', 'Tag three']
    },
    {
      id: 'slot-04',
      slotLabel: 'Project Slot 04',
      title: 'Add project title here',
      category: 'Category placeholder',
      summary: 'Replace with a concise description or link notes for this portfolio slot.',
      tags: ['Tag one', 'Tag two']
    }
  ]
};

export const AI_COMMAND_CONTENT = {
  title: 'AI Command Terminal',
  subtitle: 'Offline scripted console: zero network requests, zero external model calls.',
  inputLabel: 'Command input',
  inputPlaceholder: 'Type a command (try: help, pipeline, budget, zones, camera, clear)',
  submitLabel: 'Run',
  welcomeLines: [
    'NERVE-OS // LOCAL SCENE DIAGNOSTIC TERMINAL',
    'All responses are deterministic and generated locally from repo specifications.',
    'Type "help" or choose a command below to inspect the pipeline.'
  ],
  quickCommands: ['help', 'pipeline', 'budget', 'zones', 'camera', 'clear'],
  responses: {
    help: [
      'Available local commands:',
      '  help      - List supported diagnostic commands',
      '  pipeline  - Inspect the Sculta, Blender Cycles, and WebGL build flow',
      '  budget    - Display hard 60 FPS scene and payload limits',
      '  zones     - List the six interactive studio camera zones',
      '  camera    - Show the locked hero camera and coordinate conversion',
      '  clear     - Clear terminal output'
    ],
    pipeline: [
      'Pipeline architecture:',
      '  1. Parametric assets authored in Sculta (0.4.6) and organic meshes in Blender 5.2.4.',
      '  2. Lighting baked in Blender Cycles CUDA (AgX color management) onto 4 static atlases.',
      '  3. Exported as Draco-compressed GLBs with WebP textures (KHR_materials_unlit on baked layer).',
      '  4. Rendered in Three.js with React Three Fiber, local /draco/ decoder, and selective bloom.'
    ],
    budget: [
      'Contract performance caps:',
      '  - Triangles: <= 150,000 total across baked and interactive meshes',
      '  - Draw calls: <= 30 mesh primitives across both GLBs',
      '  - Real-time shadow lights: 0 (lighting is pre-baked into static atlases)',
      '  - Payload: <= 15 MB combined models and textures',
      '  - Bloom threshold: luminanceThreshold 1.15, intensity 0.35, multisampling 0'
    ],
    zones: [
      'Interactive camera zones:',
      '  1. Overview       - Locked 20.5 mm hero view across the full room',
      '  2. Holo Core      - Wireframe turbine projection and emitter controls',
      '  3. Projects Wall  - Lounge display and placeholder case study drawer',
      '  4. AI Command     - Server rack bay and local diagnostic console',
      '  5. Workstation    - Triple-monitor desk and runtime stack overview',
      '  6. Maker Lab      - Workbench, 3D printer, and CAD prototyping notes'
    ],
    camera: [
      'Locked hero camera parameters:',
      '  Blender Z-up pose: location (-3.25, -6.62, 1.96), target (-0.05, 1.90, 1.44)',
      '  Three.js Y-up pose: position [-3.25, 1.96, 6.62], target [-0.05, 1.44, -1.90]',
      '  Optics: 20.5 mm lens on 36 mm sensor (82.57 deg H-FOV, 52.57 deg V-FOV at 16:9)'
    ]
  }
};

export const WORKSTATION_CONTENT = {
  title: 'Workstation Stack',
  subtitle: 'Verified runtime and authoring architecture used in this repository.',
  sections: [
    {
      heading: '3D Authoring and Bake',
      items: [
        'Parametric hard-surface geometry via Sculta CLI (pinned 0.4.6)',
        'Scene assembly, materials, and Cycles CUDA baking in Blender 5.2.4 LTS',
        'AgX tone mapping baked directly into four static texture atlases'
      ]
    },
    {
      heading: 'WebGL Runtime',
      items: [
        'Vite + React 19 + Three.js with React Three Fiber and Drei',
        'Self-hosted Draco decoder served from /draco/ with zero CDN calls',
        'No real-time shadow maps; selective mipmap bloom above luminance 1.15'
      ]
    },
    {
      heading: 'Asset Split',
      items: [
        'room_static_baked.glb: 4 unlit atlas meshes (Concrete, Wood, Steel, Decor)',
        'room_interactive.glb: turbine, emitter, HUD, 5 screens, server face, glass, emissives'
      ]
    }
  ]
};

export const MAKER_LAB_CONTENT = {
  title: 'Maker Lab Prototyping',
  subtitle: 'Modular parametric workflow behind the studio hardware props.',
  items: [
    {
      label: 'Parametric Sources',
      detail: 'Each prop and structural assembly is written in meters with a bottom-center pivot (z0 = 0) before import.'
    },
    {
      label: 'Idempotent Assembly',
      detail: 'Components are validated for bounding box, pivot, and triangle budget prior to entering master_room.blend.'
    },
    {
      label: 'Web Packaging',
      detail: 'Static meshes collapse into 4 atlas draw calls while interactive props stay separable for runtime shaders and click targets.'
    }
  ]
};
