import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ASSET_PATHS, MAKER_LAB_HIT_BOX, ZONES } from '../data/content.js';
import {
  SCREEN_FLIP_Y,
  createEmissiveMaterial,
  createGlassMaterial,
  createHoloEmitterMaterial,
  createHoloTurbineShellMaterial,
  createHoloTurbineWireMaterial,
  createScreenMaterial,
  createServerFrontMaterial,
  useSafeTexture
} from './materials.js';
import { warnOnce } from './AssetErrorBoundary.jsx';

const EXPECTED_INTERACTIVE_NODES = [
  'INT_HoloTurbine',
  'INT_HoloEmitter',
  'INT_HoloHUD',
  'SCR_ProjectsWall',
  'SCR_Monitor_L',
  'SCR_Monitor_C',
  'SCR_Monitor_R',
  'SCR_AICommand',
  'INT_ServerFront',
  'INT_Glass_All',
  'INT_Emissive_Warm',
  'INT_Emissive_Cyan'
];

const NODE_TO_ZONE = {
  INT_HoloTurbine: 'HoloCore',
  INT_HoloEmitter: 'HoloCore',
  INT_HoloHUD: 'HoloCore',
  SCR_ProjectsWall: 'ProjectsWall',
  SCR_AICommand: 'AICommand',
  INT_ServerFront: 'AICommand',
  SCR_Monitor_L: 'Workstation',
  SCR_Monitor_C: 'Workstation',
  SCR_Monitor_R: 'Workstation'
};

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

function getMeshZone(obj, hitPoint) {
  let curr = obj;
  while (curr) {
    if (curr.name && NODE_TO_ZONE[curr.name]) {
      return NODE_TO_ZONE[curr.name];
    }
    if (curr.name === 'INT_Emissive_Warm' && isPointInMakerLab(hitPoint)) {
      return 'MakerLab';
    }
    curr = curr.parent;
  }
  return null;
}

export function InteractiveRoom({
  hoveredZone,
  onHoverZone,
  onSelectZone,
  onAnchorsLoaded,
  wireframeEnabled,
  holoSpeed,
  prefersReducedMotion
}) {
  const gltf = useGLTF(ASSET_PATHS.interactiveModel, ASSET_PATHS.dracoDecoder);

  const texProjects = useSafeTexture(ASSET_PATHS.screens.SCR_ProjectsWall, { flipY: SCREEN_FLIP_Y });
  const texMonL = useSafeTexture(ASSET_PATHS.screens.SCR_Monitor_L, { flipY: SCREEN_FLIP_Y });
  const texMonC = useSafeTexture(ASSET_PATHS.screens.SCR_Monitor_C, { flipY: SCREEN_FLIP_Y });
  const texMonR = useSafeTexture(ASSET_PATHS.screens.SCR_Monitor_R, { flipY: SCREEN_FLIP_Y });
  const texAI = useSafeTexture(ASSET_PATHS.screens.SCR_AICommand, { flipY: SCREEN_FLIP_Y });
  const texHud = useSafeTexture(ASSET_PATHS.holoHudTexture, { flipY: SCREEN_FLIP_Y });
  const texServer = useSafeTexture(ASSET_PATHS.serverFrontTexture, { flipY: SCREEN_FLIP_Y });

  const refs = useRef({
    turbineRoot: null,
    wireLines: [],
    wireMat: null,
    shellMat: null,
    emitterMat: null,
    serverMat: null,
    glassMat: null,
    screenMats: {},
    hudMat: null
  });

  const setup = useMemo(() => {
    const root = gltf.scene;
    root.updateMatrixWorld(true);

    for (const nodeName of EXPECTED_INTERACTIVE_NODES) {
      if (!root.getObjectByName(nodeName)) {
        warnOnce(
          `missing-interactive:${nodeName}`,
          `[nerve] Missing expected interactive node "${nodeName}" in ${ASSET_PATHS.interactiveModel}.`
        );
      }
    }

    const anchors = {};
    const tmpVec = new THREE.Vector3();
    for (const zone of ZONES) {
      const hotspot = root.getObjectByName(zone.hotspotNode);
      const focus = root.getObjectByName(zone.focusNode);
      if (!hotspot) {
        warnOnce(
          `missing-anchor:${zone.hotspotNode}`,
          `[nerve] Missing anchor "${zone.hotspotNode}" in ${ASSET_PATHS.interactiveModel}; using fallback coordinates.`
        );
      }
      if (!focus) {
        warnOnce(
          `missing-anchor:${zone.focusNode}`,
          `[nerve] Missing anchor "${zone.focusNode}" in ${ASSET_PATHS.interactiveModel}; using fallback coordinates.`
        );
      }
      anchors[zone.id] = {
        camera: hotspot ? hotspot.getWorldPosition(tmpVec.clone()).toArray() : zone.fallbackCamera,
        target: focus ? focus.getWorldPosition(tmpVec.clone()).toArray() : zone.fallbackTarget
      };
    }

    const wireMat = createHoloTurbineWireMaterial();
    const shellMat = createHoloTurbineShellMaterial();
    const glassMat = createGlassMaterial();
    const serverMat = createServerFrontMaterial(null);
    const hudMat = createScreenMaterial(null);
    const screenMats = {
      SCR_ProjectsWall: createScreenMaterial(null),
      SCR_Monitor_L: createScreenMaterial(null),
      SCR_Monitor_C: createScreenMaterial(null),
      SCR_Monitor_R: createScreenMaterial(null),
      SCR_AICommand: createScreenMaterial(null)
    };

    const wireLines = [];
    const createdDisposables = [wireMat, shellMat, glassMat, serverMat, hudMat, ...Object.values(screenMats)];

    const turbineNode = root.getObjectByName('INT_HoloTurbine');
    if (turbineNode) {
      if (turbineNode.userData.nerveBaseY === undefined) {
        turbineNode.userData.nerveBaseY = turbineNode.position.y;
      }
      turbineNode.traverse((child) => {
        if (!child.isMesh || child.name === '__nerve_holo_wire') return;
        child.castShadow = false;
        child.receiveShadow = false;
        child.material = shellMat;

        const existingWire = child.getObjectByName('__nerve_holo_wire');
        if (existingWire) {
          existingWire.material = wireMat;
          wireLines.push(existingWire);
        } else if (child.geometry) {
          const edgesGeo = new THREE.EdgesGeometry(child.geometry, 18);
          const line = new THREE.LineSegments(edgesGeo, wireMat);
          line.name = '__nerve_holo_wire';
          line.raycast = () => {};
          child.add(line);
          wireLines.push(line);
          createdDisposables.push(edgesGeo);
        }
      });
    }

    let emitterMat = null;
    const emitterNode = root.getObjectByName('INT_HoloEmitter');
    if (emitterNode) {
      const box = new THREE.Box3();
      emitterNode.traverse((child) => {
        if (!child.isMesh || !child.geometry) return;
        child.geometry.computeBoundingBox();
        if (child.geometry.boundingBox) {
          box.union(child.geometry.boundingBox);
        }
      });
      const bounds = box.isEmpty()
        ? undefined
        : {
            minY: box.min.y,
            maxY: box.max.y,
            centerX: (box.min.x + box.max.x) * 0.5,
            centerZ: (box.min.z + box.max.z) * 0.5,
            radius: Math.max((box.max.x - box.min.x) * 0.5, (box.max.z - box.min.z) * 0.5, 0.25)
          };
      emitterMat = createHoloEmitterMaterial(bounds);
      createdDisposables.push(emitterMat);
      emitterNode.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = false;
        child.receiveShadow = false;
        child.material = emitterMat;
      });
    }

    const hudNode = root.getObjectByName('INT_HoloHUD');
    if (hudNode) {
      hudNode.traverse((child) => {
        if (child.isMesh) child.material = hudMat;
      });
    }

    for (const [scrName, mat] of Object.entries(screenMats)) {
      const scrNode = root.getObjectByName(scrName);
      if (scrNode) {
        scrNode.traverse((child) => {
          if (child.isMesh) child.material = mat;
        });
      }
    }

    const serverNode = root.getObjectByName('INT_ServerFront');
    if (serverNode) {
      serverNode.traverse((child) => {
        if (child.isMesh) child.material = serverMat;
      });
    }

    const glassNode = root.getObjectByName('INT_Glass_All');
    if (glassNode) {
      glassNode.traverse((child) => {
        if (child.isMesh) {
          child.material = glassMat;
          child.renderOrder = 4;
        }
      });
    }

    const warmNode = root.getObjectByName('INT_Emissive_Warm');
    if (warmNode) {
      warmNode.traverse((child) => {
        if (!child.isMesh) return;
        const hasVC = Boolean(child.geometry?.attributes?.color);
        const warmMat = createEmissiveMaterial(hasVC ? '#ffffff' : '#ffad54', 1.65);
        warmMat.vertexColors = hasVC;
        child.material = warmMat;
        createdDisposables.push(warmMat);
      });
    }

    const cyanNode = root.getObjectByName('INT_Emissive_Cyan');
    if (cyanNode) {
      cyanNode.traverse((child) => {
        if (!child.isMesh) return;
        const hasVC = Boolean(child.geometry?.attributes?.color);
        const cyanMat = createEmissiveMaterial(hasVC ? '#ffffff' : '#4cf4ff', 1.55);
        cyanMat.vertexColors = hasVC;
        child.material = cyanMat;
        createdDisposables.push(cyanMat);
      });
    }

    refs.current = {
      turbineRoot: turbineNode || null,
      wireLines,
      wireMat,
      shellMat,
      emitterMat,
      serverMat,
      glassMat,
      screenMats,
      hudMat
    };

    return { root, anchors, createdDisposables };
  }, [gltf]);

  useEffect(() => {
    onAnchorsLoaded(setup.anchors);
  }, [setup.anchors, onAnchorsLoaded]);

  useEffect(() => {
    return () => {
      for (const item of setup.createdDisposables) {
        item?.dispose?.();
      }
    };
  }, [setup.createdDisposables]);

  useEffect(() => {
    for (const line of refs.current.wireLines) {
      line.visible = wireframeEnabled;
    }
  }, [wireframeEnabled]);

  useEffect(() => {
    const entries = [
      ['SCR_ProjectsWall', texProjects],
      ['SCR_Monitor_L', texMonL],
      ['SCR_Monitor_C', texMonC],
      ['SCR_Monitor_R', texMonR],
      ['SCR_AICommand', texAI]
    ];
    for (const [name, tex] of entries) {
      const mat = refs.current.screenMats[name];
      if (!mat) continue;
      mat.map = tex || null;
      mat.color.set(tex ? '#ffffff' : '#0c1722');
      mat.needsUpdate = true;
    }
  }, [texProjects, texMonL, texMonC, texMonR, texAI]);

  useEffect(() => {
    const mat = refs.current.hudMat;
    if (!mat) return;
    mat.map = texHud || null;
    mat.color.set(texHud ? '#ffffff' : '#0d2230');
    mat.needsUpdate = true;
  }, [texHud]);

  useEffect(() => {
    const mat = refs.current.serverMat;
    if (!mat) return;
    mat.uniforms.uMap.value = texServer || null;
    mat.uniforms.uHasMap.value = texServer ? 1.0 : 0.0;
  }, [texServer]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { turbineRoot, wireMat, shellMat, emitterMat, serverMat, screenMats, hudMat } = refs.current;

    if (turbineRoot) {
      turbineRoot.rotation.y += delta * holoSpeed;
      const baseY = turbineRoot.userData.nerveBaseY ?? 1.38;
      turbineRoot.position.y = prefersReducedMotion ? baseY : baseY + Math.sin(t * 1.35) * 0.025;
    }

    const holoHover = hoveredZone === 'HoloCore' ? 1 : 0;
    const aiHover = hoveredZone === 'AICommand' ? 1 : 0;
    const damp = Math.min(1, delta * 10);

    if (wireMat) {
      wireMat.uniforms.uTime.value = t;
      wireMat.uniforms.uHover.value = THREE.MathUtils.lerp(wireMat.uniforms.uHover.value, holoHover, damp);
    }
    if (shellMat) {
      shellMat.uniforms.uHover.value = THREE.MathUtils.lerp(shellMat.uniforms.uHover.value, holoHover, damp);
    }
    if (emitterMat) {
      emitterMat.uniforms.uTime.value = t;
      emitterMat.uniforms.uHover.value = THREE.MathUtils.lerp(emitterMat.uniforms.uHover.value, holoHover, damp);
    }
    if (serverMat) {
      serverMat.uniforms.uTime.value = t;
      serverMat.uniforms.uHover.value = THREE.MathUtils.lerp(serverMat.uniforms.uHover.value, aiHover, damp);
    }

    for (const [scrName, mat] of Object.entries(screenMats)) {
      if (!mat || !mat.map) continue;
      const targetZone = NODE_TO_ZONE[scrName];
      const boost = hoveredZone === targetZone ? 1.16 : 1.0;
      mat.color.setScalar(boost);
    }
    if (hudMat && hudMat.map) {
      hudMat.color.setScalar(holoHover ? 1.16 : 1.0);
    }
  });

  const handlePointerMove = (e) => {
    const zone = getMeshZone(e.object, e.point);
    if (zone) {
      e.stopPropagation();
      onHoverZone(zone);
    } else {
      onHoverZone(null);
    }
  };

  const handleClick = (e) => {
    if (e.delta > 6) return;
    const zone = getMeshZone(e.object, e.point);
    if (zone) {
      e.stopPropagation();
      onSelectZone(zone);
    }
  };

  return (
    <primitive
      object={setup.root}
      onPointerMove={handlePointerMove}
      onPointerOut={() => onHoverZone(null)}
      onClick={handleClick}
    />
  );
}
