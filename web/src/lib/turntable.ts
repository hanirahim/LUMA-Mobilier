"use client";

import { BufferTarget, CanvasSource, canEncodeVideo, Mp4OutputFormat, Output } from "mediabunny";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const VIDEO_WIDTH = 720;
export const VIDEO_HEIGHT = 900;
const FPS = 30;
const SECONDS = 8;
const PHI = THREE.MathUtils.degToRad(75);
const FOV = 30;

/** Soft round shadow under the piece, like the one of the 360° view on the product page. */
function contactShadow(width: number, depth: number) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(0,0,0,0.4)");
  gradient.addColorStop(0.55, "rgba(0,0,0,0.15)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.35, depth * 1.35),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.001;
  return plane;
}

/**
 * Films the 3D model making one full turn (8 s, 720 × 900, MP4 H.264, white background) and returns the file.
 * Each frame is rendered then encoded at its exact time, so the video is smooth even on a slow computer.
 */
export async function renderTurntable(glb: string, onProgress?: (share: number) => void): Promise<Blob> {
  if (typeof VideoEncoder === "undefined" || !(await canEncodeVideo("avc", { width: VIDEO_WIDTH, height: VIDEO_HEIGHT }))) {
    throw new Error("Ce navigateur ne sait pas créer de vidéo MP4 : utilisez Chrome ou Edge à jour.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = VIDEO_WIDTH;
  canvas.height = VIDEO_HEIGHT;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  const scene = new THREE.Scene();
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(VIDEO_WIDTH, VIDEO_HEIGHT, false);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene.background = new THREE.Color(0xffffff);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const gltf = await new GLTFLoader().loadAsync(glb).catch(() => {
      throw new Error("Le modèle 3D n'a pas pu être lu.");
    });
    const model = gltf.scene;
    // Feet on the floor, centred on the turning axis.
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    model.position.set(-center.x, -box.min.y, -center.z);
    scene.add(model);
    scene.add(contactShadow(size.x, size.z));

    // Far enough for the whole piece to stay in the frame from every side.
    const target = new THREE.Vector3(0, size.y / 2, 0);
    // Widest the piece gets while turning, seen from the side or from above.
    const reach = Math.hypot(size.x, size.z) / 2;
    const camera = new THREE.PerspectiveCamera(FOV, VIDEO_WIDTH / VIDEO_HEIGHT, reach / 100, reach * 100);
    const vertical = Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
    const horizontal = vertical * camera.aspect;
    const distance = Math.max(reach / horizontal, size.y / 2 / vertical) * 1.06 + reach * 0.35;

    const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
    const source = new CanvasSource(canvas, { codec: "avc", bitrate: 2_500_000, keyFrameInterval: 2 });
    output.addVideoTrack(source, { frameRate: FPS });
    await output.start();

    const frames = FPS * SECONDS;
    for (let index = 0; index < frames; index += 1) {
      // One full turn: the last frame meets the first, so the video loops without a jump.
      const theta = (2 * Math.PI * index) / frames;
      camera.position.setFromSphericalCoords(distance, PHI, theta).add(target);
      camera.lookAt(target);
      renderer.render(scene, camera);
      await source.add(index / FPS, 1 / FPS);
      onProgress?.((index + 1) / frames);
    }
    await output.finalize();
    const buffer = output.target.buffer;
    if (!buffer) throw new Error("La vidéo n'a pas pu être assemblée.");
    return new Blob([buffer], { type: "video/mp4" });
  } finally {
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        for (const material of [object.material].flat()) material.dispose();
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
  }
}
