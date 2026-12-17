import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE_COPY, ZONE_MAP } from './data/content.js';
import { StudioScene } from './scene/StudioScene.jsx';
import { AICommandModal } from './components/AICommandModal.jsx';
import { HoloPanel } from './components/HoloPanel.jsx';
import { HoverLabel } from './components/HoverLabel.jsx';
import { LoadingOverlay } from './components/LoadingOverlay.jsx';
import { PerfOverlay } from './components/PerfOverlay.jsx';
import { ProjectsDrawer } from './components/ProjectsDrawer.jsx';
import { ZoneDock } from './components/ZoneDock.jsx';
import { ZoneInfoPanel } from './components/ZoneInfoPanel.jsx';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const composerEnabled = useMemo(() => {
    if (typeof window === 'undefined') return true;
    return new URLSearchParams(window.location.search).get('composer') !== '0';
  }, []);

  const [activeZone, setActiveZone] = useState('Overview');
  const [openPanel, setOpenPanel] = useState(null);
  const [flyRequest, setFlyRequest] = useState(null);
  const [zoneAnchors, setZoneAnchors] = useState({});
  const [hoveredZone, setHoveredZone] = useState(null);
  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });

  const [wireframeEnabled, setWireframeEnabled] = useState(true);
  const [holoSpeed, setHoloSpeed] = useState(() => (prefersReducedMotion ? 0 : 0.15));

  const [firstFrameRendered, setFirstFrameRendered] = useState(false);
  const [assetErrorsCount, setAssetErrorsCount] = useState(0);
  const [stats, setStats] = useState({
    fps: 0,
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0
  });

  const dockButtonRefs = useRef({});
  const panelWrapperRef = useRef(null);

  const handleSelectZone = useCallback((zoneId) => {
    if (!ZONE_MAP[zoneId]) return;
    setActiveZone(zoneId);
    setFlyRequest({ zoneId, nonce: Date.now() });
    setOpenPanel(zoneId === 'Overview' ? null : zoneId);
  }, []);

  const handleClosePanel = useCallback(() => {
    const currentZone = activeZone;
    setOpenPanel(null);
    window.requestAnimationFrame(() => {
      if (document.activeElement === document.body || panelWrapperRef.current?.contains(document.activeElement)) {
        dockButtonRefs.current[currentZone]?.focus();
      }
    });
  }, [activeZone]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (openPanel === 'HoloCore' || openPanel === 'Workstation' || openPanel === 'MakerLab') {
        e.preventDefault();
        handleClosePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openPanel, handleClosePanel]);

  const handleFirstFrame = useCallback(() => setFirstFrameRendered(true), []);
  const handleAssetFailed = useCallback(() => setAssetErrorsCount((c) => c + 1), []);
  const handleAnchorsLoaded = useCallback((anchors) => setZoneAnchors(anchors), []);

  const activeZoneInfo = ZONE_MAP[activeZone] || ZONE_MAP.Overview;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070a10] select-none">
      <header className="pointer-events-none fixed top-4 left-4 z-20 flex flex-col gap-1 sm:left-6">
        <div className="nerve-glass pointer-events-auto inline-flex items-center gap-3 rounded-xl px-3.5 py-2">
          <h1 className="text-xs font-semibold tracking-[0.2em] text-white uppercase">
            {SITE_COPY.brandTitle}
          </h1>
          <span aria-hidden="true" className="h-3.5 w-px bg-slate-600/70" />
          <span className="font-mono-tech text-[11px] text-cyan-200">{activeZoneInfo.label}</span>
        </div>
        {activeZone === 'Overview' && !openPanel && (
          <p className="hidden px-1 text-[11px] text-slate-400/90 sm:block">
            {SITE_COPY.overviewHint}
          </p>
        )}
      </header>

      <main
        className={`relative h-full w-full ${hoveredZone ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        onPointerMove={(e) => {
          if (hoveredZone) {
            setPointerPos({ x: e.clientX, y: e.clientY });
          }
        }}
      >
        <StudioScene
          composerEnabled={composerEnabled}
          flyRequest={flyRequest}
          zoneAnchors={zoneAnchors}
          onAnchorsLoaded={handleAnchorsLoaded}
          hoveredZone={hoveredZone}
          onHoverZone={setHoveredZone}
          onSelectZone={handleSelectZone}
          wireframeEnabled={wireframeEnabled}
          holoSpeed={holoSpeed}
          prefersReducedMotion={prefersReducedMotion}
          onFirstFrame={handleFirstFrame}
          onStatsSample={setStats}
          onAssetFailed={handleAssetFailed}
        />

        <HoverLabel hoveredZone={hoveredZone} pointerPos={pointerPos} />
      </main>

      <PerfOverlay stats={stats} composerEnabled={composerEnabled} />

      <div ref={panelWrapperRef}>
        {openPanel === 'HoloCore' && (
          <HoloPanel
            wireframeEnabled={wireframeEnabled}
            onToggleWireframe={setWireframeEnabled}
            holoSpeed={holoSpeed}
            onChangeSpeed={setHoloSpeed}
            onClose={handleClosePanel}
          />
        )}

        {(openPanel === 'Workstation' || openPanel === 'MakerLab') && (
          <ZoneInfoPanel zoneId={openPanel} onClose={handleClosePanel} />
        )}
      </div>

      <ProjectsDrawer open={openPanel === 'ProjectsWall'} onClose={handleClosePanel} />

      <AICommandModal
        open={openPanel === 'AICommand'}
        onClose={handleClosePanel}
        prefersReducedMotion={prefersReducedMotion}
      />

      <ZoneDock
        activeZone={activeZone}
        onSelectZone={handleSelectZone}
        buttonRefs={dockButtonRefs}
      />

      <LoadingOverlay
        firstFrameRendered={firstFrameRendered}
        assetErrorsCount={assetErrorsCount}
      />
    </div>
  );
}
