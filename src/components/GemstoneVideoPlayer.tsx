import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  Pause,
  Play,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { GemstoneItem } from '../data/catalog';
import {
  buildGemstoneRig,
  buildJewelryStudioEnvMap,
  buildStudioBackdropTexture,
  resolveOpticalProfile,
} from '../three/gemstoneGeometry';

interface GemstoneVideoPlayerProps {
  gem: GemstoneItem;
  autoPlay?: boolean;
  className?: string;
}

type CameraPreset = 'crown' | 'top' | 'side';

const SPEEDS = [0.5, 1, 2] as const;

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  crown: { label: 'Crown', pos: [0, 2.25, 2.85], target: [0, 0.84, 0] },
  top: { label: 'Top', pos: [0, 3.45, 0.36], target: [0, 0.84, 0] },
  side: { label: 'Profile', pos: [0, 1.02, 3.22], target: [0, 0.82, 0] },
};

function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);
  } catch {
    return false;
  }
}

export function GemstoneVideoPlayer({
  gem,
  autoPlay = true,
  className = 'aspect-[4/3]',
}: GemstoneVideoPlayerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [speed, setSpeed] = useState<number>(1);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [angleDeg, setAngleDeg] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('crown');
  const [webglError, setWebglError] = useState<boolean>(false);

  const isPlayingRef = useRef<boolean>(isPlaying);
  const speedRef = useRef<number>(speed);
  const zoomedRef = useRef<boolean>(zoomed);
  const presetTargetPosRef = useRef<THREE.Vector3 | null>(null);
  const presetTargetLookRef = useRef<THREE.Vector3 | null>(null);
  const userInteractingRef = useRef<boolean>(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    zoomedRef.current = zoomed;
  }, [zoomed]);

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const cfg = CAMERA_PRESETS[preset];
    presetTargetPosRef.current = new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    presetTargetLookRef.current = new THREE.Vector3(cfg.target[0], cfg.target[1], cfg.target[2]);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setWebglError(false);
    angleRef.current = 0;
    setAngleDeg(0);

    let renderer: THREE.WebGLRenderer;
    try {
      // Probe software GL on a minimal renderer first, or create renderer with safe flags
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL(renderer);
    const width = Math.max(320, container.clientWidth || 640);
    const height = Math.max(240, container.clientHeight || 480);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const profile = resolveOpticalProfile(gem);
    renderer.toneMappingExposure = profile.isDiamond ? 1.24 : profile.isDarkStage ? 1.2 : 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const backdropTexture = buildStudioBackdropTexture(
      profile.backdropCenter,
      profile.backdropEdge,
    );
    scene.background = backdropTexture;

    // High-contrast jeweler's lightbox PMREM environment for crisp facet flashes
    const studioEnv = buildJewelryStudioEnvMap(renderer);
    scene.environment = studioEnv.envMap;

    // Camera positioned at clean 45° gemological crown inspection angle
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    const initialPreset = CAMERA_PRESETS.crown;
    camera.position.set(initialPreset.pos[0], initialPreset.pos[1], initialPreset.pos[2]);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(initialPreset.target[0], initialPreset.target[1], initialPreset.target[2]);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 1.75;
    controls.maxDistance = 5.4;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const onControlsStart = () => {
      userInteractingRef.current = true;
      // Yield immediately to user orbit drag
      presetTargetPosRef.current = null;
      presetTargetLookRef.current = null;
    };
    const onControlsEnd = () => {
      userInteractingRef.current = false;
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('end', onControlsEnd);

    // 3-Point Studio Lighting + Overhead Softboxes tuned for maximum stone clarity
    const hemiLight = new THREE.HemisphereLight(
      0xffffff,
      profile.isDarkStage ? 0x2a3140 : 0xe8e5ef,
      profile.isDarkStage ? 0.95 : 0.78,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, profile.isDiamond ? 2.85 : 2.35);
    keyLight.position.set(3.6, 5.4, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 15;
      const d = 2.4;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef5ff, 1.45);
    fillLight.position.set(-4.2, 3.4, 2.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.9);
    rimLight.position.set(0.4, 4.2, -4.4);
    scene.add(rimLight);

    // Overhead studio RectAreaLight softboxes on hardware GPU for smooth facet light sweeps
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight(0xffffff, 3.6, 3.8, 3.8);
      topSoftbox.position.set(0, 4.6, 0.6);
      topSoftbox.lookAt(0, 0.85, 0);
      scene.add(topSoftbox);

      const sideSoftbox = new THREE.RectAreaLight(0xf3f7ff, 2.2, 2.6, 3.4);
      sideSoftbox.position.set(-3.8, 2.4, 2.2);
      sideSoftbox.lookAt(0, 0.85, 0);
      scene.add(sideSoftbox);
    }

    // Build Grounded 3D Faceted Gemstone + Optical Turntable Assembly
    const rig = buildGemstoneRig(gem, isSoftwareGl);
    scene.add(rig.root);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(240, Math.round(entry.contentRect.width));
      const nextH = Math.max(180, Math.round(entry.contentRect.height));
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
    });
    resizeObserver.observe(container);

    // Animation loop (zero GC allocations per frame; paced on software WebGL)
    const clock = new THREE.Clock();
    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let uiSyncAccum = 0;

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        timerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        }, 32);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);

      // 1. Advance smooth 360° turntable rotation (30°/s -> 12s full studio revolution at 1×)
      if (isPlayingRef.current && !userInteractingRef.current) {
        angleRef.current = (angleRef.current + dt * 30 * speedRef.current) % 360;
      }
      const rad = THREE.MathUtils.degToRad(angleRef.current);
      rig.turntableGroup.rotation.y = rad;

      // 2. Smoothly damp camera toward selected preset if active
      if (presetTargetPosRef.current && presetTargetLookRef.current) {
        const lambda = 7.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          presetTargetPosRef.current.x,
          lambda,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          presetTargetPosRef.current.y,
          lambda,
          dt,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          presetTargetPosRef.current.z,
          lambda,
          dt,
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          presetTargetLookRef.current.x,
          lambda,
          dt,
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          presetTargetLookRef.current.y,
          lambda,
          dt,
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          presetTargetLookRef.current.z,
          lambda,
          dt,
        );

        if (camera.position.distanceToSquared(presetTargetPosRef.current) < 0.0004) {
          camera.position.copy(presetTargetPosRef.current);
          controls.target.copy(presetTargetLookRef.current);
          presetTargetPosRef.current = null;
          presetTargetLookRef.current = null;
        }
      }

      // 3. Smooth 2× Macro Loupe Zoom via FOV damping
      const desiredFov = zoomedRef.current ? 19.5 : 34;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, desiredFov, 8, dt);
        camera.updateProjectionMatrix();
      }

      controls.update();
      renderer.render(scene, camera);

      // 4. Sync lightweight HUD angle/timecode at ~12Hz to avoid React re-render overhead
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.08) {
        uiSyncAccum = 0;
        setAngleDeg(Math.round(angleRef.current));
      }

      scheduleNext();
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('end', onControlsEnd);
      controls.dispose();
      rig.dispose();
      studioEnv.dispose();
      backdropTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [gem]);

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed as (typeof SPEEDS)[number]);
    setSpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  const activeProfile = resolveOpticalProfile(gem);
  const currentSecond = ((angleDeg / 360) * 12).toFixed(1).padStart(4, '0');

  return (
    <div
      className={`relative w-full overflow-hidden select-none ${
        activeProfile.isDarkStage ? 'bg-[#0C0F16]' : 'bg-[#F4F3F7]'
      } ${className}`}
    >
      {/* Isolated WebGL Mount Container (React never renders children inside mountRef) */}
      <div
        ref={mountRef}
        aria-label={`Interactive 3D 360 degree studio video of ${gem.title}`}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {webglError && (
        <div
          className={`absolute inset-0 flex items-center justify-center p-6 text-center ${
            activeProfile.isDarkStage ? 'bg-[#0C0F16]' : 'bg-[#F4F3F7]'
          }`}
        >
          <div className="max-w-xs space-y-2">
            <p
              className={`text-sm font-medium ${
                activeProfile.isDarkStage ? 'text-white' : 'text-[#00271E]'
              }`}
            >
              3D Studio View Unavailable
            </p>
            <p
              className={`text-xs ${
                activeProfile.isDarkStage ? 'text-white/70' : 'text-[#646468]'
              }`}
            >
              Please switch to the Gemstone Photo tab or enable hardware acceleration to view the 360° 3D turntable.
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top HUD (no backdrop-blur over WebGL, no pulsating dots) */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.1em] border ${
            activeProfile.isDarkStage
              ? 'bg-[#0B1018]/90 text-white border-white/15'
              : 'bg-[#00271E]/95 text-white border-[#00271E]'
          }`}
        >
          <RotateCw className="w-3 h-3 text-[#FFD799]" />
          <span>
            HD 360° Studio Video · {gem.carat.toFixed(2)} ct {gem.shape}
          </span>
        </span>

        <div className="flex items-center gap-1 pointer-events-auto">
          {(['crown', 'top', 'side'] as CameraPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyCameraPreset(preset)}
              className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                cameraPreset === preset
                  ? activeProfile.isDarkStage
                    ? 'bg-[#FFD799] text-[#00271E] border-[#FFD799] font-bold'
                    : 'bg-[#00271E] text-white border-[#00271E]'
                  : activeProfile.isDarkStage
                    ? 'bg-[#0B1018]/85 text-white/85 border-white/20 hover:border-[#FFD799]'
                    : 'bg-white/95 text-[#2F3033] border-[#D8D6DE] hover:border-[#00271E]'
              }`}
            >
              {CAMERA_PRESETS[preset].label}
            </button>
          ))}
          <span
            className={`hidden sm:inline border px-2 py-0.5 text-[10px] font-mono tabular-nums ${
              activeProfile.isDarkStage
                ? 'bg-[#0B1018]/85 border-white/20 text-white/85'
                : 'bg-white/95 border-[#D8D6DE] text-[#2F3033]'
            }`}
          >
            {angleDeg}°
          </span>
        </div>
      </div>

      {/* Clean Compact Bottom Video Controls Bar (solid translucent dark scrim, no backdrop-blur) */}
      <div className="absolute bottom-0 inset-x-0 bg-[#051813]/92 border-t border-white/10 py-2.5 px-3.5">
        <div className="flex items-center gap-3 text-white">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause 360 video' : 'Play 360 video'}
            className="w-8 h-8 flex items-center justify-center bg-white/12 hover:bg-white/22 border border-white/25 transition-colors cursor-pointer shrink-0"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <input
            type="range"
            min={0}
            max={359}
            value={angleDeg}
            aria-label="Scrub 360 video angle"
            onChange={(e) => {
              const v = Number(e.target.value);
              angleRef.current = v;
              setAngleDeg(v);
            }}
            className="flex-1 accent-[#FFD799] cursor-pointer h-1"
          />

          <span className="hidden sm:inline font-mono text-[10px] tabular-nums text-white/85 whitespace-nowrap">
            0:{currentSecond} / 0:12.0
          </span>

          <button
            type="button"
            onClick={cycleSpeed}
            title="Change playback speed"
            className="px-2 py-1 text-[10px] font-mono font-bold bg-white/12 hover:bg-white/22 border border-white/25 cursor-pointer shrink-0"
          >
            {speed}×
          </button>

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? 'Zoom out' : '2x loupe zoom'}
            title={zoomed ? 'Reset zoom' : '2× Loupe Zoom'}
            className={`w-8 h-8 flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
              zoomed
                ? 'bg-[#FFD799] text-[#00271E] border-[#FFD799]'
                : 'bg-white/12 hover:bg-white/22 text-white border-white/25'
            }`}
          >
            {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
