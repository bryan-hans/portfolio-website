import { useEffect, useRef } from "react";
import * as THREE from "three";

const HORIZON_R = 0.52;
const PHOTON_R = HORIZON_R * 1.5;
const DISK_TILT = Math.PI * 0.42;

const STAR_COUNT_DESKTOP = 2400;
const STAR_COUNT_MOBILE = 900;
const STAR_SIZE = 0.05;
const STAR_OPACITY = 0.62;
const STAR_COLOR = 0xffffff;
const CAMERA_Z = 9.5;
const CAMERA_FOV = 38;
const STAR_VIEW_MARGIN = 1.55;
/** Distance in front of the camera (camera-local space, −Z is forward). */
const STAR_DEPTH_NEAR = 2.5;
const STAR_DEPTH_FAR = 18;

const SHOOTING_SEGMENTS = 10;
const SHOOTING_HEAD_SIZE = 0.2;
const SHOOTING_MIN_GAP = 3;
const SHOOTING_MAX_GAP = 7;

const diskVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const diskFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float phi = vUv.y * 6.28318530718;
    float band = vUv.x;

    float kepler = pow(1.0 - band, 2.4);
    float innerHot = pow(1.0 - band, 5.0) * 0.45;

    float doppler = 0.28 + 0.72 * pow(max(0.0, sin(phi + uTime * 0.55)), 1.6);

    float intensity = (kepler * doppler + innerHot);
    float edge = smoothstep(0.0, 0.06, band) * smoothstep(1.0, 0.88, band);
    intensity *= edge;

    vec3 hot = vec3(1.0, 0.99, 0.97);
    vec3 warm = vec3(0.75, 0.74, 0.76);
    vec3 cool = vec3(0.32, 0.32, 0.34);
    vec3 col = mix(cool, warm, pow(intensity, 0.85));
    col = mix(col, hot, pow(intensity, 2.2));

    float alpha = clamp(intensity * 0.95, 0.0, 1.0);
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

const photonFragmentShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float band = vUv.x;
    float rim = smoothstep(0.35, 0.5, band) * smoothstep(0.65, 0.5, band);
    float glow = pow(rim, 0.6);
    gl_FragColor = vec4(vec3(1.0), glow);
  }
`;

const voidVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  void main() {
    vNormalW = normalize(normalMatrix * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPos = world.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const voidFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x);
    float b = mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x);
    return mix(a, b, u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.55;
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p *= 2.15;
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 2.8);

    float swirl = atan(vWorldPos.z, vWorldPos.x) + uTime * 0.55;
    vec2 sampleUv = vec2(swirl * 1.4, vWorldPos.y * 3.2 + uTime * 0.35);
    float turbulence = fbm(sampleUv);

    float dist = length(vWorldPos);
    float depth = smoothstep(0.52, 0.0, dist);
    float singularity = exp(-dist * 22.0);
    float abyss = exp(-dist * 6.0);

    vec3 deep = vec3(0.01, 0.01, 0.02);
    vec3 mid = vec3(0.06 + turbulence * 0.04, 0.05, 0.09);
    vec3 col = mix(deep, mid, abyss * 0.7 + turbulence * 0.35);
    col *= 1.0 - depth * 0.85;
    col += vec3(0.55, 0.58, 0.65) * singularity * 0.45;
    col += vec3(0.12, 0.11, 0.14) * fresnel;
    col += vec3(0.04) * sin(swirl * 8.0 - uTime * 2.0) * abyss;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createStarTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.5)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createStarMaterial(texture: THREE.CanvasTexture): THREE.PointsMaterial {
  return new THREE.PointsMaterial({
    map: texture,
    alphaMap: texture,
    color: STAR_COLOR,
    size: STAR_SIZE,
    transparent: true,
    opacity: STAR_OPACITY,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** Viewport half-extents in camera-local space (stars fixed to the screen). */
function getViewportStarExtents(aspect: number, isMobile: boolean) {
  const fovRad = (CAMERA_FOV * Math.PI) / 180;
  const halfH = Math.tan(fovRad / 2) * STAR_DEPTH_FAR;
  const margin = isMobile ? STAR_VIEW_MARGIN * 1.08 : STAR_VIEW_MARGIN;
  return {
    halfW: halfH * aspect * margin,
    halfH: halfH * margin,
  };
}

/** Stars in camera space so they always fill the viewport when the BH spins. */
function createStarField(
  count: number,
  aspect: number,
  isMobile: boolean
): {
  positions: Float32Array;
  sizes: Float32Array;
} {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const fovRad = (CAMERA_FOV * Math.PI) / 180;
  const margin = isMobile ? STAR_VIEW_MARGIN * 1.08 : STAR_VIEW_MARGIN;

  for (let i = 0; i < count; i++) {
    const depth =
      STAR_DEPTH_NEAR + Math.random() * (STAR_DEPTH_FAR - STAR_DEPTH_NEAR);
    const halfH = Math.tan(fovRad / 2) * depth * margin;
    const halfW = halfH * aspect;

    positions[i * 3] = (Math.random() * 2 - 1) * halfW;
    positions[i * 3 + 1] = (Math.random() * 2 - 1) * halfH;
    positions[i * 3 + 2] = -depth;
    sizes[i] = 0.02 + Math.random() * 0.06;
  }

  return { positions, sizes };
}

type ShootingStar = {
  active: boolean;
  start: THREE.Vector3;
  dir: THREE.Vector3;
  length: number;
  speed: number;
  life: number;
  maxLife: number;
  points: THREE.Points;
  positions: Float32Array;
  colors: Float32Array;
};

function pickRandomEdgePoint(
  halfW: number,
  halfH: number,
  z: number,
  out: THREE.Vector3
) {
  const pad = 1.15;
  const edge = Math.floor(Math.random() * 4);

  switch (edge) {
    case 0:
      out.set((Math.random() * 2 - 1) * halfW * pad, halfH * pad, z);
      break;
    case 1:
      out.set(halfW * pad, (Math.random() * 2 - 1) * halfH * pad, z);
      break;
    case 2:
      out.set((Math.random() * 2 - 1) * halfW * pad, -halfH * pad, z);
      break;
    default:
      out.set(-halfW * pad, (Math.random() * 2 - 1) * halfH * pad, z);
      break;
  }
}

function createShootingStar(texture: THREE.CanvasTexture): ShootingStar {
  const positions = new Float32Array(SHOOTING_SEGMENTS * 3);
  const colors = new Float32Array(SHOOTING_SEGMENTS * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: texture,
      alphaMap: texture,
      size: SHOOTING_HEAD_SIZE,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  points.visible = false;
  points.renderOrder = 12;
  points.frustumCulled = false;

  return {
    active: false,
    start: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    length: 0,
    speed: 0,
    life: 0,
    maxLife: 0,
    points,
    positions,
    colors,
  };
}

function spawnShootingStar(star: ShootingStar, halfW: number, halfH: number) {
  const z =
    -STAR_DEPTH_NEAR - Math.random() * (STAR_DEPTH_FAR - STAR_DEPTH_NEAR) * 0.4;
  const end = new THREE.Vector3();

  pickRandomEdgePoint(halfW, halfH, z, star.start);

  let attempts = 0;
  do {
    pickRandomEdgePoint(halfW, halfH, z, end);
    attempts += 1;
  } while (
    attempts < 10 &&
    Math.hypot(end.x - star.start.x, end.y - star.start.y) <
      Math.min(halfW, halfH) * 0.45
  );

  star.dir.subVectors(end, star.start);
  const span = star.dir.length();
  star.dir.normalize();

  star.length = span * (0.75 + Math.random() * 0.2);
  star.speed = 9 + Math.random() * 5;
  star.life = 0;
  star.maxLife = star.length / star.speed + 0.12;
  star.active = true;
  star.points.visible = true;
  (star.points.material as THREE.PointsMaterial).opacity = 1;
}

function updateShootingStar(star: ShootingStar, dt: number, head: THREE.Vector3) {
  if (!star.active) return;

  star.life += dt;
  const travel = star.life * star.speed;
  const segStep = star.length / (SHOOTING_SEGMENTS - 1);
  const lifeFade =
    star.life / star.maxLife > 0.75
      ? Math.max(0, 1 - (star.life / star.maxLife - 0.75) / 0.25)
      : 1;

  for (let i = 0; i < SHOOTING_SEGMENTS; i++) {
    const t = i / (SHOOTING_SEGMENTS - 1);
    const brightness = (0.35 + (1 - t) * (1 - t) * 0.65) * lifeFade;

    head
      .copy(star.start)
      .addScaledVector(star.dir, travel - segStep * i);

    star.positions[i * 3] = head.x;
    star.positions[i * 3 + 1] = head.y;
    star.positions[i * 3 + 2] = head.z;

    star.colors[i * 3] = brightness;
    star.colors[i * 3 + 1] = brightness;
    star.colors[i * 3 + 2] = brightness;
  }

  const posAttr = star.points.geometry.attributes.position as THREE.BufferAttribute;
  const colAttr = star.points.geometry.attributes.color as THREE.BufferAttribute;
  posAttr.needsUpdate = true;
  colAttr.needsUpdate = true;

  if (star.life > star.maxLife) {
    star.active = false;
    star.points.visible = false;
  }
}

function createLensingArc(
  width: number,
  lift: number,
  bulge: number
): THREE.TubeGeometry {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-width, lift, 0),
    new THREE.Vector3(0, lift + bulge, 0),
    new THREE.Vector3(width, lift, 0)
  );
  return new THREE.TubeGeometry(curve, 80, 0.007, 6, false);
}

type Props = {
  paused?: boolean;
};

export function HeroVisual({ paused = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const starCount = isMobile ? STAR_COUNT_MOBILE : STAR_COUNT_DESKTOP;

    const getAspect = () => {
      const { width, height } = container!.getBoundingClientRect();
      return width / height || 1;
    };

    const getBhOffset = () => (isMobile ? 0 : Math.min(1.15, 0.55 * aspect));

    let aspect = getAspect();
    let bhOffsetX = getBhOffset();
    let starData = createStarField(starCount, aspect, isMobile);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 100);
    camera.position.set(0, 0, CAMERA_Z);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const skyRig = new THREE.Group();
    const parallaxGroup = new THREE.Group();
    const starsGroup = new THREE.Group();
    skyRig.add(parallaxGroup);
    parallaxGroup.add(starsGroup);

    const starTexture = createStarTexture();
    const bh = new THREE.Group();
    bh.rotation.x = DISK_TILT;

    bh.position.set(bhOffsetX, 0, 0);

    const diskUniforms = { uTime: { value: 0 } };
    const voidUniforms = { uTime: { value: 0 } };

    const diskMat = new THREE.ShaderMaterial({
      vertexShader: diskVertexShader,
      fragmentShader: diskFragmentShader,
      uniforms: diskUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const mainDisk = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.34, 2, 256),
      diskMat
    );
    mainDisk.renderOrder = 2;
    bh.add(mainDisk);

    const outerHaze = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.22, 2, 128),
      new THREE.MeshBasicMaterial({
        color: 0x888888,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    outerHaze.renderOrder = 1;
    bh.add(outerHaze);

    const photonMat = new THREE.ShaderMaterial({
      vertexShader: diskVertexShader,
      fragmentShader: photonFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const photonRing = new THREE.Mesh(
      new THREE.TorusGeometry(PHOTON_R, 0.018, 4, 256),
      photonMat
    );
    photonRing.renderOrder = 4;
    bh.add(photonRing);

    const einsteinRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.95, 0.004, 4, 256),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    einsteinRing.renderOrder = 1;
    bh.add(einsteinRing);

    const voidMesh = new THREE.Mesh(
      new THREE.SphereGeometry(HORIZON_R, 72, 72),
      new THREE.ShaderMaterial({
        vertexShader: voidVertexShader,
        fragmentShader: voidFragmentShader,
        uniforms: voidUniforms,
      })
    );
    voidMesh.renderOrder = 5;
    bh.add(voidMesh);

    const singularity = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    singularity.renderOrder = 7;
    bh.add(singularity);

    const innerCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.38, 2),
      new THREE.MeshBasicMaterial({
        color: 0xaaaaaa,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    innerCore.renderOrder = 6;
    bh.add(innerCore);

    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const arcTop = new THREE.Mesh(createLensingArc(1.15, 0.42, 0.22), arcMat);
    const arcBot = new THREE.Mesh(createLensingArc(1.15, -0.42, -0.22), arcMat);
    arcTop.renderOrder = 3;
    arcBot.renderOrder = 3;
    bh.add(arcTop);
    bh.add(arcBot);

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(starData.positions, 3)
    );

    const stars = new THREE.Points(starGeo, createStarMaterial(starTexture));
    stars.renderOrder = 0;
    stars.frustumCulled = false;
    starsGroup.add(stars);

    const shootingStar = createShootingStar(starTexture);

    const meteorHead = new THREE.Vector3();
    let nextShootingStarAt = 1 + Math.random() * 2.5;

    skyRig.add(shootingStar.points);
    scene.add(skyRig);
    scene.add(bh);

    const disposables: Array<
      THREE.Material | THREE.BufferGeometry | THREE.Texture
    > = [
      diskMat,
      mainDisk.geometry,
      outerHaze.geometry,
      (outerHaze.material as THREE.Material),
      photonMat,
      photonRing.geometry,
      einsteinRing.geometry,
      (einsteinRing.material as THREE.Material),
      (voidMesh.material as THREE.Material),
      voidMesh.geometry,
      singularity.geometry,
      (singularity.material as THREE.Material),
      innerCore.geometry,
      (innerCore.material as THREE.Material),
      arcTop.geometry,
      arcBot.geometry,
      arcMat,
      starGeo,
      (stars.material as THREE.Material),
      starTexture,
      shootingStar.points.geometry,
      shootingStar.points.material as THREE.Material,
    ];

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let frameId = 0;
    let time = 0;
    let hovering = false;

    const onPointerMove = (e: PointerEvent) => {
      if (paused) return;
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerEnter = () => {
      hovering = true;
    };

    const onPointerLeave = () => {
      hovering = false;
      pointer.x = 0;
      pointer.y = 0;
    };

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      aspect = width / height || 1;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);

      bhOffsetX = getBhOffset();
      bh.position.x = bhOffsetX;
      bh.position.y = 0;

      const newStars = createStarField(starCount, aspect, isMobile);
      const posAttr = starGeo.attributes.position as THREE.BufferAttribute;
      (posAttr.array as Float32Array).set(newStars.positions);
      posAttr.needsUpdate = true;
    };

    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = paused ? 0 : Math.min(clock.getDelta(), 0.05);
      time += dt;

      if (!paused) {
        const follow = hovering ? 0.22 : 0.06;
        const aimX = hovering ? 1.05 : 0.35;
        const aimY = hovering ? 0.75 : 0.2;
        const tiltX = hovering ? 0.95 : 0.38;
        const tiltY = hovering ? 0.65 : 0.2;
        const spin = hovering ? 0.85 : 0.28;

        target.x += (pointer.x * aimX - target.x) * follow;
        target.y += (-pointer.y * aimY - target.y) * follow;

        skyRig.position.copy(camera.position);
        skyRig.quaternion.copy(camera.quaternion);

        const lookX = THREE.MathUtils.clamp(target.x, -1, 1);
        const lookY = THREE.MathUtils.clamp(target.y, -1, 1);

        if (hovering) {
          parallaxGroup.position.set(0, 0, 0);
          parallaxGroup.rotation.set(
            lookY * 0.07,
            lookX * 0.1 + Math.sin(time * 0.4) * 0.008,
            0
          );
        } else {
          parallaxGroup.position.set(
            Math.sin(time * 0.28) * 0.08,
            Math.cos(time * 0.22) * 0.06,
            0
          );
          parallaxGroup.rotation.set(
            Math.sin(time * 0.45) * 0.045,
            Math.sin(time * 0.32) * 0.055,
            Math.sin(time * 0.25) * 0.02
          );
        }

        bh.rotation.y = target.x * tiltX * 0.35;
        bh.rotation.x = DISK_TILT + target.y * tiltY * 0.18;
        bh.rotation.z = time * spin;
        bh.position.x = bhOffsetX;
        bh.position.y = 0;

        diskUniforms.uTime.value = time;
        voidUniforms.uTime.value = time;

        innerCore.rotation.x = time * 0.7;
        innerCore.rotation.y = time * 0.95;
        innerCore.rotation.z = time * 0.35;

        const singMat = singularity.material as THREE.MeshBasicMaterial;
        singMat.opacity = 0.65 + Math.sin(time * 3.5) * 0.2;

        (einsteinRing.material as THREE.MeshBasicMaterial).opacity =
          0.07 + Math.sin(time * 1.2) * 0.03;

        const { halfW, halfH } = getViewportStarExtents(aspect, isMobile);

        if (time >= nextShootingStarAt && !shootingStar.active) {
          spawnShootingStar(shootingStar, halfW, halfH);
          nextShootingStarAt =
            time +
            SHOOTING_MIN_GAP +
            Math.random() * (SHOOTING_MAX_GAP - SHOOTING_MIN_GAP);
        }

        updateShootingStar(shootingStar, dt, meteorHead);
      }

      renderer.render(scene, camera);
    };

    resize();
    animate();
    window.addEventListener("resize", resize);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerenter", onPointerEnter);
    container.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerenter", onPointerEnter);
      container.removeEventListener("pointerleave", onPointerLeave);
      renderer.dispose();
      disposables.forEach((d) => d.dispose());
      container.removeChild(renderer.domElement);
    };
  }, [paused]);

  return <div ref={containerRef} className="hero-visual" aria-hidden="true" />;
}
