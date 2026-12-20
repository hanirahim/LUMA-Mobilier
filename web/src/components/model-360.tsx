"use client";

import { useEffect, useRef, useState } from "react";

/** Loads Google's <model-viewer> once, in the browser only. */
export function loadModelViewer() {
  return import("@google/model-viewer");
}

type Props = {
  glb: string;
  usdz?: string;
  alt: string;
  poster?: string;
  /** Turns slowly on its own until the visitor takes it in hand. */
  autoRotate?: boolean;
  /** Shows the « Voir chez moi » augmented-reality button on phones. */
  ar?: boolean;
  /** Real height of the piece in cm: the model is scaled to it, so AR shows it at its true size. */
  heightCm?: number;
  className?: string;
};

/** Vue 360° : the piece's 3D model, turned with a finger or the mouse, and placed in the room in AR. */
export function Model360({ glb, usdz, alt, poster, autoRotate = true, ar = true, heightCm, className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    let viewer: HTMLElement | null = null;
    let alive = true;
    setState("loading");
    loadModelViewer()
      .then(() => {
        if (!alive) return;
        viewer = document.createElement("model-viewer");
        const attributes: Record<string, string> = {
          src: glb,
          alt,
          "camera-controls": "",
          "touch-action": "pan-y",
          "shadow-intensity": "1",
          "shadow-softness": "0.8",
          exposure: "1",
          "environment-image": "neutral",
          "interaction-prompt": "none",
          "camera-orbit": "30deg 75deg auto",
        };
        if (poster) attributes.poster = poster;
        if (autoRotate) Object.assign(attributes, { "auto-rotate": "", "auto-rotate-delay": "0", "rotation-per-second": "24deg" });
        if (ar) Object.assign(attributes, { ar: "", "ar-modes": "webxr scene-viewer quick-look", "ar-scale": "fixed" });
        if (ar && usdz) attributes["ios-src"] = usdz;
        for (const [name, value] of Object.entries(attributes)) viewer.setAttribute(name, value);
        viewer.style.width = "100%";
        viewer.style.height = "100%";
        viewer.style.background = "#ffffff";
        if (ar) {
          const button = document.createElement("button");
          button.slot = "ar-button";
          button.type = "button";
          button.textContent = "Voir chez moi";
          button.className = "absolute bottom-4 left-4 rounded-full bg-ink px-4 py-2 text-xs font-medium text-ivory";
          viewer.appendChild(button);
        }
        viewer.addEventListener("load", () => {
          if (!alive || !viewer) return;
          // AI models come out about 1 m tall: bring them to the piece's real size.
          const model = viewer as HTMLElement & { getDimensions?: () => { y: number }; scale: string };
          const height = model.getDimensions?.().y ?? 0;
          if (heightCm && height > 0) {
            const factor = heightCm / 100 / height;
            if (Math.abs(factor - 1) > 0.02) model.scale = `${factor} ${factor} ${factor}`;
          }
          setState("ready");
        });
        viewer.addEventListener("error", () => alive && setState("error"));
        box.appendChild(viewer);
      })
      .catch(() => alive && setState("error"));
    return () => {
      alive = false;
      viewer?.remove();
    };
  }, [glb, usdz, alt, poster, autoRotate, ar, heightCm]);

  return (
    <div className={`relative overflow-hidden bg-white ${className ?? ""}`}>
      <div ref={host} className="absolute inset-0" />
      {state === "loading" ? <p className="pointer-events-none absolute inset-x-0 bottom-1/2 text-center text-sm text-ink/50">Chargement de la vue 360°…</p> : null}
      {state === "error" ? <p className="absolute inset-x-0 bottom-1/2 text-center text-sm text-ink/60">La vue 360° n’a pas pu s’ouvrir.</p> : null}
    </div>
  );
}
