import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ASSET_PATHS, MAKER_LAB_HIT_BOX, STATIC_NODE_NAMES } from '../data/content.js';
import { configureBakedTexture } from './materials.js';
import { warnOnce } from './AssetErrorBoundary.jsx';

function isPointInMakerLab(point) {
  if (!point) return false;
  return (
    point.x >= MAKER_LAB_HIT_BOX.minX &&
    point.x <= MAKER_LAB_HIT_BOX.maxX &&
    point.y >= MAKER_LAB_HIT_BOX.minY &&
    point.y <= MAKER_LAB_HIT_BOX.maxY &&
    point.z >= MAKER_LAB_HIT_BOX.minZ &&
    point.z <= MAKER_LAB_HIT_BOX.maxZ
  );
}

export function StaticRoom({ onHoverZone, onSelectZone }) {
  const gltf = useGLTF(ASSET_PATHS.staticModel, ASSET_PATHS.dracoDecoder);

  const preparedScene = useMemo(() => {
    const root = gltf.scene;
    for (const nodeName of STATIC_NODE_NAMES) {
      if (!root.getObjectByName(nodeName)) {
        warnOnce(
          `missing-static:${nodeName}`,
          `[nerve] Missing expected static node "${nodeName}" in ${ASSET_PATHS.staticModel}.`
        );
      }
    }

    root.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = false;
      obj.receiveShadow = false;

      const sourceMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      const map = sourceMat?.map || null;
      if (map) {
        configureBakedTexture(map, { flipY: map.flipY });
      }

      if (sourceMat && sourceMat.isMeshBasicMaterial) {
        sourceMat.toneMapped = false;
        sourceMat.needsUpdate = true;
      } else {
        obj.material = new THREE.MeshBasicMaterial({
          map,
          color: map ? new THREE.Color('#ffffff') : (sourceMat?.color || new THREE.Color('#808080')),
          toneMapped: false
        });
      }
    });

    return root;
  }, [gltf]);

  useEffect(() => {
    return () => {
      onHoverZone(null);
    };
  }, [onHoverZone]);

  const handlePointerMove = (e) => {
    if (isPointInMakerLab(e.point)) {
      e.stopPropagation();
      onHoverZone('MakerLab');
    } else {
      onHoverZone(null);
    }
  };

  const handleClick = (e) => {
    if (e.delta > 6) return;
    if (isPointInMakerLab(e.point)) {
      e.stopPropagation();
      onSelectZone('MakerLab');
    }
  };

  return (
    <primitive
      object={preparedScene}
      onPointerMove={handlePointerMove}
      onPointerOut={() => onHoverZone(null)}
      onClick={handleClick}
    />
  );
}
