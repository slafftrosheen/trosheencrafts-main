import { Suspense, useEffect, useMemo, useRef, type ComponentRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Box3, PMREMGenerator, Vector3 } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls, ContactShadows, useGLTF, Html, useProgress } from "@react-three/drei";
import { useSetText } from "@/lib/setCopy";

function CanvasLoader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div role="status" className="border border-border bg-background/90 px-4 py-2 text-xs font-medium backdrop-blur">
        {progress.toFixed(0)}%
      </div>
    </Html>
  );
}

function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const size = useThree(state => state.size);
  const { centre, height, radius } = useMemo(() => {
    const box = new Box3().setFromObject(scene);
    const dims = box.getSize(new Vector3());
    return { centre: box.getCenter(new Vector3()).negate(), height: dims.y, radius: dims.length() / 2 };
  }, [scene]);
  // Gallery uploads can be in metres or millimetres. Keep their authored
  // transforms, colours and textures and fit a parent group to the viewport.
  const scale = 1.77 * Math.min(1, size.width / size.height) / (radius || 1);
  return (
    <>
      <group scale={scale}>
        <group position={centre}><primitive object={scene} /></group>
      </group>
      <ContactShadows key={scale} position={[0, -height * scale / 2 - .004, 0]}
        color="#321f13" opacity={.65} frames={1} far={.52} scale={5} blur={1.35} resolution={512} />
    </>
  );
}

function GalleryLight() {
  const { scene, gl, invalidate } = useThree();
  useEffect(() => {
    if (!gl.extensions.has("EXT_color_buffer_float") && !gl.extensions.has("EXT_color_buffer_half_float")) return;
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(gl);
    const map = generator.fromScene(room, 0, .1, 100, { size: 128 });
    room.dispose();
    generator.dispose();
    scene.environment = map.texture;
    scene.environmentIntensity = .42;
    invalidate();
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [scene, gl, invalidate]);
  return (
    <>
      <hemisphereLight args={[0xfffbf4, 0xb9a395, .62]} />
      <directionalLight position={[-6, 8, 5]} color="#fff4e2" intensity={2.25} />
      <directionalLight position={[5, 6, -7]} color="#ffe9d5" intensity={1.1} />
    </>
  );
}

export default function UploadedModel({ modelUrl }: { modelUrl: string }) {
  const t = useSetText();
  const orbit = useRef<ComponentRef<typeof OrbitControls>>(null);
  return (
    <div className="ts-stage" tabIndex={0} role="group" aria-label={t("keys")}
      onKeyDown={event => {
        const c = orbit.current;
        if (!c || event.ctrlKey || event.altKey || event.metaKey) return;
        switch (event.key) {
          case "ArrowLeft": c.setAzimuthalAngle(c.getAzimuthalAngle() - Math.PI / 12); break;
          case "ArrowRight": c.setAzimuthalAngle(c.getAzimuthalAngle() + Math.PI / 12); break;
          case "ArrowUp": c.setPolarAngle(c.getPolarAngle() - Math.PI / 18); break;
          case "ArrowDown": c.setPolarAngle(c.getPolarAngle() + Math.PI / 18); break;
          case "Home": c.reset(); break;
          case "+": case "=": c.dollyIn(1 / 1.2); break;
          case "-": c.dollyOut(1 / 1.2); break;
          default: return;
        }
        c.update();
        event.preventDefault();
      }}>
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [1.4, 2.25, 5.2], fov: 40 }}>
        <OrbitControls ref={orbit} makeDefault enablePan={false} minDistance={1.9} maxDistance={10} maxPolarAngle={Math.PI * .49} />
        <GalleryLight />
        <Suspense fallback={<CanvasLoader />}>
          <GltfModel url={modelUrl} />
        </Suspense>
      </Canvas>
    </div>
  );
}
