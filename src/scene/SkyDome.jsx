import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ASSET_PATHS } from '../data/content.js';
import { createFallbackSkyTexture, useSafeTexture } from './materials.js';

// Rotate equirect sky dome around Y so the lit city skyline sits behind the left (-X) window wall from the hero camera.
const SKY_ROTATION_Y = Math.PI * 0.65;

export function SkyDome() {
  const loadedTexture = useSafeTexture(ASSET_PATHS.skyTexture, { isEquirect: true });
  const fallbackTexture = useMemo(() => createFallbackSkyTexture(), []);

  useEffect(() => {
    return () => {
      fallbackTexture.dispose();
    };
  }, [fallbackTexture]);

  const activeTexture = loadedTexture || fallbackTexture;

  return (
    <mesh
      name="SkyDome"
      position={[0, 1.5, 0]}
      rotation={[0, SKY_ROTATION_Y, 0]}
      renderOrder={-10}
    >
      <sphereGeometry args={[48, 48, 24]} />
      <meshBasicMaterial
        map={activeTexture}
        side={THREE.BackSide}
        depthWrite={false}
        toneMapped={false}
        fog={false}
      />
    </mesh>
  );
}
