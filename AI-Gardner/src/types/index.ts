import * as THREE from 'three';

export interface BranchConfig {
  length: number;
  radius: number;
  growthRate: number;
  maxLength: number;
  direction: THREE.Vector3;
  position: THREE.Vector3;
  depth: number; // How many splits from the main trunk
  color: THREE.Color;
}

export interface LeafConfig {
  position: THREE.Vector3;
  direction: THREE.Vector3;
}

export interface PlantConfig {
  growthSpeed: number;
  branchRadius: number;
  maxBranchLength: number;
  segmentLength: number;
  randomness: number;
  lightInfluence: number;
  branchingChance: number;
  branchAngle: number;
  branchLengthDecay: number;
  branchRadiusDecay: number;
  maxRecursionDepth: number; // Hard limit on branching
  leafChance: number;       // Chance to sprout a leaf at the end
  leafSize: number;
  // --- NEW COLOR PROPERTIES ---
  startColor: string; // Hex string for the trunk
  endColor: string;   // Hex string for the branch tips
  leafColor: string;  // Hex string for the leaves
}

export interface GrowthState {
  isGrowing: boolean;
  currentLength: number;
  segments: THREE.Vector3[];
  isComplete: boolean;
}

// New type for what the Branch.update method returns
export interface BranchUpdateResult {
  newBranches: BranchConfig[];
  newLeaves: LeafConfig[];
}
