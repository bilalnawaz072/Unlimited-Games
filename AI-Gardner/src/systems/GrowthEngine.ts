import * as THREE from 'three';
import { Branch } from './Branch';
import { Leaf } from './Leaf';
import { LightSystem } from './LightSystem';
import type { BranchConfig, LeafConfig, PlantConfig } from '../types';

export class GrowthEngine {
  private scene: THREE.Scene;
  private config: PlantConfig;
  private lightSystem: LightSystem;
  private branches: Branch[] = [];
  private leaves: Leaf[] = []; // New list to manage leaves
  private isActive: boolean = false;
  private lastUpdateTime: number = 0;

  constructor(scene: THREE.Scene, config: PlantConfig, lightSystem: LightSystem) {
    this.scene = scene;
    this.config = config;
    this.lightSystem = lightSystem;
  }
  
  public setConfig(newConfig: PlantConfig): void {
    this.config = newConfig;
  }

  public getStats(): { branches: number; leaves: number } {
    return {
        branches: this.branches.length,
        leaves: this.leaves.length,
    };
}

public getMeshes(): THREE.Object3D[] {
    const meshes: THREE.Object3D[] = [];
    this.branches.forEach(b => meshes.push(b.mesh));
    this.leaves.forEach(l => meshes.push(l.mesh));
    return meshes;
}

  start(): void {
    if (this.branches.length === 0) {
      this.createInitialBranch();
    }
    this.isActive = true;
    this.lastUpdateTime = Date.now();
  }

  stop(): void {
    this.isActive = false;
  }

  reset(): void {
    this.isActive = false;
    this.branches.forEach(branch => branch.dispose());
    this.branches = [];
    this.leaves.forEach(leaf => leaf.dispose()); // Dispose leaves
    this.leaves = [];
  }

  update(): void {
    if (!this.isActive) return;

    const currentTime = Date.now();
    const deltaTime = (currentTime - this.lastUpdateTime) / 1000;
    this.lastUpdateTime = currentTime;

    const lightPosition = this.lightSystem.getPosition();
    
    const newBranchConfigs: BranchConfig[] = [];
    const newLeafConfigs: LeafConfig[] = [];

    // Update branches and collect results
    for (const branch of this.branches) {
        const result = branch.update(deltaTime, lightPosition);
        if (result.newBranches.length > 0) newBranchConfigs.push(...result.newBranches);
        if (result.newLeaves.length > 0) newLeafConfigs.push(...result.newLeaves);
    }

    // Create new branches
    for (const config of newBranchConfigs) {
        this.branches.push(new Branch(this.scene, config, this.config));
    }
    // Create new leaves
    for (const config of newLeafConfigs) {
        this.leaves.push(new Leaf(this.scene, config.position, config.direction, this.config));
    }

    const hasActiveBranches = this.branches.some(b => b.state.isGrowing);
    if (!hasActiveBranches && this.branches.length > 0) {
      this.isActive = false;
      console.log('Plant growth complete!');
    }
  }

  private createInitialBranch(): void {
    const initialBranch = new Branch(
      this.scene,
      {
        length: 0,
        radius: this.config.branchRadius,
        growthRate: this.config.growthSpeed,
        maxLength: this.config.maxBranchLength,
        direction: new THREE.Vector3(0, 1, 0),
        position: new THREE.Vector3(0, 0.1, 0),
        depth: 0, // Initial depth
        color: new THREE.Color(this.config.startColor) // Use startColor
      },
      this.config
    );
    this.branches.push(initialBranch);
  }

  getBranchCount(): number {
    return this.branches.length;
  }

  isGrowing(): boolean {
    return this.isActive;
  }
}
