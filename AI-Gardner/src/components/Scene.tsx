import React, { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { GrowthEngine } from '../systems/GrowthEngine';
import { LightSystem } from '../systems/LightSystem';
import type { PlantConfig } from '../types';
import { OrbitControls } from 'three/examples/jsm/Addons.js';

/**
 * Creates a smooth vertical gradient texture for the scene background.
 */
const createGradientTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 2;
  canvas.height = 512;
  const context = canvas.getContext('2d')!;
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#1c2434'); // Dark blue night sky
  gradient.addColorStop(0.7, '#4a5568'); // Lighter horizon
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return new THREE.CanvasTexture(canvas);
};

interface SceneProps {
  plantConfig: PlantConfig;
  isGrowing: boolean;
  onGrowthComplete?: () => void;
  shouldReset: boolean;
  onResetComplete: () => void;
  showLight: boolean;
  onStatsUpdate: (stats: { branches: number; leaves: number }) => void;
}

export const Scene: React.FC<SceneProps> = ({
  plantConfig,
  isGrowing,
  onGrowthComplete,
  shouldReset,
  onResetComplete,
  showLight,
  onStatsUpdate,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const growthEngineRef = useRef<GrowthEngine | null>(null);
  const lightSphereRef = useRef<THREE.Mesh | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraTargetRef = useRef<{ position: THREE.Vector3; lookAt: THREE.Vector3 } | null>(null);

  // This state flag ensures the "completion" logic runs only once per growth cycle
  const hasCompletedRef = useRef(false);

  const frameCameraOnPlant = useCallback(() => {
    if (!growthEngineRef.current || !cameraRef.current) return;
    const meshes = growthEngineRef.current.getMeshes();
    if (meshes.length === 0) return;

    const boundingBox = new THREE.Box3();
    meshes.forEach(mesh => {
      mesh.updateWorldMatrix(true, false);
      const meshBox = new THREE.Box3().setFromObject(mesh, true);
      if (!meshBox.isEmpty()) {
        boundingBox.union(meshBox);
      }
    });

    if (
      !isFinite(boundingBox.min.x) ||
      !isFinite(boundingBox.min.y) ||
      !isFinite(boundingBox.min.z)
    ) {
      return; // Bounding box is not valid, abort
    }
    
    if (boundingBox.isEmpty()) return;

    const center = new THREE.Vector3();
    boundingBox.getCenter(center);
    const size = new THREE.Vector3();
    boundingBox.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = cameraRef.current.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
    cameraZ *= 1.5; // Add a comfortable margin
    const newPosition = new THREE.Vector3(center.x, center.y + size.y * 0.2, center.z + cameraZ);
    cameraTargetRef.current = { position: newPosition, lookAt: center };
  }, []);

  const onGrowthCompleteInternal = useCallback(() => {
    onGrowthComplete?.();
    frameCameraOnPlant();
  }, [onGrowthComplete, frameCameraOnPlant]);

  // Main useEffect for scene setup - runs ONLY ONCE on component mount
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = createGradientTexture();
    scene.fog = new THREE.Fog(0x1c2434, 20, 50);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 15);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputEncoding = THREE.sRGBEncoding;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 3, 0);
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0x87CEEB, 0x467d46, 0.6));
    scene.add(new THREE.AmbientLight(0xffffff, 0.2));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.0001;
    scene.add(dirLight);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(20, 64), new THREE.MeshStandardMaterial({ color: 0x2d3a2d, roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const lightSystem = new LightSystem(new THREE.Vector3(3, 8, 2));
    growthEngineRef.current = new GrowthEngine(scene, plantConfig, lightSystem);
    lightSphereRef.current = new THREE.Mesh(new THREE.SphereGeometry(0.2), new THREE.MeshBasicMaterial({ color: 0xffff00 }));
    lightSphereRef.current.position.copy(lightSystem.getPosition());
    scene.add(lightSphereRef.current);

    mountRef.current.appendChild(renderer.domElement);
    
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    let lastStatsUpdateTime = 0;
    const statsUpdateInterval = 250;
    let animationId: number;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      controls.update();

      if (cameraTargetRef.current) {
        camera.position.lerp(cameraTargetRef.current.position, 0.05);
        controls.target.lerp(cameraTargetRef.current.lookAt, 0.05);
        if (camera.position.distanceTo(cameraTargetRef.current.position) < 0.1) {
          cameraTargetRef.current = null;
        }
      }
      
      if (growthEngineRef.current) {
        growthEngineRef.current.update();

        // This is the new, stable logic for handling growth completion
        if (!growthEngineRef.current.isGrowing() && growthEngineRef.current.getBranchCount() > 0 && !hasCompletedRef.current) {
            hasCompletedRef.current = true; // Mark as completed
            onGrowthCompleteInternal();     // Call the completion handler only once
        }

        const currentTime = performance.now();
        if (currentTime - lastStatsUpdateTime > statsUpdateInterval) {
          onStatsUpdate(growthEngineRef.current.getStats());
          lastStatsUpdateTime = currentTime;
        }
      }
      
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      growthEngineRef.current?.reset();
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []); // Empty dependency array ensures this setup runs ONLY ONCE

  // Separate, smaller useEffects to handle prop changes reactively
  useEffect(() => { growthEngineRef.current?.setConfig(plantConfig); }, [plantConfig]);

  useEffect(() => { if (lightSphereRef.current) lightSphereRef.current.visible = showLight; }, [showLight]);

  useEffect(() => {
    if (isGrowing) {
      hasCompletedRef.current = false; // Reset completion flag when starting new growth
      growthEngineRef.current?.start();
    } else {
      growthEngineRef.current?.stop();
    }
  }, [isGrowing]);
  
  useEffect(() => {
    if (shouldReset) {
      growthEngineRef.current?.reset();
      hasCompletedRef.current = false; // Reset completion flag on reset
      cameraTargetRef.current = { position: new THREE.Vector3(0, 5, 15), lookAt: new THREE.Vector3(0, 3, 0) };
      onResetComplete();
    }
  }, [shouldReset, onResetComplete]);

  return <div ref={mountRef} style={{ width: '100%', height: '100vh' }} />;
};
