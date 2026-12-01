import * as THREE from "three/webgpu";

import {
  HERO_COLOR,
  INGREDIENTS_COLOR,
  STORY_COLOR,
} from "@/store/sectionsColors";
import { useFrame, useThree } from "@react-three/fiber";
import { scrollStore } from "@/store/scrollStore";

export function BackgroundController() {
  const { scene } = useThree();

  useFrame((_, delta) => {
    const damp = 1 - Math.exp(-6 * delta);

    // Determine target color based on which section is active
    const targetColor = new THREE.Color().copy(HERO_COLOR);

    if (scrollStore.ingredientsProgress > 0) {
      // Transition from Section 2 -> Section 3
      targetColor.lerpColors(
        STORY_COLOR,
        INGREDIENTS_COLOR,
        scrollStore.ingredientsProgress,
      );
    } else {
      // Transition from Hero -> Section 2
      targetColor.lerpColors(
        HERO_COLOR,
        STORY_COLOR,
        scrollStore.storyProgress,
      );
    }

    // 1. Smoothly transition <color attach="background" />
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(targetColor, damp);
    }

    // 2. Keep <fogExp2 /> matched so edges blend seamlessly
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(targetColor, damp);
    }
  });

  return null;
}
