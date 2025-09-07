import * as THREE from 'three';

export class GeometryUtils {
  static createBranchGeometry(
    length: number, radiusTop: number, radiusBottom: number, segments: number = 8
  ): THREE.CylinderGeometry {
    return new THREE.CylinderGeometry(radiusTop, radiusBottom, length, segments);
  }

  static createCurvedBranch(
    points: THREE.Vector3[], radius: number, color: THREE.Color
  ): THREE.Group {
    const group = new THREE.Group();
    // CORRECTED: Create a new material for each branch group to ensure unique color
    const material = new THREE.MeshLambertMaterial({ color });

    for (let i = 0; i < points.length - 1; i++) {
      const start = points[i];
      const end = points[i + 1];
      const segmentLength = start.distanceTo(end);
      
      const geometry = this.createBranchGeometry(segmentLength, radius, radius * 1.05);
      const segment = new THREE.Mesh(geometry, material);
      
      const midPoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
      segment.position.copy(midPoint);
      
      const direction = new THREE.Vector3().subVectors(end, start).normalize();
      const quaternion = new THREE.Quaternion();
      quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
      segment.setRotationFromQuaternion(quaternion);
      
      group.add(segment);
    }
    
    // Dispose the material when the group is disposed of, preventing memory leaks
    group.userData.dispose = () => {
      material.dispose();
    };

    return group;
  }
}
