import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

import { featuredProjects } from "@/lib/portfolio-data";
import LaptopFallback from "@/components/portfolio/LaptopFallback";

function drawProjectPreview(canvas: HTMLCanvasElement, projectIndex: number) {
  canvas.width = 1280;
  canvas.height = 720;
  const context = canvas.getContext("2d");
  const project = featuredProjects[projectIndex];
  if (!context || !project) return;

  context.fillStyle = "#0b1714";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#cfffe5";
  context.fillRect(0, 0, 12, canvas.height);
  context.font = "500 22px 'IBM Plex Mono', monospace";
  context.fillStyle = "#cfffe5";
  context.fillText("UZAN KHAN  /  SELECTED WORK", 72, 74);
  context.font = "600 72px 'Space Grotesk', sans-serif";
  context.fillStyle = "#f2f7f3";
  context.fillText(project.name.slice(0, 19), 72, 196);
  context.font = "400 25px 'Manrope', sans-serif";
  context.fillStyle = "#b0c1b6";
  context.fillText(project.category, 76, 250);
  context.fillStyle = "#173a2c";
  context.fillRect(72, 308, 506, 284);
  context.fillRect(610, 308, 598, 284);
  context.fillStyle = "#00e5ff";
  for (let index = 0; index < 6; index += 1) {
    context.fillRect(106, 348 + index * 36, 190 + ((index * 53) % 170), 7);
  }
  context.fillStyle = "#cfffe5";
  context.font = "500 23px 'IBM Plex Mono', monospace";
  context.fillText("BUILD SECURE. SCALE SMART.", 650, 380);
  context.fillText("SHIP FAST.", 650, 418);
  context.fillStyle = "#b0c1b6";
  context.font = "400 20px 'Manrope', sans-serif";
  context.fillText(project.summary.slice(0, 48), 650, 478);
  context.fillText(project.summary.slice(48, 96), 650, 511);
  context.fillStyle = "#00e5ff";
  context.fillRect(650, 550, 142, 4);
}

function Laptop({
  progress,
  projectIndex,
}: {
  progress: MutableRefObject<number>;
  projectIndex: number;
}) {
  const laptopRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const keysRef = useRef<THREE.InstancedMesh>(null);
  const screenTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    drawProjectPreview(canvas, projectIndex);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [projectIndex]);
  const keyGeometry = useMemo(() => new THREE.BoxGeometry(0.15, 0.025, 0.115), []);
  const keyMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#17221d", roughness: 0.62, metalness: 0.14 }),
    [],
  );
  const keyPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let row = 0; row < 5; row += 1) {
      const count = row === 4 ? 11 : 14;
      const width = row === 4 ? 1.9 : 2.45;
      for (let column = 0; column < count; column += 1) {
        positions.push([
          -width / 2 + (width / Math.max(1, count - 1)) * column,
          0.078,
          -0.64 + row * 0.19,
        ]);
      }
    }
    return positions;
  }, []);

  useEffect(() => () => screenTexture.dispose(), [screenTexture]);

  useEffect(() => {
    const mesh = keysRef.current;
    if (!mesh) return;
    const transform = new THREE.Object3D();
    keyPositions.forEach(([x, y, z], index) => {
      transform.position.set(x, y, z);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [keyPositions]);

  useEffect(
    () => () => {
      keyGeometry.dispose();
      keyMaterial.dispose();
    },
    [keyGeometry, keyMaterial],
  );

  useFrame(({ camera }, delta) => {
    const group = laptopRef.current;
    if (!group) return;
    const amount = progress.current;
    group.scale.setScalar(THREE.MathUtils.damp(group.scale.x, 1 + amount * 1.08, 3.1, delta));
    group.position.y = THREE.MathUtils.damp(group.position.y, -0.82 - amount * 0.12, 3, delta);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, -0.14 + amount * 0.13, 2.8, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, -0.035 - amount * 0.015, 2.8, delta);
    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.damp(
        lidRef.current.rotation.x,
        -0.09 - amount * 0.025,
        2.5,
        delta,
      );
    }
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 6.8 - amount * 2.75, 2.7, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.2 + amount * 0.18, 2.7, delta);
    camera.lookAt(0, 0.34 + amount * 0.23, 0);
  });

  return (
    <group ref={laptopRef} position={[0, -0.82, 0]} rotation={[0, -0.14, 0]}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 0.14, 2.35]} />
        <meshStandardMaterial color="#aeb8b1" metalness={0.78} roughness={0.27} />
      </mesh>
      <mesh position={[0, 0.076, -0.05]} receiveShadow>
        <boxGeometry args={[3.78, 0.025, 2.18]} />
        <meshStandardMaterial color="#28342e" metalness={0.34} roughness={0.48} />
      </mesh>
      <instancedMesh
        ref={keysRef}
        args={[keyGeometry, keyMaterial, keyPositions.length]}
        castShadow
      />
      <mesh position={[0, 0.079, 0.66]} receiveShadow>
        <boxGeometry args={[1.02, 0.014, 0.58]} />
        <meshStandardMaterial color="#7d8c82" metalness={0.32} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.088, 0.66]} receiveShadow>
        <boxGeometry args={[0.94, 0.008, 0.5]} />
        <meshStandardMaterial color="#9aa79e" metalness={0.42} roughness={0.32} />
      </mesh>
      <mesh position={[-1.18, 0.079, 0.92]} castShadow>
        <boxGeometry args={[0.26, 0.016, 0.12]} />
        <meshStandardMaterial color="#66756b" metalness={0.48} roughness={0.36} />
      </mesh>
      <mesh position={[1.18, 0.079, 0.92]} castShadow>
        <boxGeometry args={[0.26, 0.016, 0.12]} />
        <meshStandardMaterial color="#66756b" metalness={0.48} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.025, -1.12]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 3.5, 20]} />
        <meshStandardMaterial color="#77857c" metalness={0.78} roughness={0.24} />
      </mesh>
      <group ref={lidRef} position={[0, 0.03, -1.1]}>
        <mesh position={[0, 1.11, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.86, 2.22, 0.1]} />
          <meshStandardMaterial color="#b9c2bc" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 1.12, 0.053]}>
          <planeGeometry args={[3.56, 1.91]} />
          <meshStandardMaterial color="#07100d" metalness={0.12} roughness={0.19} />
        </mesh>
        <mesh position={[0, 1.12, 0.057]} renderOrder={1}>
          <planeGeometry args={[3.5, 1.85]} />
          <meshBasicMaterial map={screenTexture} toneMapped={false} depthWrite={false} />
        </mesh>
        <mesh position={[0, 2.19, 0.057]}>
          <sphereGeometry args={[0.025, 16, 12]} />
          <meshStandardMaterial color="#29332e" metalness={0.4} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function AmbientParticles() {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(420 * 3);
    let seed = 67;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let index = 0; index < 420; index += 1) {
      positions[index * 3] = (random() - 0.5) * 14;
      positions[index * 3 + 1] = (random() - 0.5) * 7;
      positions[index * 3 + 2] = -2 - random() * 9;
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return result;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.008;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#cffff0"
        size={0.018}
        transparent
        opacity={0.38}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function CinematicScene({
  progress,
  projectIndex,
  onReady,
}: {
  progress: MutableRefObject<number>;
  projectIndex: number;
  onReady: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 1.2, 6.8], fov: 36 }}
      dpr={[1, 1.35]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={() => onReady()}
      fallback={<LaptopFallback projectIndex={projectIndex} />}
      shadows
    >
      <color attach="background" args={["#0b1714"]} />
      <fog attach="fog" args={["#0b1714", 9, 19]} />
      <ambientLight intensity={0.72} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={2.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-4, 2, -2]} intensity={1.35} color="#70d8aa" />
      <Environment resolution={64}>
        <Lightformer intensity={2.1} position={[3, 4, 1]} scale={[7, 4, 1]} />
        <Lightformer
          intensity={1.4}
          position={[-4, 2, -3]}
          rotation-y={Math.PI / 2}
          scale={[5, 3, 1]}
        />
      </Environment>
      <mesh position={[0, -1.03, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#103d2a" roughness={0.82} metalness={0.12} />
      </mesh>
      <AmbientParticles />
      <Suspense fallback={null}>
        <Laptop progress={progress} projectIndex={projectIndex} />
      </Suspense>
    </Canvas>
  );
}
