import { Suspense, useCallback, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { ASSET_PATHS } from '../data/content.js';
import { AssetErrorBoundary } from './AssetErrorBoundary.jsx';
import { CameraRig } from './CameraRig.jsx';
import { InteractiveRoom } from './InteractiveRoom.jsx';
import { SkyDome } from './SkyDome.jsx';
import { StaticRoom } from './StaticRoom.jsx';

useGLTF.setDecoderPath(ASSET_PATHS.dracoDecoder);

function SceneTelemetryBridge({ onFirstFrame, onStatsSample, onSetZone }) {
  const { gl, camera } = useThree();
  const frameSignalSent = useRef(false);
  const fpsWindow = useRef([]);
  const lastSampleTime = useRef(performance.now());

  const getStats = useCallback(() => {
    const samples = fpsWindow.current;
    const avgFps = samples.length
      ? Math.round(samples.reduce((sum, v) => sum + v, 0) / samples.length)
      : 0;
    return {
      fps: avgFps,
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures
    };
  }, [gl]);

  useEffect(() => {
    window.__nerve = {
      getStats,
      camera,
      setZone: onSetZone
    };
    return () => {
      if (window.__nerve?.camera === camera) {
        delete window.__nerve;
      }
    };
  }, [getStats, camera, onSetZone]);

  useFrame((_, delta) => {
    if (!frameSignalSent.current) {
      frameSignalSent.current = true;
      onFirstFrame();
    }
    if (delta > 0 && delta < 0.5) {
      const instantFps = 1 / delta;
      fpsWindow.current.push(instantFps);
      if (fpsWindow.current.length > 45) {
        fpsWindow.current.shift();
      }
    }
    const now = performance.now();
    if (now - lastSampleTime.current >= 250) {
      lastSampleTime.current = now;
      onStatsSample(getStats());
    }
  }, 2);

  return null;
}

export function StudioScene({
  composerEnabled,
  flyRequest,
  zoneAnchors,
  onAnchorsLoaded,
  hoveredZone,
  onHoverZone,
  onSelectZone,
  wireframeEnabled,
  holoSpeed,
  prefersReducedMotion,
  onFirstFrame,
  onStatsSample,
  onAssetFailed
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ near: 0.08, far: 140 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.NoToneMapping
      }}
      onPointerMissed={() => onHoverZone(null)}
    >
      <color attach="background" args={['#070a11']} />

      <CameraRig
        flyRequest={flyRequest}
        zoneAnchors={zoneAnchors}
        prefersReducedMotion={prefersReducedMotion}
      />

      <SkyDome />

      <AssetErrorBoundary assetName="room_static_baked.glb" onLoadFailed={onAssetFailed}>
        <Suspense fallback={null}>
          <StaticRoom onHoverZone={onHoverZone} onSelectZone={onSelectZone} />
        </Suspense>
      </AssetErrorBoundary>

      <AssetErrorBoundary assetName="room_interactive.glb" onLoadFailed={onAssetFailed}>
        <Suspense fallback={null}>
          <InteractiveRoom
            hoveredZone={hoveredZone}
            onHoverZone={onHoverZone}
            onSelectZone={onSelectZone}
            onAnchorsLoaded={onAnchorsLoaded}
            wireframeEnabled={wireframeEnabled}
            holoSpeed={holoSpeed}
            prefersReducedMotion={prefersReducedMotion}
          />
        </Suspense>
      </AssetErrorBoundary>

      {composerEnabled && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1.15} intensity={0.35} />
        </EffectComposer>
      )}

      <SceneTelemetryBridge
        onFirstFrame={onFirstFrame}
        onStatsSample={onStatsSample}
        onSetZone={onSelectZone}
      />
    </Canvas>
  );
}
