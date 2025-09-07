import * as THREE from 'three';

export class MathUtils {
  /**
   * Creates a normalized vector with slight random variation
   */
  static createRandomDirection(baseDirection: THREE.Vector3, variation: number = 0.1): THREE.Vector3 {
    const direction = baseDirection.clone();
    
    // Add random variation
    direction.x += (Math.random() - 0.5) * variation;
    direction.y += (Math.random() - 0.5) * variation;
    direction.z += (Math.random() - 0.5) * variation;
    
    return direction.normalize();
  }

  /**
   * Linear interpolation between two values
   */
  static lerp(start: number, end: number, factor: number): number {
    return start + (end - start) * factor;
  }

  /**
   * Clamps a value between min and max
   */
  static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }
}
