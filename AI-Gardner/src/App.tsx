import { Scene } from './components/Scene';
import { Controls } from './components/Controls';
import type { PlantConfig } from './types';
import { useCallback, useState } from 'react';

const presets: { [key: string]: PlantConfig } = {
  "Enchanted Willow": {
    growthSpeed: 2.0, branchRadius: 0.03, maxBranchLength: 2.8,
    segmentLength: 0.1, randomness: 0.15, lightInfluence: 0.05,
    branchingChance: 0.85, branchAngle: 65, branchLengthDecay: 0.82,
    branchRadiusDecay: 0.9, maxRecursionDepth: 6, leafChance: 0.9, leafSize: 0.35,
    startColor: '#4a2e1d', endColor: '#6a822a', leafColor: '#b0f554',
  },
  // --- ADD COLORS TO ALL OTHER PRESETS ---
  "Weeping Willow": {
    growthSpeed: 1.8, branchRadius: 0.04, maxBranchLength: 3.0,
    segmentLength: 0.1, randomness: 0.2, lightInfluence: 0.05,
    branchingChance: 0.8, branchAngle: 60, branchLengthDecay: 0.85,
    branchRadiusDecay: 0.95, maxRecursionDepth: 5, leafChance: 0.7, leafSize: 0.2,
    startColor: '#5C4033', endColor: '#8B4513', leafColor: '#556B2F', // Added
  },
  "Tall Pine": {
    growthSpeed: 2.5, branchRadius: 0.06, maxBranchLength: 4.0,
    segmentLength: 0.1, randomness: 0.05, lightInfluence: 0.5,
    branchingChance: 0.7, branchAngle: 25, branchLengthDecay: 0.7,
    branchRadiusDecay: 0.7, maxRecursionDepth: 7, leafChance: 0.6, leafSize: 0.4,
    startColor: '#3d2b1f', endColor: '#228B22', leafColor: '#006400', // Added
  },
  "Gnarled Bush": {
    growthSpeed: 1.5, branchRadius: 0.08, maxBranchLength: 1.5,
    segmentLength: 0.1, randomness: 0.4, lightInfluence: 0.1,
    branchingChance: 0.95, branchAngle: 55, branchLengthDecay: 0.7,
    branchRadiusDecay: 0.9, maxRecursionDepth: 4, leafChance: 0.9, leafSize: 0.5,
    startColor: '#654321', endColor: '#808000', leafColor: '#ADFF2F', // Added
  }
};

function App() {
  const [plantConfig, setPlantConfig] = useState<PlantConfig>(presets["Enchanted Willow"]);
  const [isGrowing, setIsGrowing] = useState(false);
  const [shouldReset, setShouldReset] = useState(false);
  const [showLight, setShowLight] = useState(true);
  const [stats, setStats] = useState({ branches: 0, leaves: 0 });

  // --- STABILIZE ALL HANDLER FUNCTIONS ---

  const handleStartGrowth = useCallback(() => {
    if (shouldReset) setShouldReset(false);
    setIsGrowing(true);
  }, [shouldReset]); // Dependency: shouldReset

  const handleStopGrowth = useCallback(() => setIsGrowing(false), []);
  
  const handleReset = useCallback(() => {
    setIsGrowing(false);
    setShouldReset(true);
  }, []);

  const handleResetComplete = useCallback(() => setShouldReset(false), []);
  
  const handleGrowthComplete = useCallback(() => setIsGrowing(false), []);
  
  const handleConfigChange = useCallback((newConfig: PlantConfig) => setPlantConfig(newConfig), []);

  const handlePresetChange = useCallback((presetName: string) => {
    setPlantConfig(presets[presetName]);
    // Since handleReset is now stable, we can safely call it here
    handleReset();
  }, [handleReset]); // Dependency: handleReset

  const handleShowLightChange = useCallback((show: boolean) => setShowLight(show), []);

  const handleStatsUpdate = useCallback((newStats: { branches: number; leaves: number }) => {
    // Only update state if the values have actually changed to prevent unnecessary renders
    setStats(currentStats => {
        if(currentStats.branches !== newStats.branches || currentStats.leaves !== newStats.leaves) {
            return newStats;
        }
        return currentStats;
    });
  }, []);


  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Scene 
        plantConfig={plantConfig} isGrowing={isGrowing}
        onGrowthComplete={handleGrowthComplete} shouldReset={shouldReset}
        onResetComplete={handleResetComplete} showLight={showLight}
        onStatsUpdate={handleStatsUpdate}
      />
      <Controls 
        plantConfig={plantConfig} onConfigChange={handleConfigChange}
        isGrowing={isGrowing} onStartGrowth={handleStartGrowth}
        onStopGrowth={handleStopGrowth} onReset={handleReset}
        presets={Object.keys(presets)} onPresetChange={handlePresetChange}
        showLight={showLight} onShowLightChange={handleShowLightChange}
        stats={stats}
      />
    </div>
  );
}
export default App;
