import React, { useState } from 'react';
import './Controls.css'; // Import our new stylesheet
import type { PlantConfig } from '../types';

interface ControlsProps {
    plantConfig: PlantConfig;
    onConfigChange: (config: PlantConfig) => void;
    isGrowing: boolean;
    onStartGrowth: () => void;
    onStopGrowth: () => void;
    onReset: () => void;
    presets: string[];
    onPresetChange: (presetName: string) => void;
    showLight: boolean;
    onShowLightChange: (show: boolean) => void;
    stats: { branches: number; leaves: number };
}

// A small helper component for our accordions
const AccordionSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <>
            <div className={`accordion-header ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(!isOpen)}>
                <h4>{title}</h4>
                <span className="accordion-toggle">▼</span>
            </div>
            <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
                {children}
            </div>
        </>
    );
};

export const Controls: React.FC<ControlsProps> = ({
    plantConfig, onConfigChange, isGrowing, onStartGrowth, onStopGrowth, onReset,
    presets, onPresetChange, showLight, onShowLightChange, stats
}) => {
    const handleConfigChange = (key: keyof PlantConfig, value: number) => {
        onConfigChange({ ...plantConfig, [key]: value });
    };

    return (
        <div className="controls-panel">
            <h3>AI Gardener</h3>

            <div className="stats-display">
                Status: <strong>{isGrowing ? 'Growing...' : 'Stopped'}</strong><br />
                Branches: {stats.branches} | Leaves: {stats.leaves}
            </div>

            <div className="action-buttons">
                <button className="btn btn-primary" onClick={onStartGrowth} disabled={isGrowing}>Start</button>
                <button className="btn btn-secondary" onClick={onStopGrowth} disabled={!isGrowing}>Stop</button>
                <button className="btn btn-secondary" onClick={onReset}>Reset</button>
            </div>

            <div className="checkbox-container" onClick={() => onShowLightChange(!showLight)}>
                <input type="checkbox" checked={showLight} readOnly />
                <span>Show Light Source</span>
            </div>

            <hr className="separator" />

            <h4>Presets</h4>
            <div className="preset-buttons">
                {presets.map(name =>
                    <button key={name} className="btn btn-preset" onClick={() => onPresetChange(name)}>{name}</button>
                )}
            </div>

            <AccordionSection title="Color Palette">
                <div className="color-picker-container">
                    <span className="color-picker-label">Trunk Color</span>
                    <input type="color" value={plantConfig.startColor} onChange={(e) => onConfigChange({ ...plantConfig, startColor: e.target.value })} />
                </div>
                <div className="color-picker-container">
                    <span className="color-picker-label">Tip Color</span>
                    <input type="color" value={plantConfig.endColor} onChange={(e) => onConfigChange({ ...plantConfig, endColor: e.target.value })} />
                </div>
                <div className="color-picker-container">
                    <span className="color-picker-label">Leaf Color</span>
                    <input type="color" value={plantConfig.leafColor} onChange={(e) => onConfigChange({ ...plantConfig, leafColor: e.target.value })} />
                </div>
            </AccordionSection>

            <AccordionSection title="Leaf Parameters">
                <div className="slider-container">
                    <label className="slider-label"><span>Leaf Chance</span> <span>{Math.round(plantConfig.leafChance * 100)}%</span></label>
                    <input type="range" min="0" max="1" step="0.05" value={plantConfig.leafChance} onChange={(e) => handleConfigChange('leafChance', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Leaf Size</span> <span>{plantConfig.leafSize.toFixed(2)}</span></label>
                    <input type="range" min="0.1" max="1.0" step="0.05" value={plantConfig.leafSize} onChange={(e) => handleConfigChange('leafSize', parseFloat(e.target.value))} />
                </div>
            </AccordionSection>

            <AccordionSection title="Branching Parameters">
                <div className="slider-container">
                    <label className="slider-label"><span>Max Depth</span> <span>{plantConfig.maxRecursionDepth}</span></label>
                    <input type="range" min="2" max="10" step="1" value={plantConfig.maxRecursionDepth} onChange={(e) => handleConfigChange('maxRecursionDepth', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Branch Chance</span> <span>{Math.round(plantConfig.branchingChance * 100)}%</span></label>
                    <input type="range" min="0" max="1" step="0.05" value={plantConfig.branchingChance} onChange={(e) => handleConfigChange('branchingChance', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Branch Angle</span> <span>{plantConfig.branchAngle.toFixed(0)}°</span></label>
                    <input type="range" min="10" max="90" step="1" value={plantConfig.branchAngle} onChange={(e) => handleConfigChange('branchAngle', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Length Decay</span> <span>{plantConfig.branchLengthDecay.toFixed(2)}</span></label>
                    <input type="range" min="0.5" max="0.95" step="0.01" value={plantConfig.branchLengthDecay} onChange={(e) => handleConfigChange('branchLengthDecay', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Radius Decay</span> <span>{plantConfig.branchRadiusDecay.toFixed(2)}</span></label>
                    <input type="range" min="0.6" max="0.98" step="0.01" value={plantConfig.branchRadiusDecay} onChange={(e) => handleConfigChange('branchRadiusDecay', parseFloat(e.target.value))} />
                </div>
            </AccordionSection>

            <AccordionSection title="Growth Parameters">
                <div className="slider-container">
                    <label className="slider-label"><span>Randomness</span> <span>{plantConfig.randomness.toFixed(2)}</span></label>
                    <input type="range" min="0" max="1" step="0.05" value={plantConfig.randomness} onChange={(e) => handleConfigChange('randomness', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Light Influence</span> <span>{plantConfig.lightInfluence.toFixed(2)}</span></label>
                    <input type="range" min="0" max="1" step="0.05" value={plantConfig.lightInfluence} onChange={(e) => handleConfigChange('lightInfluence', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Growth Speed</span> <span>{plantConfig.growthSpeed.toFixed(2)}</span></label>
                    <input type="range" min="0.5" max="5" step="0.1" value={plantConfig.growthSpeed} onChange={(e) => handleConfigChange('growthSpeed', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Initial Length</span> <span>{plantConfig.maxBranchLength.toFixed(1)}</span></label>
                    <input type="range" min="1" max="5" step="0.1" value={plantConfig.maxBranchLength} onChange={(e) => handleConfigChange('maxBranchLength', parseFloat(e.target.value))} />
                </div>
                <div className="slider-container">
                    <label className="slider-label"><span>Initial Radius</span> <span>{plantConfig.branchRadius.toFixed(3)}</span></label>
                    <input type="range" min="0.01" max="0.1" step="0.005" value={plantConfig.branchRadius} onChange={(e) => handleConfigChange('branchRadius', parseFloat(e.target.value))} />
                </div>
            </AccordionSection>
        </div>
    );
};
