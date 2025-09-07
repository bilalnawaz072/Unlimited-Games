import * as THREE from 'three';

export class LightSystem {
  public position: THREE.Vector3;

  constructor(initialPosition: THREE.Vector3 = new THREE.Vector3(3, 5, 2)) {
    this.position = initialPosition;
  }

  // We can add methods here later to make the light move, e.g., update()
  public getPosition(): THREE.Vector3 {
    return this.position;
  }
}
