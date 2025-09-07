import * as THREE from 'three';
import type { PlantConfig } from '../types';

export class Leaf {
  public mesh: THREE.Mesh;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene, position: THREE.Vector3, direction: THREE.Vector3, config: PlantConfig) {
    this.scene = scene;

    // Use a simple plane or circle for the leaf geometry
    const geometry = new THREE.CircleGeometry(config.leafSize, 6);
    const material = new THREE.MeshLambertMaterial({
        color: new THREE.Color(config.leafColor), // Use leafColor from config
        side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(position);
    this.mesh.castShadow = true;

    // Orient the leaf to face outwards with some randomness
    const randomAxis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    const up = new THREE.Vector3().crossVectors(direction, randomAxis).normalize();
    this.mesh.lookAt(position.clone().add(up));

    scene.add(this.mesh);
  }

  /**
   * Clean up Three.js resources
   */
  dispose(): void {
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    if (Array.isArray(this.mesh.material)) {
        this.mesh.material.forEach(m => m.dispose());
    } else {
        this.mesh.material.dispose();
    }
  }
}
