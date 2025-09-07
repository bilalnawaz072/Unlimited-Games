import * as THREE from 'three';
import { GeometryUtils } from '../utils/GeometryUtils';
import type { BranchConfig, BranchUpdateResult, PlantConfig } from '../types';

export class Branch {
  public config: BranchConfig;
  public state: {
    isGrowing: boolean;
    currentLength: number;
    segments: THREE.Vector3[];
    isComplete: boolean;
  };
  public mesh: THREE.Group;
  private scene: THREE.Scene;
  private plantConfig: PlantConfig;

  constructor(scene: THREE.Scene, config: BranchConfig, plantConfig: PlantConfig) {
    this.scene = scene;
    this.config = { ...config };
    this.plantConfig = plantConfig;
    this.state = {
      isGrowing: true,
      currentLength: 0,
      segments: [config.position.clone()],
      isComplete: false,
    };
    this.mesh = new THREE.Group();
    this.mesh.castShadow = true;
    scene.add(this.mesh);
  }

  update(deltaTime: number, lightPosition: THREE.Vector3): BranchUpdateResult {
    const result: BranchUpdateResult = { newBranches: [], newLeaves: [] };
    if (!this.state.isGrowing || this.state.isComplete) return result;

    const growthAmount = this.plantConfig.growthSpeed * deltaTime;
    this.state.currentLength += growthAmount;

    const randomDirection = this.config.direction.clone();
    randomDirection.x += (Math.random() - 0.5) * this.plantConfig.randomness;
    randomDirection.y += (Math.random() - 0.5) * this.plantConfig.randomness;
    randomDirection.z += (Math.random() - 0.5) * this.plantConfig.randomness;
    randomDirection.normalize();
    const lastPosition = this.state.segments[this.state.segments.length - 1];
    const lightDirection = new THREE.Vector3().subVectors(lightPosition, lastPosition).normalize();
    const finalDirection = randomDirection.lerp(lightDirection, this.plantConfig.lightInfluence);
    this.config.direction = finalDirection.normalize();
    const newPosition = lastPosition.clone().add(this.config.direction.clone().multiplyScalar(growthAmount));
    this.state.segments.push(newPosition);
    this.updateMesh();

    // --- CORRECTED End-of-Life Logic ---
    if (this.state.currentLength >= this.config.maxLength) {
      this.state.isGrowing = false;
      this.state.isComplete = true;

      const canBranch = this.config.depth < this.plantConfig.maxRecursionDepth;
      
      // First, decide if we will branch
      if (canBranch && Math.random() < this.plantConfig.branchingChance) {
        result.newBranches = this.createSplitBranches();
      } else {
        // If we did NOT branch, then try to sprout a leaf
        if (Math.random() < this.plantConfig.leafChance) {
          result.newLeaves.push({
            position: newPosition,
            direction: this.config.direction,
          });
        }
      }
    }
    
    return result;
  }

  private createSplitBranches(): BranchConfig[] {
    const parentDirection = this.config.direction;
    const splitAngleRad = THREE.MathUtils.degToRad(this.plantConfig.branchAngle);
    const randomVec = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    const axis = new THREE.Vector3().crossVectors(parentDirection, randomVec).normalize();
    const q1 = new THREE.Quaternion().setFromAxisAngle(axis, splitAngleRad);
    const q2 = new THREE.Quaternion().setFromAxisAngle(axis, -splitAngleRad);
    const dir1 = parentDirection.clone().applyQuaternion(q1);
    const dir2 = parentDirection.clone().applyQuaternion(q2);

    const newMaxLength = this.config.maxLength * this.plantConfig.branchLengthDecay;
    const newRadius = this.config.radius * this.plantConfig.branchRadiusDecay;
    const lastPosition = this.state.segments[this.state.segments.length - 1];
    // --- NEW GRADIENT COLOR LOGIC ---
    const startColor = new THREE.Color(this.plantConfig.startColor);
    const endColor = new THREE.Color(this.plantConfig.endColor);
    const newDepth = this.config.depth + 1;
    const normalizedDepth = Math.min(newDepth / this.plantConfig.maxRecursionDepth, 1.0);
    const newColor = new THREE.Color().lerpColors(startColor, endColor, normalizedDepth);

    if (newMaxLength < 0.1) return [];

    return [
        {
            position: lastPosition.clone(), direction: dir1, maxLength: newMaxLength, radius: newRadius,
            length: 0, growthRate: this.plantConfig.growthSpeed, depth: newDepth, color: newColor
          },
          {
            position: lastPosition.clone(), direction: dir2, maxLength: newMaxLength, radius: newRadius,
            length: 0, growthRate: this.plantConfig.growthSpeed, depth: newDepth, color: newColor
          }
    ];
}
  
  private updateMesh(): void {
    while (this.mesh.children.length > 0) {
      const child = this.mesh.children[0];
      this.mesh.remove(child);
      if (child instanceof THREE.Group) {
        child.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
                obj.geometry.dispose();
                if(Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                else obj.material.dispose();
            }
        });
      }
    }
    if (this.state.segments.length >= 2) {
      const branchMesh = GeometryUtils.createCurvedBranch(
        this.state.segments, this.config.radius, this.config.color
      );
      branchMesh.children.forEach(child => {
        child.castShadow = true;
        child.receiveShadow = true;
      });
      this.mesh.add(branchMesh);
    }
  }

  dispose(): void {
    this.scene.remove(this.mesh);
    this.updateMesh();
  }
}
