import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

import classicLaptopModel from "@/assets/models/classic-laptop.glb.asset.json";
import { featuredProjects } from "@/lib/portfolio-data";

function cssColor(token: string): THREE.Color {
  const value = window.getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas color conversion is unavailable.");
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const pixel = context.getImageData(0, 0, 1, 1).data;
  return new THREE.Color(pixel[0] / 255, pixel[1] / 255, pixel[2] / 255);
}

function drawProjectPreview(canvas: HTMLCanvasElement, projectIndex: number) {
  const context = canvas.getContext("2d");
  const project = featuredProjects[projectIndex];
  if (!context || !project) return;
  const background = window.getComputedStyle(document.documentElement).getPropertyValue("--forest-950").trim();
  const panel = window.getComputedStyle(document.documentElement).getPropertyValue("--forest-800").trim();
  const mint = window.getComputedStyle(document.documentElement).getPropertyValue("--mint").trim();
  const cyan = window.getComputedStyle(document.documentElement).getPropertyValue("--cyan").trim();
  canvas.width = 1280;
  canvas.height = 720;
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = mint;
  context.fillRect(0, 0, 14, canvas.height);
  context.font = "500 23px 'IBM Plex Mono', monospace";
  context.fillStyle = mint;
  context.fillText("UZAN KHAN / SELECTED WORK", 76, 80);
  context.font = "600 76px 'Space Grotesk', sans-serif";
  context.fillStyle = "#f2f7f3";
  context.fillText(project.name.slice(0, 18), 76, 200);
  context.font = "400 26px 'Manrope', sans-serif";
  context.fillStyle = "#b0c1b6";
  context.fillText(project.category, 79, 252);
  context.fillStyle = panel;
  context.fillRect(76, 315, 510, 250);
  context.fillRect(620, 315, 584, 250);
  context.fillStyle = cyan;
  for (let index = 0; index < 5; index += 1) {
    context.fillRect(108, 355 + index * 36, 210 + ((index * 47) % 180), 8);
  }
  context.fillStyle = mint;
  context.fillRect(660, 356, 420, 10);
  context.fillStyle = "#a3b6aa";
  context.font = "400 24px 'IBM Plex Mono', monospace";
  context.fillText("BUILD SECURE. SCALE SMART. SHIP FAST.", 660, 424);
  context.fillStyle = cyan;
  context.fillRect(660, 470, 160, 4);
}

function Laptop({ progress, projectIndex }: { progress: MutableRefObject<number>; projectIndex: number }) {
  const { scene } = useGLTF(classicLaptopModel.url);
  const laptopRef = useRef<THREE.Group>(null);
  const [previewTexture, setPreviewTexture] = useState<THREE.CanvasTexture | null>(null);
  const previewCanvas = useRef<HTMLCanvasElement | null>(null);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.castShadow = true;
      node.receiveShadow = true;
      const sources = Array.isArray(node.material) ? node.material : [node.material];
      const replacements = sources.map((source) => source.clone());
      node.material = Array.isArray(node.material) ? replacements : replacements[0];
    });
    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 3.8 / size.x;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
    return clone;
  }, [scene]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    previewCanvas.current = canvas;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    setPreviewTexture(texture);
    return () => {
      texture.dispose();
      model.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => material.dispose());
      });
    };
  }, [model]);

  useEffect(() => {
    const canvas = previewCanvas.current;
    if (!canvas) return;
    drawProjectPreview(canvas, projectIndex);
    if (previewTexture) previewTexture.needsUpdate = true;
    const alloy = cssColor("--metal");
    const keyColor = cssColor("--forest-800");
    const screenColor = cssColor("--foreground");
    model.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        if (material.name === "classic_laptop_screen") {
          material.map = previewTexture;
          material.color.copy(screenColor);
          material.emissive.copy(screenColor);
          material.emissiveIntensity = 0.28;
          material.roughness = 0.24;
        } else {
          material.color.copy(node.name.includes("keyboard") ? keyColor : alloy);
          material.metalness = node.name.includes("keyboard") ? 0.16 : 0.78;
          material.roughness = node.name.includes("keyboard") ? 0.56 : 0.3;
        }
        material.needsUpdate = true;
      }
    });
  }, [model, previewTexture, projectIndex]);

  useFrame(({ camera }, delta) => {
    const group = laptopRef.current;
    if (!group) return;
    const motion = progress.current;
    const targetScale = 1 + motion * 1.75;
    const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, 3.2, delta);
    group.scale.setScalar(nextScale);
    group.position.y = THREE.MathUtils.damp(group.position.y, -0.5 - motion * 0.18, 3, delta);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, -0.16 + motion * 0.12, 3, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 6.6 - motion * 2.8, 2.8, delta);
    camera.lookAt(0, 0.2 + motion * 0.25, 0);
  });

  return <group ref={laptopRef}><primitive object={model} /></group>;
}

export default function CinematicScene({ progress, projectIndex, onReady }: {
  progress: MutableRefObject<number>;
  projectIndex: number;
  onReady: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 1.3, 6.6], fov: 36 }}
      dpr={[1, 1.4]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={() => onReady()}
      shadows
    >
      <color attach="background" args={["#0b1714"]} />
      <fog attach="fog" args={["#0b1714", 9, 18]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={3.1} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 2, -2]} intensity={1.4} />
      <Environment resolution={64}>
        <Lightformer intensity={2.2} position={[3, 4, 1]} scale={[7, 4, 1]} />
        <Lightformer intensity={1.4} position={[-4, 2, -3]} rotation-y={Math.PI / 2} scale={[5, 3, 1]} />
      </Environment>
      <mesh position={[0, -0.95, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#103d2a" roughness={0.84} metalness={0.12} />
      </mesh>
      <Suspense fallback={null}>
        <Laptop progress={progress} projectIndex={projectIndex} />
      </Suspense>
    </Canvas>
  );
}