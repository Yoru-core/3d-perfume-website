import * as THREE from "three/webgpu";

// Pre-allocate colors outside useFrame (zero garbage collection)
export const HERO_COLOR = new THREE.Color("#a36a76"); // Warm rose (Hero)
export const STORY_COLOR = new THREE.Color("#1f0c11"); // Deep velvet burgundy (Section 2)
export const INGREDIENTS_COLOR = new THREE.Color("#0f0a0c"); // Obsidian studio dark (Section 3)
