import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { HERO_CAMERA, ROOM_BOUNDS, ZONE_MAP } from '../data/content.js';

const FLY_DURATION_SEC = 1.4;

function clampVectorToBounds(vec, minX, maxX, minY, maxY, minZ, maxZ) {
  vec.x = THREE.MathUtils.clamp(vec.x, minX, maxX);
  vec.y = THREE.MathUtils.clamp(vec.y, minY, maxY);
  vec.z = THREE.MathUtils.clamp(vec.z, minZ, maxZ);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CameraRig({ flyRequest, zoneAnchors, prefersReducedMotion, onControlsReady }) {
  const controlsRef = useRef(null);
  const { camera, size } = useThree();
  const initializedRef = useRef(false);

  const animRef = useRef({
    active: false,
    elapsed: 0,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3()
  });

  // Maintain 82.57 deg horizontal FOV on narrower viewports and 52.57 deg vertical FOV at 16:9+
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const refAspect = 16 / 9;
    const effectiveAspect = Math.min(aspect, refAspect);
    const hFovRad = THREE.MathUtils.degToRad(HERO_CAMERA.horizontalFovDeg);
    const vFovRad = 2 * Math.atan(Math.tan(hFovRad / 2) / effectiveAspect);
    camera.fov = THREE.MathUtils.radToDeg(vFovRad);
    camera.near = 0.08;
    camera.far = 140;
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    camera.position.set(...HERO_CAMERA.position);
    if (controlsRef.current) {
      controlsRef.current.target.set(...HERO_CAMERA.target);
      controlsRef.current.update();
      if (onControlsReady) onControlsReady(controlsRef.current);
    }
  }, [camera, onControlsReady]);

  useEffect(() => {
    if (!flyRequest || !flyRequest.zoneId || !controlsRef.current) return;
    const fallback = ZONE_MAP[flyRequest.zoneId] || ZONE_MAP.Overview;
    const resolved = zoneAnchors[flyRequest.zoneId];
    const camPose = resolved?.camera || fallback.fallbackCamera;
    const targetPose = resolved?.target || fallback.fallbackTarget;

    const endPos = new THREE.Vector3(...camPose);
    const endTarget = new THREE.Vector3(...targetPose);
    clampVectorToBounds(
      endPos,
      ROOM_BOUNDS.minX,
      ROOM_BOUNDS.maxX,
      ROOM_BOUNDS.minY,
      ROOM_BOUNDS.maxY,
      ROOM_BOUNDS.minZ,
      ROOM_BOUNDS.maxZ
    );
    clampVectorToBounds(
      endTarget,
      ROOM_BOUNDS.targetMinX,
      ROOM_BOUNDS.targetMaxX,
      ROOM_BOUNDS.targetMinY,
      ROOM_BOUNDS.targetMaxY,
      ROOM_BOUNDS.targetMinZ,
      ROOM_BOUNDS.targetMaxZ
    );

    if (prefersReducedMotion) {
      animRef.current.active = false;
      camera.position.copy(endPos);
      controlsRef.current.target.copy(endTarget);
      controlsRef.current.enabled = true;
      controlsRef.current.update();
      return;
    }

    animRef.current = {
      active: true,
      elapsed: 0,
      startPos: camera.position.clone(),
      endPos,
      startTarget: controlsRef.current.target.clone(),
      endTarget
    };
    controlsRef.current.enabled = false;
  }, [flyRequest, zoneAnchors, camera, prefersReducedMotion]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const anim = animRef.current;
    if (anim.active) {
      anim.elapsed += Math.min(delta, 0.1);
      const rawT = Math.min(anim.elapsed / FLY_DURATION_SEC, 1);
      const eased = easeInOutCubic(rawT);

      camera.position.lerpVectors(anim.startPos, anim.endPos, eased);
      controls.target.lerpVectors(anim.startTarget, anim.endTarget, eased);
      controls.update();

      if (rawT >= 1) {
        anim.active = false;
        controls.enabled = true;
      }
      return;
    }

    clampVectorToBounds(
      controls.target,
      ROOM_BOUNDS.targetMinX,
      ROOM_BOUNDS.targetMaxX,
      ROOM_BOUNDS.targetMinY,
      ROOM_BOUNDS.targetMaxY,
      ROOM_BOUNDS.targetMinZ,
      ROOM_BOUNDS.targetMaxZ
    );
    clampVectorToBounds(
      camera.position,
      ROOM_BOUNDS.minX,
      ROOM_BOUNDS.maxX,
      ROOM_BOUNDS.minY,
      ROOM_BOUNDS.maxY,
      ROOM_BOUNDS.minZ,
      ROOM_BOUNDS.maxZ
    );
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan
      panSpeed={0.65}
      rotateSpeed={0.62}
      zoomSpeed={0.8}
      minDistance={1.0}
      maxDistance={12.0}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI * 0.495}
    />
  );
}
