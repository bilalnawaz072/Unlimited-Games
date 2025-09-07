// js/ui/StatusUIManager.js

class StatusUIManager {
    constructor() {
        this.statusEl = document.getElementById('powerUpStatus');
    }

    // Display the active power-up message with a timer
    showStatus(powerUpType, duration) {
        const readableName = powerUpType.replace('_', ' ');
        const secondsLeft = (duration / 1000).toFixed(1);
        this.statusEl.textContent = `${readableName} ACTIVE: ${secondsLeft}s`;
        
        // Match text color to power-up color for better feedback
        const color = GameConfig.POWER_UPS.types[powerUpType]?.color || '#facc15';
        this.statusEl.style.color = color;
    }

    // Clear the status message when the power-up expires
    clearStatus() {
        this.statusEl.textContent = '';
    }
}
