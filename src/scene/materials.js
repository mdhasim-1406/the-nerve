import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { warnOnce } from './AssetErrorBoundary.jsx';

// Set to true if glTF screen/HUD UVs appear vertically inverted once real GLBs arrive.
export const SCREEN_FLIP_Y = false;

const textureCache = new Map();
const textureLoader = new THREE.TextureLoader();

export function configureBakedTexture(texture, { flipY = false } = {}) {
  if (!texture) return null;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.flipY = flipY;
  texture.needsUpdate = true;
  return texture;
}

export function useSafeTexture(url, { flipY = SCREEN_FLIP_Y, isEquirect = false } = {}) {
  const [texture, setTexture] = useState(() => {
    const cached = textureCache.get(`${url}|${flipY}`);
    return cached?.status === 'ok' ? cached.texture : null;
  });

  useEffect(() => {
    if (!url) return undefined;
    const key = `${url}|${flipY}`;
    const existing = textureCache.get(key);
    if (existing) {
      if (existing.status === 'ok') {
        setTexture(existing.texture);
      }
      return undefined;
    }

    let cancelled = false;
    textureLoader.load(
      url,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = isEquirect ? 4 : 8;
        loaded.flipY = isEquirect ? true : flipY;
        if (isEquirect) {
          loaded.wrapS = THREE.RepeatWrapping;
          loaded.wrapT = THREE.ClampToEdgeWrapping;
        }
        loaded.needsUpdate = true;
        textureCache.set(key, { status: 'ok', texture: loaded });
        if (!cancelled) setTexture(loaded);
      },
      undefined,
      () => {
        textureCache.set(key, { status: 'missing', texture: null });
        warnOnce(`tex:${url}`, `[nerve] Texture not found at ${url}; using safe fallback.`);
        if (!cancelled) setTexture(null);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [url, flipY, isEquirect]);

  return texture;
}

export function createFallbackSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#090e1a');
  grad.addColorStop(0.45, '#192642');
  grad.addColorStop(0.62, '#343658');
  grad.addColorStop(0.75, '#46313a');
  grad.addColorStop(1.0, '#0a0d14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createHoloTurbineWireMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uColor: { value: new THREE.Color('#4CF4FF') }
    },
    vertexShader: /* glsl */ `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uHover;
      uniform vec3 uColor;
      void main() {
        float pulse = 0.94 + 0.08 * sin(uTime * 2.2);
        float boost = (1.42 + 0.42 * uHover) * pulse;
        gl_FragColor = vec4(uColor * boost, 0.88);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
}

export function createHoloTurbineShellMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uHover: { value: 0 },
      uColor: { value: new THREE.Color('#00B8EE') }
    },
    vertexShader: /* glsl */ `
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uHover;
      uniform vec3 uColor;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
        float fresnel = pow(1.0 - ndotv, 2.8);
        float alpha = clamp(fresnel * (0.28 + 0.16 * uHover), 0.0, 0.55);
        gl_FragColor = vec4(uColor * (0.95 + 0.35 * uHover), alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
}

export function createHoloEmitterMaterial(bounds) {
  const minY = bounds?.minY ?? 0.835;
  const maxY = bounds?.maxY ?? 1.15;
  const centerX = bounds?.centerX ?? 0;
  const centerZ = bounds?.centerZ ?? 0;
  const radius = bounds?.radius ?? 0.42;

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uMinY: { value: minY },
      uMaxY: { value: maxY },
      uCenterXZ: { value: new THREE.Vector2(centerX, centerZ) },
      uRadius: { value: Math.max(radius, 0.15) }
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      void main() {
        vLocalPos = position;
        vLocalNormal = normal;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uHover;
      uniform float uMinY;
      uniform float uMaxY;
      uniform vec2 uCenterXZ;
      uniform float uRadius;
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        float spanY = max(uMaxY - uMinY, 0.01);
        float h = clamp((vLocalPos.y - uMinY) / spanY, 0.0, 1.0);
        float distR = length(vLocalPos.xz - uCenterXZ) / uRadius;
        float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));

        // Mist cone fade: zero at silhouette edges and smooth vertical decay
        float silhouetteFade = pow(ndotv, 2.2);
        float heightFade = smoothstep(0.0, 0.10, h) * pow(1.0 - h, 2.1);
        float mistAlpha = silhouetteFade * heightFade * 0.24;

        // Pulsing cyan-white emitter hotspot near base dish / ring
        float pulse = 0.88 + 0.18 * sin(uTime * 2.5);
        float baseBand = 1.0 - smoothstep(0.0, 0.36, h);
        float centerHot = exp(-distR * distR * 4.5) * baseBand;
        float ringGlow = exp(-pow((distR - 0.72) * 5.0, 2.0)) * baseBand;

        vec3 mistCol = vec3(0.22, 0.91, 1.0) * 0.95;
        vec3 hotCol = vec3(0.75, 0.98, 1.0) * (1.85 * pulse);
        vec3 ringCol = vec3(0.45, 0.96, 1.0) * (1.45 * pulse);

        vec3 color = mistCol * mistAlpha + hotCol * centerHot + ringCol * ringGlow;
        color *= (1.0 + 0.30 * uHover);
        float alpha = clamp(mistAlpha + centerHot * 0.9 + ringGlow * 0.75, 0.0, 1.0);

        if (alpha < 0.004) discard;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
}

export function createServerFrontMaterial(texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uHasMap: { value: texture ? 1.0 : 0.0 },
      uTime: { value: 0 },
      uHover: { value: 0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform float uTime;
      uniform float uHover;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 base = vec3(0.03, 0.04, 0.05);
        vec2 cell = floor(vUv * vec2(64.0, 128.0));
        float rnd = hash21(cell);
        float twinkle = 0.65 + 0.70 * sin(uTime * (2.2 + rnd * 4.8) + rnd * 6.2831);

        if (uHasMap > 0.5) {
          vec3 texCol = texture2D(uMap, vUv).rgb;
          float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
          float ledMask = smoothstep(0.14, 0.45, luma);
          vec3 accent = mix(vec3(0.22, 0.92, 1.0), vec3(1.0, 0.68, 0.25), step(0.76, rnd));
          vec3 lit = mix(texCol, texCol * (1.28 + 0.55 * twinkle) + accent * (0.28 * twinkle), ledMask);
          gl_FragColor = vec4(lit * (1.0 + 0.15 * uHover), 1.0);
        } else {
          vec2 local = fract(vUv * vec2(64.0, 128.0)) - 0.5;
          float dotMask = step(length(local), 0.22) * step(0.84, rnd);
          vec3 ledCol = mix(vec3(0.22, 0.92, 1.0), vec3(1.0, 0.68, 0.25), step(0.75, fract(rnd * 7.3)));
          vec3 outCol = base + ledCol * dotMask * (1.1 + 0.6 * twinkle) * (1.0 + 0.2 * uHover);
          gl_FragColor = vec4(outCol, 1.0);
        }
      }
    `,
    toneMapped: false
  });
}

export function createGlassMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uHover: { value: 0 },
      uTint: { value: new THREE.Color('#8ec8e8') }
    },
    vertexShader: /* glsl */ `
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uHover;
      uniform vec3 uTint;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
        float fresnel = pow(1.0 - ndotv, 3.0);
        float alpha = clamp(0.08 + fresnel * (0.20 + 0.10 * uHover), 0.0, 0.38);
        gl_FragColor = vec4(uTint * (0.75 + 0.35 * fresnel), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
}

export function createScreenMaterial(texture) {
  return new THREE.MeshBasicMaterial({
    map: texture || null,
    color: texture ? new THREE.Color('#ffffff') : new THREE.Color('#0c1722'),
    toneMapped: false
  });
}

export function createEmissiveMaterial(hexColor, multiplier = 1.45) {
  const color = new THREE.Color(hexColor).multiplyScalar(multiplier);
  return new THREE.MeshBasicMaterial({
    color,
    toneMapped: false
  });
}
