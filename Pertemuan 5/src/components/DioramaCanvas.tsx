import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AUDIT_CASES, type AnomalyId } from '../data/auditCases';
import { createMaterialLibrary } from '../three/materials';
import { buildSalesCycleDiorama } from '../three/dioramaBuilder';

export interface CameraCommand {
  nonce: number;
  position: [number, number, number];
  target: [number, number, number];
}

export interface BurstCommand {
  nonce: number;
  anomalyId: AnomalyId;
  colorHex: number;
}

interface DioramaCanvasProps {
  phase: 'title' | 'playing' | 'paused' | 'victory';
  activeId: AnomalyId | null;
  solvedIds: Set<AnomalyId>;
  explodeAmount: number;
  cameraCommand: CameraCommand;
  burstCommand: BurstCommand | null;
  onSelectAnomaly: (id: AnomalyId) => void;
  onHoverAnomaly: (id: AnomalyId | null) => void;
}

// Pre-allocated math objects to guarantee zero GC in the render loop
const _raycaster = new THREE.Raycaster();
_raycaster.layers.set(1);
const _pointer = new THREE.Vector2();
const _destCamPos = new THREE.Vector3(32, 23, 32);
const _destTarget = new THREE.Vector3(0, 0.8, 0);
const _burstOrigin = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export const HERO_CAMERA_POS: [number, number, number] = [32, 23, 32];
export const HERO_CAMERA_TARGET: [number, number, number] = [0, 0.8, 0];

export function DioramaCanvas({
  phase,
  activeId,
  solvedIds,
  explodeAmount,
  cameraCommand,
  burstCommand,
  onSelectAnomaly,
  onHoverAnomaly,
}: DioramaCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Ref mirrors so React state updates never recreate the WebGL scene
  const phaseRef = useRef(phase);
  const activeIdRef = useRef(activeId);
  const solvedIdsRef = useRef(solvedIds);
  const explodeAmountRef = useRef(explodeAmount);
  const hoveredIdRef = useRef<AnomalyId | null>(null);
  const onSelectRef = useRef(onSelectAnomaly);
  const onHoverRef = useRef(onHoverAnomaly);

  phaseRef.current = phase;
  activeIdRef.current = activeId;
  solvedIdsRef.current = solvedIds;
  explodeAmountRef.current = explodeAmount;
  onSelectRef.current = onSelectAnomaly;
  onHoverRef.current = onHoverAnomaly;

  const transitionActiveRef = useRef(false);
  const triggerBurstRef = useRef<((id: AnomalyId, colorHex: number) => void) | null>(null);

  useEffect(() => {
    _destCamPos.set(...cameraCommand.position);
    _destTarget.set(...cameraCommand.target);
    transitionActiveRef.current = true;
  }, [cameraCommand]);

  useEffect(() => {
    if (burstCommand && triggerBurstRef.current) {
      triggerBurstRef.current(burstCommand.anomalyId, burstCommand.colorHex);
    }
  }, [burstCommand]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f7f5);
    scene.fog = new THREE.Fog(0xf7f7f5, 58, 128);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(21.5, width / height, 1, 220);
    camera.position.set(...HERO_CAMERA_POS);
    camera.lookAt(...HERO_CAMERA_TARGET);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Reflection Environment (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting Rig
    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.05);
    keyLight.position.set(18, 28, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 75;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x64748b, 1.18);
    hemiLight.position.set(0, 22, 0);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.72);
    rimLight.position.set(-20, 14, -18);
    scene.add(rimLight);

    // Build Material Library & Diorama
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const materials = createMaterialLibrary(maxAnisotropy);
    const diorama = buildSalesCycleDiorama(materials);
    scene.add(diorama.root);

    triggerBurstRef.current = (anomalyId: AnomalyId, colorHex: number) => {
      const caseDef = AUDIT_CASES.find((c) => c.id === anomalyId);
      if (caseDef) {
        _burstOrigin.set(
          caseDef.focusTarget[0],
          caseDef.focusTarget[1] + 0.8,
          caseDef.focusTarget[2]
        );
        diorama.triggerBurst(_burstOrigin, colorHex);
      }
    };

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.target.set(...HERO_CAMERA_TARGET);
    controls.minDistance = 9;
    controls.maxDistance = 64;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI * 0.46;

    const handleControlStart = () => {
      // Cancel scripted camera fly-to when user grabs camera manually
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Pre-compile shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & Pointer Selection (distinguish drag from click)
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverCheck = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (phaseRef.current !== 'playing') {
        if (hoveredIdRef.current !== null) {
          hoveredIdRef.current = null;
          onHoverRef.current(null);
          renderer.domElement.style.cursor = 'grab';
        }
        return;
      }
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(diorama.colliders, false);
      const nextHover =
        hits.length > 0 ? (hits[0].object.userData.anomalyId as AnomalyId) : null;

      if (nextHover !== hoveredIdRef.current) {
        hoveredIdRef.current = nextHover;
        onHoverRef.current(nextHover);
      }
      renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (phaseRef.current !== 'playing') return;
      const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dist > 6) return; // Was an orbit/pan drag

      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(diorama.colliders, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.anomalyId as AnomalyId;
        onSelectRef.current(hitId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // WebGL Context Loss Safety
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Resize Observer
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop with Software-WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Title screen atmospheric gentle camera orbit
      if (phaseRef.current === 'title' && !transitionActiveRef.current) {
        const orbitAngle = elapsed * 0.14 + Math.PI * 0.25;
        const radius = 44;
        camera.position.x = Math.cos(orbitAngle) * radius;
        camera.position.z = Math.sin(orbitAngle) * radius;
        camera.position.y = 23.5 + Math.sin(elapsed * 0.35) * 1.4;
        controls.target.set(0, 0.8, 0);
      } else if (transitionActiveRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _destCamPos.x, 6.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _destCamPos.y, 6.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _destCamPos.z, 6.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _destTarget.x, 7.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _destTarget.y, 7.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _destTarget.z, 7.5, dt);

        if (
          camera.position.distanceTo(_destCamPos) < 0.06 &&
          controls.target.distanceTo(_destTarget) < 0.04
        ) {
          camera.position.copy(_destCamPos);
          controls.target.copy(_destTarget);
          transitionActiveRef.current = false;
        }
      }

      controls.update();

      diorama.update(
        dt,
        elapsed,
        explodeAmountRef.current,
        solvedIdsRef.current,
        hoveredIdRef.current,
        activeIdRef.current
      );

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
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      diorama.dispose();
      materials.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f7f7f5] z-30 p-6">
          <div className="max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
            <h2 className="text-lg font-bold text-zinc-900">Konteks WebGL Terjeda</h2>
            <p className="mt-2 text-sm text-zinc-600">
              Tampilan 3D sedang memulihkan sumber daya grafis. Silakan muat ulang jika tidak kembali otomatis.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
