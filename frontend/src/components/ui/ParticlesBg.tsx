"use client";
import { useCallback } from "react";
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";
import type { Engine } from "tsparticles-engine";

export default function ParticlesBg() {
  const init = useCallback(async (engine: Engine) => {
    await loadFull(engine);
  }, []);

  return (
    <div className="absolute inset-0 -z-10">
      <Particles
        id="tsparticles"
        init={init}
        options={{
          fullScreen: { enable: false },
          background: { color: "#fdfbfb" },
          particles: {
            number: { value: 25, density: { enable: true, area: 800 } },
            color: { value: "#4FA2D4" },
            shape: { type: "circle" },
            opacity: { value: 0.1 },
            size: { value: 3, random: true },
            move: {
              enable: true,
              speed: 0.2,
              direction: "none",
              outModes: { default: "out" },
            },
          },
          detectRetina: true,
        }}
      />
    </div>
  );
}
