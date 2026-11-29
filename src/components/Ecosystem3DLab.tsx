import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import {
  computeStemSimulation,
  DEFAULT_STEM_INPUTS,
  type StemSimulationInputs,
  type StemSimulationOutputs,
} from '../utils/stemModel';

interface Ecosystem3DLabProps {
  inputs: StemSimulationInputs;
  onChangeInputs: (next: StemSimulationInputs) => void;
  onRecordTrial?: (inputs: StemSimulationInputs, outputs: StemSimulationOutputs) => void;
  compact?: boolean;
}

type CameraPresetKey = 'overview' | 'solar' | 'river';

interface InspectionInfo {
  title: string;
  stemTag: string;
  detail: string;
}

const INSPECTION_MAP: Record<string, InspectionInfo> = {
  school: {
    title: 'Gedung Sekolah Hijau & Panel Surya',
    stemTag: 'Technology & Engineering',
    detail:
      'Panel surya atap mengubah energi cahaya matahari menjadi listrik bersih sekolah (hingga 45 kWh/hari), mengurangi ketergantungan energi fosil sebagai wujud amanah menjaga bumi.',
  },
  turbine: {
    title: 'Turbin Energi Terbarukan',
    stemTag: 'Science & Technology',
    detail:
      'Energi gerak angin menggerakkan rotor generator bersih. Semakin tinggi adopsi energi terbarukan dan disiplin hemat listrik, semakin cepat turbin menyuplai daya bersih.',
  },
  river: {
    title: 'Aliran Sungai & Sensor Kualitas Air',
    stemTag: 'Science & Mathematics',
    detail:
      'Sensor digital memantau kejernihan air. Pengurangan sampah plastik sekali pakai langsung menaikkan kualitas air dan mencegah penyumbatan saluran (QS. Ar-Rum [30]: 41).',
  },
  forest: {
    title: 'Sabuk Hijau & Pohon Penyerap Karbon',
    stemTag: 'Science (Ekologi)',
    detail:
      'Setiap pohon menyerap ±0,06 kg CO₂/hari lewat fotosintesis dan membantu resapan air hujan, menjaga keseimbangan ekosistem (tawazun).',
  },
};

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { label: 'Ikhtisar Kampus', pos: [14, 10.5, 15], target: [0, 1.2, 0] },
  solar: { label: 'Panel Surya', pos: [4.5, 6.8, 7.2], target: [-2.2, 2.4, -1.5] },
  river: { label: 'Sungai & Sensor', pos: [7.5, 5.2, 9.5], target: [2.2, 0.5, 2.5] },
};

// Module-scope reusable math helpers (Zero GC in render loop)
const _dummy = new THREE.Object3D();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _colorHealthy = new THREE.Color(0x0ea5e9);
const _colorMid = new THREE.Color(0x47968a);
const _colorPolluted = new THREE.Color(0x7c6f5b);
const _tempColor = new THREE.Color();
const _skyClear = new THREE.Color(0xcfe9f7);
const _skySmog = new THREE.Color(0xc2c6c3);
const _beaconGreen = new THREE.Color(0x10b981);
const _beaconAmber = new THREE.Color(0xf59e0b);
const _beaconRed = new THREE.Color(0xef4444);

export function Ecosystem3DLab({
  inputs,
  onChangeInputs,
  onRecordTrial,
  compact = false,
}: Ecosystem3DLabProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputsRef = useRef<StemSimulationInputs>(inputs);
  const outputs = useMemo(() => computeStemSimulation(inputs), [inputs]);
  const outputsRef = useRef<StemSimulationOutputs>(outputs);

  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('overview');
  const [inspected, setInspected] = useState<InspectionInfo | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [justRecorded, setJustRecorded] = useState(false);

  const presetTriggerRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  useEffect(() => {
    inputsRef.current = inputs;
    outputsRef.current = outputs;
  }, [inputs, outputs]);

  const handleSelectPreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    const p = CAMERA_PRESETS[key];
    presetTriggerRef.current = {
      active: true,
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
    };
  };

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    // Detect software WebGL via renderer string (threejs/SKILL.md)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('Peramban tidak mendukung WebGL. Menampilkan ringkasan simulasi.');
      return;
    }

    const width = mountEl.clientWidth || 800;
    const height = mountEl.clientHeight || 460;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeee4);
    scene.fog = new THREE.FogExp2(0xdbeee4, 0.017);

    // Procedural Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 5.5;
    controls.maxDistance = 28;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.update();

    controls.addEventListener('start', () => {
      // Cancel scripted camera transition immediately when user interacts
      presetTriggerRef.current.active = false;
    });

    // Studio & Outdoor Lighting Rig (Warm key + cool sky/ground Hemisphere + rim)
    const hemiLight = new THREE.HemisphereLight(0xcbeafe, 0x3b5239, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4dc, 1.55);
    sunLight.position.set(14, 20, 11);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 52;
    const d = 15;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xa7f3d0, 0.45);
    rimLight.position.set(-12, 8, -12);
    scene.add(rimLight);

    // Track disposable geometries & materials
    const disposables: { dispose: () => void }[] = [envTex];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    // ================= 1. EXTENDED TERRAIN & HORIZON =================
    const terrainGeo = trackGeo(new THREE.CylinderGeometry(28, 30, 1.2, 48));
    const terrainMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x86ab7c,
        roughness: 0.92,
        metalness: 0.02,
      })
    );
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.y = -0.6;
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // Raised Campus Plaza Pad
    const plazaGeo = trackGeo(new THREE.BoxGeometry(9.5, 0.14, 7.6));
    const plazaMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6e8e3,
        roughness: 0.85,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    plazaMesh.position.set(-2.4, 0.07, -1.5);
    plazaMesh.receiveShadow = true;
    scene.add(plazaMesh);

    // Distant Rolling Hills (Natural outdoor perimeter, never boxed walls)
    const hillGeo = trackGeo(new THREE.ConeGeometry(5.5, 3.2, 7));
    const hillMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6f986a,
        roughness: 0.95,
        metalness: 0,
      })
    );
    const hillCoords: [number, number, number, number][] = [
      [-16, -15, 1.4, 0.2],
      [-6, -18, 1.8, 0.6],
      [9, -17, 1.5, 1.1],
      [17, -12, 1.3, 0.4],
      [-18, 6, 1.2, 0.9],
    ];
    hillCoords.forEach(([hx, hz, hs, hr]) => {
      const hill = new THREE.Mesh(hillGeo, hillMat);
      hill.position.set(hx, 1.1 * hs - 0.1, hz);
      hill.scale.set(hs, hs, hs);
      hill.rotation.y = hr;
      scene.add(hill);
    });

    // ================= 2. COMPOSITE SCHOOL + SOLAR ARRAY (8+ parts) =================
    const schoolGroup = new THREE.Group();
    schoolGroup.position.set(-2.4, 0.14, -1.6);
    schoolGroup.userData.inspectKey = 'school';

    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfbfcf9, roughness: 0.78, metalness: 0.04 })
    );
    const trimMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.52, metalness: 0.12 })
    );
    const roofMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75, metalness: 0.05 })
    );
    const windowMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15, metalness: 0.6 })
    );
    const solarFrameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.85 })
    );
    const solarCellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0f294a,
        roughness: 0.14,
        metalness: 0.55,
        clearcoat: 0.9,
        emissive: new THREE.Color(0x0ea5e9),
        emissiveIntensity: 0.08,
      })
    );

    // Main Hall
    const mainHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.4, 2.2, 3.6)), wallMat);
    mainHall.position.y = 1.1;
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    schoolGroup.add(mainHall);

    // Porch Canopy & Columns
    const porchRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.18, 1.4)), trimMat);
    porchRoof.position.set(0, 1.65, 2.4);
    porchRoof.castShadow = true;
    schoolGroup.add(porchRoof);

    const colGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 1.65, 12));
    [-0.95, 0.95].forEach((cx) => {
      const col = new THREE.Mesh(colGeo, wallMat);
      col.position.set(cx, 0.825, 2.95);
      col.castShadow = true;
      schoolGroup.add(col);
    });

    // Entrance Door
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.4, 0.1)), trimMat);
    door.position.set(0, 0.7, 1.82);
    schoolGroup.add(door);

    // Windows
    const winGeo = trackGeo(new THREE.BoxGeometry(0.9, 0.75, 0.08));
    [-2.1, -1.1, 1.1, 2.1].forEach((wx) => {
      const w = new THREE.Mesh(winGeo, windowMat);
      w.position.set(wx, 1.25, 1.82);
      schoolGroup.add(w);
    });

    // Pitched Roof (Extruded prism)
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-2.1, 0);
    roofShape.lineTo(0, 1.25);
    roofShape.lineTo(2.1, 0);
    roofShape.closePath();
    const roofGeo = trackGeo(
      new THREE.ExtrudeGeometry(roofShape, {
        depth: 6.8,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 2,
      })
    );
    roofGeo.rotateY(Math.PI / 2);
    roofGeo.center();
    const roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.position.y = 2.8;
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    schoolGroup.add(roofMesh);

    // Rooftop Solar Panels (4 panels whose count/visibility & glow scale with solarAdoptionPct)
    const solarPanels: THREE.Group[] = [];
    const panelFrameGeo = trackGeo(new THREE.BoxGeometry(1.25, 0.06, 0.95));
    const panelGlassGeo = trackGeo(new THREE.BoxGeometry(1.15, 0.07, 0.85));
    [-2.1, -0.7, 0.7, 2.1].forEach((px) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 2.92, 0.92);
      pGroup.rotation.x = 0.54; // Matches pitched roof slope
      const frame = new THREE.Mesh(panelFrameGeo, solarFrameMat);
      const cell = new THREE.Mesh(panelGlassGeo, solarCellMat);
      cell.position.y = 0.015;
      pGroup.add(frame, cell);
      schoolGroup.add(pGroup);
      solarPanels.push(pGroup);
    });

    // Contact shadow beneath school
    const contactMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x0b1f14,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    const schoolShadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(7.2, 4.4)),
      contactMat
    );
    schoolShadow.rotation.x = -Math.PI / 2;
    schoolShadow.position.set(0, 0.02, 0);
    schoolGroup.add(schoolShadow);
    scene.add(schoolGroup);

    // ================= 3. COMPOSITE WIND TURBINE (6 parts) =================
    const turbineGroup = new THREE.Group();
    turbineGroup.position.set(-6.4, 0, 2.8);
    turbineGroup.userData.inspectKey = 'turbine';

    const turbinePad = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.75, 0.9, 0.2, 16)),
      plazaMat
    );
    turbinePad.position.y = 0.1;
    turbinePad.receiveShadow = true;
    turbineGroup.add(turbinePad);

    const mastMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.5 })
    );
    const mast = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.2, 4.6, 16)),
      mastMat
    );
    mast.position.y = 2.4;
    mast.castShadow = true;
    turbineGroup.add(mast);

    const nacelle = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.45, 0.42, 0.9)),
      mastMat
    );
    nacelle.position.set(0, 4.7, 0.1);
    nacelle.castShadow = true;
    turbineGroup.add(nacelle);

    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(0, 4.7, 0.62);
    const hub = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.18, 0.42, 16)),
      trimMat
    );
    hub.rotation.x = Math.PI / 2;
    rotorGroup.add(hub);

    const bladeGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.9, 0.04));
    bladeGeo.translate(0, 0.95, 0);
    for (let i = 0; i < 3; i++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.z = (i * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(bladeGeo, mastMat);
      blade.castShadow = true;
      bladeWrap.add(blade);
      rotorGroup.add(bladeWrap);
    }
    turbineGroup.add(rotorGroup);
    scene.add(turbineGroup);

    // ================= 4. RIVER & WATER QUALITY SENSOR =================
    const riverGroup = new THREE.Group();
    riverGroup.userData.inspectKey = 'river';

    // River bed
    const bedGeo = trackGeo(new THREE.PlaneGeometry(34, 4.2, 1, 1));
    const bedMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5d5343, roughness: 0.95 })
    );
    const bedMesh = new THREE.Mesh(bedGeo, bedMat);
    bedMesh.rotation.x = -Math.PI / 2;
    bedMesh.rotation.z = -0.35;
    bedMesh.position.set(3.2, 0.02, 3.2);
    riverGroup.add(bedMesh);

    // Animated Water Surface
    const waterGeo = trackGeo(new THREE.PlaneGeometry(34, 3.6, 48, 8));
    const waterMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        roughness: 0.18,
        metalness: 0.1,
        transparent: true,
        opacity: 0.88,
        clearcoat: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.rotation.z = -0.35;
    waterMesh.position.set(3.2, 0.08, 3.2);
    waterMesh.receiveShadow = true;
    riverGroup.add(waterMesh);

    // Digital Water Quality Sensor Station (4 parts)
    const sensorGroup = new THREE.Group();
    sensorGroup.position.set(3.8, 0, 1.5);
    const sensorBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 12)),
      solarFrameMat
    );
    sensorBase.position.y = 0.11;
    const sensorPole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 10)),
      solarFrameMat
    );
    sensorPole.position.y = 0.95;
    const sensorBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.45, 0.36, 0.3)),
      wallMat
    );
    sensorBox.position.y = 1.65;
    const beaconMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 0.9,
        roughness: 0.3,
      })
    );
    const beacon = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.11, 14, 14)),
      beaconMat
    );
    beacon.position.y = 1.98;
    sensorGroup.add(sensorBase, sensorPole, sensorBox, beacon);
    riverGroup.add(sensorGroup);
    scene.add(riverGroup);

    // ================= 5. INSTANCED ECOSYSTEM TREES (MAX 120) =================
    const MAX_TREES = 120;
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 0.95, 8));
    trunkGeo.translate(0, 0.475, 0);
    const trunkMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 })
    );
    const canopyGeo = trackGeo(new THREE.DodecahedronGeometry(0.62, 1));
    canopyGeo.translate(0, 1.32, 0);
    const canopyMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.02 })
    );

    const trunkInstances = new THREE.InstancedMesh(trunkGeo, trunkMat, MAX_TREES);
    const canopyInstances = new THREE.InstancedMesh(canopyGeo, canopyMat, MAX_TREES);
    trunkInstances.castShadow = !isSoftwareGl;
    canopyInstances.castShadow = !isSoftwareGl;
    canopyInstances.receiveShadow = true;
    canopyInstances.userData.inspectKey = 'forest';
    trunkInstances.userData.inspectKey = 'forest';

    // Deterministic organic tree coordinates avoiding school plaza & river
    const treeTransforms: { x: number; z: number; scale: number; rot: number; tint: number }[] = [];
    for (let i = 0; i < MAX_TREES; i++) {
      const angle = i * 2.39996; // Golden angle spiral
      const radius = 3.2 + Math.sqrt(i / MAX_TREES) * 11.8;
      let tx = Math.cos(angle) * radius;
      let tz = Math.sin(angle) * radius;

      // Push outside school plaza (-7.5..2.7, -5.6..2.6) and river band
      const inPlaza = tx > -7.6 && tx < 2.8 && tz > -5.8 && tz < 2.6;
      const distRiver = Math.abs((tx - 3.2) * 0.34 + (tz - 3.2) * 0.94);
      if (inPlaza || distRiver < 2.3) {
        tx = tx < 0 ? tx - 6.8 : tx + 5.6;
        tz = tz < 0 ? tz - 5.2 : tz + 4.8;
      }

      const scale = 0.85 + ((i * 37) % 30) / 100; // ±15% natural variation
      const tint = ((i * 19) % 100) / 100;
      treeTransforms.push({ x: tx, z: tz, scale, rot: (i * 0.7) % Math.PI, tint });
    }

    treeTransforms.forEach((t, idx) => {
      _dummy.position.set(t.x, 0, t.z);
      _dummy.rotation.set(0, t.rot, 0);
      _dummy.scale.setScalar(t.scale);
      _dummy.updateMatrix();
      trunkInstances.setMatrixAt(idx, _dummy.matrix);
      canopyInstances.setMatrixAt(idx, _dummy.matrix);

      _tempColor.setHSL(0.36 + (t.tint - 0.5) * 0.04, 0.58, 0.34 + t.tint * 0.12);
      canopyInstances.setColorAt(idx, _tempColor);
    });
    trunkInstances.instanceMatrix.needsUpdate = true;
    canopyInstances.instanceMatrix.needsUpdate = true;
    if (canopyInstances.instanceColor) canopyInstances.instanceColor.needsUpdate = true;
    trunkInstances.computeBoundingSphere();
    canopyInstances.computeBoundingSphere();

    scene.add(trunkInstances, canopyInstances);

    // ================= 6. INSTANCED PLASTIC DEBRIS (MAX 60) =================
    const MAX_DEBRIS = 60;
    const debrisGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.14, 0.18));
    const debrisMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.05 })
    );
    const debrisInstances = new THREE.InstancedMesh(debrisGeo, debrisMat, MAX_DEBRIS);
    const debrisPalette = [0xf43f5e, 0x38bdf8, 0xfbbf24, 0xe2e8f0];
    for (let i = 0; i < MAX_DEBRIS; i++) {
      const along = ((i / MAX_DEBRIS) - 0.5) * 18;
      const offset = ((i * 17) % 10) / 5 - 1.0;
      const rx = 3.2 + along * 0.94 - offset * 0.34;
      const rz = 3.2 + along * 0.34 + offset * 0.94;
      _dummy.position.set(rx, 0.12, rz);
      _dummy.rotation.set((i % 5) * 0.2, i * 0.9, (i % 3) * 0.15);
      _dummy.scale.setScalar(0.8 + (i % 4) * 0.18);
      _dummy.updateMatrix();
      debrisInstances.setMatrixAt(i, _dummy.matrix);
      _tempColor.setHex(debrisPalette[i % debrisPalette.length]);
      debrisInstances.setColorAt(i, _tempColor);
    }
    debrisInstances.instanceMatrix.needsUpdate = true;
    if (debrisInstances.instanceColor) debrisInstances.instanceColor.needsUpdate = true;
    debrisInstances.computeBoundingSphere();
    scene.add(debrisInstances);

    // ================= 7. ATMOSPHERIC PARTICLES =================
    const PARTICLE_COUNT = 160;
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particlePositions[i * 3] = ((i * 73) % 240) / 10 - 12;
      particlePositions[i * 3 + 1] = ((i * 29) % 60) / 10 + 0.5;
      particlePositions[i * 3 + 2] = ((i * 53) % 240) / 10 - 12;
    }
    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.14,
        color: 0xa7f3d0,
        transparent: true,
        opacity: 0.65,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ================= 8. COLORFUL BLOOMING FLOWERS (INSTANCED) =================
    const MAX_FLOWERS = 48;
    const flowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.16, 0));
    const flowerMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.05 })
    );
    const flowerInstances = new THREE.InstancedMesh(flowerGeo, flowerMat, MAX_FLOWERS);
    const flowerPalette = [0xf59e0b, 0xf43f5e, 0x38bdf8, 0xa855f7, 0xfb923c];
    for (let i = 0; i < MAX_FLOWERS; i++) {
      const ang = (i / MAX_FLOWERS) * Math.PI * 2 + (i % 3) * 0.2;
      const rad = 4.6 + (i % 5) * 0.9;
      const fx = -2.4 + Math.cos(ang) * rad;
      const fz = -1.5 + Math.sin(ang) * rad;
      _dummy.position.set(fx, 0.16, fz);
      _dummy.rotation.set(0, i * 0.7, 0);
      _dummy.scale.setScalar(0.85 + (i % 3) * 0.2);
      _dummy.updateMatrix();
      flowerInstances.setMatrixAt(i, _dummy.matrix);
      _tempColor.setHex(flowerPalette[i % flowerPalette.length]);
      flowerInstances.setColorAt(i, _tempColor);
    }
    flowerInstances.instanceMatrix.needsUpdate = true;
    if (flowerInstances.instanceColor) flowerInstances.instanceColor.needsUpdate = true;
    flowerInstances.computeBoundingSphere();
    scene.add(flowerInstances);

    // ================= 9. FLOATING STYLIZED CLOUDS =================
    const cloudMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 })
    );
    const cloudPuffGeo = trackGeo(new THREE.SphereGeometry(0.95, 12, 10));
    const clouds: { group: THREE.Group; baseX: number; speed: number }[] = [];
    const cloudConfigs: [number, number, number, number, number][] = [
      [-10, 9.2, -10, 1.0, 0.28],
      [2, 10.4, -13, 1.25, 0.2],
      [11, 8.8, -7, 0.9, 0.34],
    ];
    cloudConfigs.forEach(([cx, cy, cz, cs, cSpeed]) => {
      const cGroup = new THREE.Group();
      cGroup.position.set(cx, cy, cz);
      cGroup.scale.setScalar(cs);
      const p1 = new THREE.Mesh(cloudPuffGeo, cloudMat);
      const p2 = new THREE.Mesh(cloudPuffGeo, cloudMat);
      p2.position.set(0.9, -0.15, 0.1);
      p2.scale.setScalar(0.78);
      const p3 = new THREE.Mesh(cloudPuffGeo, cloudMat);
      p3.position.set(-0.85, -0.2, -0.1);
      p3.scale.setScalar(0.72);
      cGroup.add(p1, p2, p3);
      scene.add(cGroup);
      clouds.push({ group: cGroup, baseX: cx, speed: cSpeed });
    });

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on click for STEM inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const inspectTargets: THREE.Object3D[] = [
      schoolGroup,
      turbineGroup,
      riverGroup,
      canopyInstances,
    ];
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drags
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(inspectTargets, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.inspectKey) {
          obj = obj.parent;
        }
        const key = obj?.userData?.inspectKey;
        if (key && INSPECTION_MAP[key]) {
          setInspected(INSPECTION_MAP[key]);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Context loss & resize handling
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Konteks 3D terhenti sementara. Muat ulang halaman jika perlu.');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth || 800;
      const h = mountEl.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with Software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let currentTurbineSpeed = 1.0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const curIn = inputsRef.current;
      const curOut = outputsRef.current;

      // 1. Update visible trees, flowers & plastic debris count cleanly
      trunkInstances.count = Math.min(MAX_TREES, Math.max(5, Math.round(curIn.treeCount)));
      canopyInstances.count = trunkInstances.count;
      flowerInstances.count = Math.min(
        MAX_FLOWERS,
        Math.max(4, Math.round((curOut.sustainabilityIndex / 100) * MAX_FLOWERS))
      );
      debrisInstances.count = Math.min(MAX_DEBRIS, Math.round(curIn.plasticPerWeek * 2));

      if (!prefersReducedMotion) {
        clouds.forEach((c) => {
          c.group.position.x += delta * c.speed;
          if (c.group.position.x > 18) c.group.position.x = -18;
        });
      }

      // 2. Solar panels visibility & glow
      const activePanels = Math.ceil((curIn.solarAdoptionPct / 100) * solarPanels.length);
      solarPanels.forEach((p, idx) => {
        p.visible = idx < activePanels;
      });
      solarCellMat.emissiveIntensity = 0.04 + (curIn.solarAdoptionPct / 100) * 0.42;

      // 3. Smooth damped turbine spin
      const targetSpeed = prefersReducedMotion
        ? 0
        : 0.4 + ((curIn.solarAdoptionPct + curIn.energySavingPct) / 200) * 3.8;
      currentTurbineSpeed = THREE.MathUtils.damp(currentTurbineSpeed, targetSpeed, 4, delta);
      rotorGroup.rotation.z -= delta * currentTurbineSpeed;

      // 4. Water color & gentle wave motion
      const wq = curOut.waterQualityPct / 100;
      if (wq >= 0.7) {
        waterMat.color.lerp(_colorHealthy, 0.08);
      } else if (wq >= 0.45) {
        waterMat.color.lerp(_colorMid, 0.08);
      } else {
        waterMat.color.lerp(_colorPolluted, 0.08);
      }

      if (!prefersReducedMotion) {
        const posAttr = waterGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i);
          const y = posAttr.getY(i);
          posAttr.setZ(i, Math.sin(x * 0.6 + elapsed * 2.2) * 0.03 + Math.cos(y * 1.1 + elapsed * 1.5) * 0.02);
        }
        posAttr.needsUpdate = true;
      }

      // 5. Beacon & Sky Fog mood
      const targetBeacon =
        curOut.statusCode === 'LESTARI'
          ? _beaconGreen
          : curOut.statusCode === 'WASPADA'
          ? _beaconAmber
          : _beaconRed;
      beaconMat.color.lerp(targetBeacon, 0.12);
      beaconMat.emissive.lerp(targetBeacon, 0.12);

      const smogRatio = THREE.MathUtils.clamp((100 - curOut.sustainabilityIndex) / 100, 0, 1);
      if (scene.background instanceof THREE.Color) {
        scene.background.copy(_skyClear).lerp(_skySmog, smogRatio * 0.65);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
        scene.fog.density = 0.015 + smogRatio * 0.014;
      }

      // 6. Particles drift
      if (!prefersReducedMotion) {
        const pPos = particleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          let py = pPos.getY(i) + delta * (0.18 + smogRatio * 0.25);
          if (py > 6.8) py = 0.5;
          pPos.setY(i, py);
        }
        pPos.needsUpdate = true;
      }
      particleMat.color.setHex(curOut.statusCode === 'LESTARI' ? 0x6ee7b7 : curOut.statusCode === 'WASPADA' ? 0xfde68a : 0x9ca3af);

      // 7. Smooth exponential camera preset transition
      if (presetTriggerRef.current.active) {
        _targetCamPos.copy(presetTriggerRef.current.pos);
        _targetLookAt.copy(presetTriggerRef.current.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 5, delta);

        if (camera.position.distanceTo(_targetCamPos) < 0.05) {
          presetTriggerRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  const handleRecord = () => {
    if (!onRecordTrial) return;
    onRecordTrial(inputs, outputs);
    setJustRecorded(true);
    setTimeout(() => setJustRecorded(false), 1800);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-emerald-950/15 bg-[#DCEEE4] ${
        compact ? 'h-[460px]' : 'h-[560px] sm:h-[620px]'
      }`}
    >
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Simulasi 3D Ekosistem Sekolah Hijau"
      />

      {/* Fallback if WebGL unavailable */}
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#EFF5EF] p-6 text-center">
          <div className="max-w-md space-y-2">
            <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-900">{webglError}</p>
            <p className="text-xs text-slate-600">
              Indeks Kelestarian saat ini: {outputs.sustainabilityIndex}% ({outputs.statusLabel})
            </p>
          </div>
        </div>
      )}

      {/* Top-Left Compact Telemetry Readout (Solid/semi-opaque, NO backdrop-filter over WebGL) */}
      <div className="absolute top-3.5 left-3.5 z-10 max-w-[300px] rounded-xl bg-white/95 border border-emerald-950/10 p-3.5 shadow-sm pointer-events-auto">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-500">Data Simulasi 3D</span>
          <span
            className={`inline-flex items-center gap-1 font-bold ${
              outputs.statusCode === 'LESTARI'
                ? 'text-emerald-700'
                : outputs.statusCode === 'WASPADA'
                ? 'text-amber-700'
                : 'text-red-700'
            }`}
          >
            {outputs.statusCode === 'LESTARI' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" />
            )}
            <span>{outputs.statusLabel}</span>
          </span>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2 text-center border-t border-slate-100 pt-2">
          <div>
            <div className="text-[11px] text-slate-500">Tawazun</div>
            <div className="font-mono-num text-sm font-bold text-slate-900">
              {outputs.sustainabilityIndex}%
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">CO₂ Bersih</div>
            <div className="font-mono-num text-sm font-bold text-slate-900">
              {outputs.netEmissionKg} kg
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">Air Bersih</div>
            <div className="font-mono-num text-sm font-bold text-slate-900">
              {outputs.waterQualityPct}%
            </div>
          </div>
        </div>
      </div>

      {/* Top-Right Inspection Popover when clicking a 3D object */}
      {inspected && (
        <div className="absolute top-3.5 right-3.5 z-10 max-w-xs rounded-xl bg-white/95 border border-emerald-950/15 p-3.5 shadow-sm pointer-events-auto animate-pop-in">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold text-emerald-800">
                {inspected.stemTag}
              </div>
              <div className="text-sm font-bold text-slate-900">{inspected.title}</div>
            </div>
            <button
              type="button"
              onClick={() => setInspected(null)}
              className="text-xs text-slate-500 hover:text-slate-800 px-1.5 py-0.5 rounded"
              aria-label="Tutup info objek 3D"
            >
              Tutup
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">{inspected.detail}</p>
        </div>
      )}

      {/* Hint label when nothing inspected yet */}
      {!inspected && (
        <div className="hidden sm:flex absolute top-3.5 right-3.5 z-10 items-center gap-1.5 rounded-lg bg-white/90 border border-emerald-950/10 px-3 py-1.5 text-xs text-slate-600 pointer-events-none">
          <Info className="w-3.5 h-3.5 text-emerald-700" />
          <span>Seret untuk memutar · Klik gedung, turbin, pohon, atau sungai</span>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(920px,95%)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-xl bg-white/95 border border-b-0 border-emerald-950/15 text-xs font-semibold text-slate-700 hover:text-emerald-800 shadow-sm"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Tampilkan Kontrol 3D</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Sembunyikan Kontrol</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full rounded-2xl bg-white/95 border border-emerald-950/15 p-3.5 sm:p-4 shadow-md space-y-3">
            {/* Camera Presets + Record Button */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
                  <Camera className="w-3.5 h-3.5" />
                  Kamera:
                </span>
                {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectPreset(key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      activePreset === key
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {CAMERA_PRESETS[key].label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeInputs(DEFAULT_STEM_INPUTS)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                {onRecordTrial && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 whitespace-nowrap"
                  >
                    {justRecorded ? (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Terekam!</span>
                      </>
                    ) : (
                      <>
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Rekam Data Percobaan</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* 4 STEM Variable Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="s3d-plastic" className="font-medium text-slate-700">
                    Plastik / Minggu
                  </label>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {inputs.plasticPerWeek} bks
                  </span>
                </div>
                <input
                  id="s3d-plastic"
                  type="range"
                  min={0}
                  max={30}
                  step={1}
                  value={inputs.plasticPerWeek}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, plasticPerWeek: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-700 cursor-pointer h-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="s3d-trees" className="font-medium text-slate-700">
                    Jumlah Pohon
                  </label>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {inputs.treeCount} btg
                  </span>
                </div>
                <input
                  id="s3d-trees"
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={inputs.treeCount}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, treeCount: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-700 cursor-pointer h-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="s3d-solar" className="font-medium text-slate-700">
                    Panel Surya Atap
                  </label>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {inputs.solarAdoptionPct}%
                  </span>
                </div>
                <input
                  id="s3d-solar"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={inputs.solarAdoptionPct}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, solarAdoptionPct: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-700 cursor-pointer h-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="s3d-saving" className="font-medium text-slate-700">
                    Hemat Air & Listrik
                  </label>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {inputs.energySavingPct}%
                  </span>
                </div>
                <input
                  id="s3d-saving"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={inputs.energySavingPct}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, energySavingPct: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-700 cursor-pointer h-1.5"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
