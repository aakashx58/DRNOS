'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createCarbonTexture(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (cCtx && rCtx) {
    cCtx.fillStyle = '#18181c';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#8e8e8e';
    rCtx.fillRect(0, 0, size, size);

    const step = 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const parity = ((x + y) / step) % 2 === 0;
        const grad = cCtx.createLinearGradient(x, y, x + step, y + step);
        if (parity) {
          grad.addColorStop(0, '#101013');
          grad.addColorStop(0.5, '#26262d');
          grad.addColorStop(1, '#121216');
        } else {
          grad.addColorStop(0, '#202026');
          grad.addColorStop(0.5, '#0e0e11');
          grad.addColorStop(1, '#24242b');
        }
        cCtx.fillStyle = grad;
        cCtx.fillRect(x, y, step, step);

        rCtx.fillStyle = parity ? '#707070' : '#a8a8a8';
        rCtx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(6, 6);

  return { map, roughnessMap };
}

function createRotorBlurTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    const radial = ctx.createRadialGradient(cx, cy, 8, cx, cy, cx);
    radial.addColorStop(0, 'rgba(220, 224, 235, 0.02)');
    radial.addColorStop(0.28, 'rgba(180, 185, 198, 0.08)');
    radial.addColorStop(0.68, 'rgba(160, 165, 178, 0.14)');
    radial.addColorStop(0.92, 'rgba(210, 215, 228, 0.22)');
    radial.addColorStop(0.97, 'rgba(240, 240, 248, 0.04)');
    radial.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(cx, cy, cx, 0, Math.PI * 2);
    ctx.fill();

    // Twin swept motion streaks for high-RPM realism
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(i * Math.PI);
      const streak = ctx.createRadialGradient(0, 0, 12, 0, 0, cx * 0.96);
      streak.addColorStop(0, 'rgba(255,255,255,0)');
      streak.addColorStop(0.6, 'rgba(220,225,235,0.22)');
      streak.addColorStop(0.95, 'rgba(255,255,255,0.08)');
      streak.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = streak;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, cx * 0.95, -0.34, 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftGlowTexture(
  innerColor: string,
  midColor: string,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.38, midColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildStealthDrone(
  carbonMap: THREE.CanvasTexture,
  carbonRoughness: THREE.CanvasTexture,
  rotorBlurTex: THREE.CanvasTexture,
  glowTex: THREE.CanvasTexture,
): {
  drone: THREE.Group;
  rotors: THREE.Object3D[];
  gimbalHead: THREE.Group;
  coreGlowMat: THREE.MeshStandardMaterial;
  disposables: Array<THREE.BufferGeometry | THREE.Material>;
} {
  const drone = new THREE.Group();
  const rotors: THREE.Object3D[] = [];
  const disposables: Array<THREE.BufferGeometry | THREE.Material> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Materials with realistic roughness / metalness contrast
  const carbonShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e1e23,
      map: carbonMap,
      roughnessMap: carbonRoughness,
      roughness: 0.46,
      metalness: 0.35,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
    }),
  );

  const matteChassisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x131317,
      roughness: 0.72,
      metalness: 0.25,
    }),
  );

  const machinedAlloyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c2d34,
      roughness: 0.28,
      metalness: 0.86,
    }),
  );

  const rimHighlightAlloy = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x565864,
      roughness: 0.22,
      metalness: 0.92,
    }),
  );

  const visorGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x090a0d,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );

  const coreGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff5a2a,
      emissive: 0xf04416,
      emissiveIntensity: 3.1,
      roughness: 0.3,
      metalness: 0.1,
    }),
  );

  const rotorBladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a1a1f,
      roughness: 0.38,
      metalness: 0.65,
    }),
  );

  const rotorBlurMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: rotorBlurTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  // 1. Primary Central Chassis (extruded stealth fuselage profile)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.12, -0.18);
  hullShape.lineTo(-0.92, 0.22);
  hullShape.lineTo(-0.46, 0.34);
  hullShape.lineTo(0.46, 0.34);
  hullShape.lineTo(0.92, 0.22);
  hullShape.lineTo(1.12, -0.18);
  hullShape.lineTo(0.76, -0.34);
  hullShape.lineTo(-0.76, -0.34);
  hullShape.closePath();

  const hullGeo = trackGeo(
    new THREE.ExtrudeGeometry(hullShape, {
      depth: 1.75,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.09,
      bevelThickness: 0.12,
    }),
  );
  hullGeo.center();
  const hullMesh = new THREE.Mesh(hullGeo, matteChassisMat);
  hullMesh.scale.set(0.98, 0.85, 1.05);
  hullMesh.position.set(0, 0.08, -0.08);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  drone.add(hullMesh);

  // 2. Sculpted Upper Avionics Canopy (catches cool overhead studio key light)
  const canopyShape = new THREE.Shape();
  canopyShape.moveTo(-0.76, 0);
  canopyShape.lineTo(-0.48, 0.34);
  canopyShape.quadraticCurveTo(0, 0.42, 0.48, 0.34);
  canopyShape.lineTo(0.76, 0);
  canopyShape.closePath();

  const canopyGeo = trackGeo(
    new THREE.ExtrudeGeometry(canopyShape, {
      depth: 1.48,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.16,
    }),
  );
  canopyGeo.center();
  const canopyMesh = new THREE.Mesh(canopyGeo, carbonShellMat);
  canopyMesh.position.set(0, 0.38, -0.06);
  canopyMesh.scale.set(0.96, 0.92, 1.0);
  drone.add(canopyMesh);

  // 3. Center Spine Crease / Cooling Ridge
  const ridgeGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.05, 1.68));
  const ridgeMesh = new THREE.Mesh(ridgeGeo, rimHighlightAlloy);
  ridgeMesh.position.set(0, 0.56, -0.08);
  drone.add(ridgeMesh);

  // 4. Front Optical Visor Slit (signature stealth face)
  const visorGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.15, 0.28));
  const visorMesh = new THREE.Mesh(visorGeo, visorGlassMat);
  visorMesh.position.set(0, 0.14, 0.94);
  visorMesh.rotation.x = 0.08;
  drone.add(visorMesh);

  // Twin recessed stereo obstacle-avoidance lenses
  const eyeGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.052, 0.08, 20));
  const eyeRingGeo = trackGeo(new THREE.TorusGeometry(0.054, 0.008, 12, 24));
  [-0.36, 0.36].forEach((xPos) => {
    const eye = new THREE.Mesh(eyeGeo, visorGlassMat);
    eye.rotation.x = Math.PI / 2;
    eye.position.set(xPos, 0.14, 1.07);
    drone.add(eye);

    const ring = new THREE.Mesh(eyeRingGeo, rimHighlightAlloy);
    ring.position.set(xPos, 0.14, 1.08);
    drone.add(ring);
  });

  // Subtle horizontal brow trim above visor
  const browGeo = trackGeo(new THREE.BoxGeometry(1.36, 0.032, 0.12));
  const browMesh = new THREE.Mesh(browGeo, machinedAlloyMat);
  browMesh.position.set(0, 0.24, 0.98);
  drone.add(browMesh);

  // 5. Nose-down front bumper intake splitter
  const chinGeo = trackGeo(new THREE.BoxGeometry(1.52, 0.06, 0.32));
  const chinMesh = new THREE.Mesh(chinGeo, machinedAlloyMat);
  chinMesh.position.set(0, -0.05, 0.86);
  drone.add(chinMesh);

  // 6. Shoulder Fairing Blades flanking the main fuselage
  [-1, 1].forEach((side) => {
    const fairingGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.18, 1.38));
    const fairing = new THREE.Mesh(fairingGeo, carbonShellMat);
    fairing.position.set(side * 0.96, 0.08, -0.1);
    fairing.rotation.z = side * -0.18;
    drone.add(fairing);
  });

  // 7. Four Swept Carbon-Fiber Rotor Arms + Nacelles + Spinning Rotors
  const armConfigs = [
    { x: -1, z: 1, tipX: -2.95, tipY: 0.16, tipZ: 1.08, spinDir: 1 },
    { x: 1, z: 1, tipX: 2.95, tipY: 0.16, tipZ: 1.08, spinDir: -1 },
    { x: -1, z: -1, tipX: -2.65, tipY: 0.34, tipZ: -1.45, spinDir: -1 },
    { x: 1, z: -1, tipX: 2.65, tipY: 0.34, tipZ: -1.45, spinDir: 1 },
  ];

  const nacelleProfile = [
    new THREE.Vector2(0.0, -0.19),
    new THREE.Vector2(0.18, -0.18),
    new THREE.Vector2(0.26, -0.08),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0.24, 0.16),
    new THREE.Vector2(0.11, 0.2),
    new THREE.Vector2(0.0, 0.2),
  ];
  const nacelleGeo = trackGeo(new THREE.LatheGeometry(nacelleProfile, 28));
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.268, 0.016, 12, 32));
  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 18));
  const bladeGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.016, 0.11));
  const blurDiscGeo = trackGeo(new THREE.CircleGeometry(1.26, 48));

  armConfigs.forEach((cfg) => {
    const start = new THREE.Vector3(
      cfg.x * 0.88,
      cfg.z > 0 ? 0.12 : 0.18,
      cfg.z * 0.42,
    );
    const mid = new THREE.Vector3(
      cfg.tipX * 0.56,
      cfg.z > 0 ? 0.2 : 0.3,
      cfg.tipZ * 0.56,
    );
    const end = new THREE.Vector3(cfg.tipX, cfg.tipY, cfg.tipZ);

    const curve = new THREE.CatmullRomCurve3([start, mid, end]);
    const armGeo = trackGeo(new THREE.TubeGeometry(curve, 22, 0.092, 12, false));
    const armMesh = new THREE.Mesh(armGeo, carbonShellMat);
    drone.add(armMesh);

    // Subtle upper metallic spar highlight
    const sparCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(start.x, start.y + 0.065, start.z),
      new THREE.Vector3(mid.x, mid.y + 0.065, mid.z),
      new THREE.Vector3(end.x, end.y + 0.065, end.z),
    ]);
    const sparGeo = trackGeo(
      new THREE.TubeGeometry(sparCurve, 18, 0.022, 8, false),
    );
    const sparMesh = new THREE.Mesh(sparGeo, rimHighlightAlloy);
    drone.add(sparMesh);

    // Motor nacelle
    const nacelle = new THREE.Mesh(nacelleGeo, machinedAlloyMat);
    nacelle.position.copy(end);
    drone.add(nacelle);

    const collar = new THREE.Mesh(collarGeo, rimHighlightAlloy);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(end.x, end.y + 0.05, end.z);
    drone.add(collar);

    // Rotor group (spins continuously)
    const rotorPivot = new THREE.Group();
    rotorPivot.position.set(end.x, end.y + 0.24, end.z);
    rotorPivot.userData.spinDir = cfg.spinDir;

    const hub = new THREE.Mesh(hubGeo, rimHighlightAlloy);
    rotorPivot.add(hub);

    const bladeA = new THREE.Mesh(bladeGeo, rotorBladeMat);
    bladeA.position.x = 0.62;
    bladeA.rotation.x = 0.14 * cfg.spinDir;
    rotorPivot.add(bladeA);

    const bladeB = new THREE.Mesh(bladeGeo, rotorBladeMat);
    bladeB.position.x = -0.62;
    bladeB.rotation.x = -0.14 * cfg.spinDir;
    rotorPivot.add(bladeB);

    const blurDisc = new THREE.Mesh(blurDiscGeo, rotorBlurMat);
    blurDisc.rotation.x = -Math.PI / 2;
    blurDisc.position.y = 0.015;
    blurDisc.renderOrder = 3;
    rotorPivot.add(blurDisc);

    drone.add(rotorPivot);
    rotors.push(rotorPivot);
  });

  // 8. Twin Sculpted Angled Landing Skids (iconic front-view legs framing the gimbal)
  [-1, 1].forEach((side) => {
    // Front strut descending sharply from shoulder
    const frontLegCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.92, -0.05, 0.34),
      new THREE.Vector3(side * 1.18, -0.58, 0.26),
      new THREE.Vector3(side * 1.24, -1.28, 0.2),
    ]);
    const frontLegGeo = trackGeo(
      new THREE.TubeGeometry(frontLegCurve, 18, 0.056, 10, false),
    );
    drone.add(new THREE.Mesh(frontLegGeo, carbonShellMat));

    // Rear diagonal support strut
    const rearLegCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.88, -0.06, -0.56),
      new THREE.Vector3(side * 1.08, -0.62, -0.46),
      new THREE.Vector3(side * 1.16, -1.28, -0.34),
    ]);
    const rearLegGeo = trackGeo(
      new THREE.TubeGeometry(rearLegCurve, 16, 0.048, 10, false),
    );
    drone.add(new THREE.Mesh(rearLegGeo, matteChassisMat));

    // Horizontal skid rail foot
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.24, -1.28, 0.42),
      new THREE.Vector3(side * 1.2, -1.28, -0.06),
      new THREE.Vector3(side * 1.16, -1.28, -0.68),
    ]);
    const railGeo = trackGeo(
      new THREE.TubeGeometry(railCurve, 14, 0.054, 10, false),
    );
    drone.add(new THREE.Mesh(railGeo, machinedAlloyMat));

    // Anodized knee brace joint
    const braceGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.09, 0.56));
    const brace = new THREE.Mesh(braceGeo, machinedAlloyMat);
    brace.position.set(side * 0.86, -0.32, -0.08);
    brace.rotation.z = side * -0.22;
    drone.add(brace);
  });

  // 9. Underslung 3-Axis Cinema Gimbal & Glowing Signal-Orange Thermal Core
  const gimbalMountGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.24, 0.2, 24));
  const gimbalMount = new THREE.Mesh(gimbalMountGeo, machinedAlloyMat);
  gimbalMount.position.set(0, -0.28, 0.06);
  drone.add(gimbalMount);

  const gimbalHead = new THREE.Group();
  gimbalHead.position.set(0, -0.58, 0.06);

  // Gimbal U-yoke
  const yokeSideGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.44, 0.22));
  [-0.36, 0.36].forEach((xOffset) => {
    const yoke = new THREE.Mesh(yokeSideGeo, machinedAlloyMat);
    yoke.position.set(xOffset, 0.04, 0);
    gimbalHead.add(yoke);
  });

  const yokeCrossGeo = trackGeo(new THREE.BoxGeometry(0.8, 0.08, 0.22));
  const yokeCross = new THREE.Mesh(yokeCrossGeo, machinedAlloyMat);
  yokeCross.position.set(0, 0.26, 0);
  gimbalHead.add(yokeCross);

  // Glowing horizontal payload cylinder (signature orange focal point from reference)
  const payloadBarrelGeo = trackGeo(
    new THREE.CylinderGeometry(0.24, 0.24, 0.58, 32),
  );
  const payloadBarrel = new THREE.Mesh(payloadBarrelGeo, coreGlowMat);
  payloadBarrel.rotation.z = Math.PI / 2;
  payloadBarrel.position.set(0, -0.08, 0.02);
  gimbalHead.add(payloadBarrel);

  // Machined end caps capping the orange payload barrel
  const capGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 32));
  [-0.29, 0.29].forEach((xOff) => {
    const cap = new THREE.Mesh(capGeo, matteChassisMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(xOff, -0.08, 0.02);
    gimbalHead.add(cap);
  });

  // Soft additive halo plane directly around the orange core
  const haloMat = trackMat(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xff5a22,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(2.35, 1.55, 1);
  halo.position.set(0, -0.1, 0.14);
  gimbalHead.add(halo);

  // Real localized warm point light casting orange bounce onto inner skids & belly
  const gimbalLight = new THREE.PointLight(0xf04416, 8.5, 5.2, 2);
  gimbalLight.position.set(0, -0.18, 0.22);
  gimbalHead.add(gimbalLight);

  drone.add(gimbalHead);

  // Tiny recessed twin belly struts
  [-0.54, 0.54].forEach((xPos) => {
    const strutGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.022, 0.56, 8));
    const strut = new THREE.Mesh(strutGeo, rimHighlightAlloy);
    strut.position.set(xPos, -0.44, 0.34);
    strut.rotation.z = xPos > 0 ? 0.16 : -0.16;
    drone.add(strut);
  });

  return { drone, rotors, gimbalHead, coreGlowMat, disposables };
}

export default function HeroDroneScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Software WebGL guard (matches Three.js skill directive)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d0d10, 0.068);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    camera.position.set(0, 0.42, 7.6);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    // Studio environment reflection via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Procedural textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { map: carbonMap, roughnessMap: carbonRoughness } =
      createCarbonTexture();
    carbonMap.anisotropy = maxAniso;
    carbonRoughness.anisotropy = maxAniso;
    const rotorBlurTex = createRotorBlurTexture();
    const glowTex = createSoftGlowTexture(
      'rgba(255, 118, 60, 0.92)',
      'rgba(240, 68, 22, 0.28)',
    );
    const moteTex = createSoftGlowTexture(
      'rgba(230, 232, 240, 0.6)',
      'rgba(180, 184, 198, 0.14)',
    );

    // Low-key dramatic 3-point studio lighting
    const hemi = new THREE.HemisphereLight(0xaab4cc, 0x26140e, 1.35);
    scene.add(hemi);

    // Strong top-back rim light to sculpt the matte-black stealth silhouette
    const rimKey = new THREE.DirectionalLight(0xeef2ff, 3.6);
    rimKey.position.set(0.6, 5.2, -3.4);
    scene.add(rimKey);

    // Cool subtle front-left fill
    const fillLeft = new THREE.DirectionalLight(0xc2cadb, 1.45);
    fillLeft.position.set(-5.0, 1.8, 3.6);
    scene.add(fillLeft);

    // Faint warm right edge kicker
    const fillRight = new THREE.DirectionalLight(0xffb49a, 0.72);
    fillRight.position.set(5.2, -0.8, 2.2);
    scene.add(fillRight);

    // Build stealth quadcopter
    const { drone, rotors, gimbalHead, coreGlowMat, disposables } =
      buildStealthDrone(carbonMap, carbonRoughness, rotorBlurTex, glowTex);
    drone.position.set(0, -0.05, 0);
    scene.add(drone);

    // Subtle atmospheric drifting dust particles
    const moteCount = 65;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 11;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(motePositions, 3),
    );
    const moteMat = new THREE.PointsMaterial({
      map: moteTex,
      size: 0.085,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer tracking with exponential damping (no GC in loop)
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetPointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      targetPointer.x = 0;
      targetPointer.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      // Pull camera back gracefully on narrower viewports so full rotor span fits
      camera.position.z = w < 640 ? 11.4 : w < 1024 ? 9.4 : 7.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += delta;

      currentPointer.x = THREE.MathUtils.damp(
        currentPointer.x,
        reducedMotion ? 0 : targetPointer.x,
        3.2,
        delta,
      );
      currentPointer.y = THREE.MathUtils.damp(
        currentPointer.y,
        reducedMotion ? 0 : targetPointer.y,
        3.2,
        delta,
      );

      // Gentle autonomous hover bob + cursor-reactive bank/pitch
      const hoverY = reducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.085;
      drone.position.y = -0.05 + hoverY;
      drone.rotation.y = currentPointer.x * 0.14;
      drone.rotation.x = 0.09 + currentPointer.y * 0.075;
      drone.rotation.z = -currentPointer.x * 0.065;

      // Subtle gimbal stabilization counter-tilt
      gimbalHead.rotation.x = -currentPointer.y * 0.05;
      gimbalHead.rotation.y = -currentPointer.x * 0.09;

      // Subtle thermal core breathing glow
      coreGlowMat.emissiveIntensity =
        2.95 + (reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.35);

      // High-RPM spinning rotors
      const spinSpeed = reducedMotion ? 0 : 28;
      for (let i = 0; i < rotors.length; i++) {
        const dir = (rotors[i].userData.spinDir as number) || 1;
        rotors[i].rotation.y += delta * spinSpeed * dir;
      }

      // Gentle mote drift
      motes.rotation.y = elapsed * 0.015;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      carbonMap.dispose();
      carbonRoughness.dispose();
      rotorBlurTex.dispose();
      glowTex.dispose();
      moteTex.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}
