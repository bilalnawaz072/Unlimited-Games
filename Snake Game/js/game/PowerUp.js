// js/game/PowerUp.js

class PowerUp {
    constructor(grid) {
        this.grid = grid;
        this.position = null;
        this.type = null;
        this.config = null;
        this.isActive = false;
    }

    // Spawn a power-up at a random empty position
    spawn(occupiedPositions) {
        // Randomly select a power-up type from the config
        const typeKeys = Object.keys(GameConfig.POWER_UPS.types);
        this.type = typeKeys[Math.floor(Math.random() * typeKeys.length)];
        this.config = GameConfig.POWER_UPS.types[this.type];

        this.position = this.grid.getRandomPosition(occupiedPositions);
        this.isActive = this.position !== null;
        return this.position;
    }
    
    // Deactivate the power-up (e.g., when it's collected)
    deactivate() {
        this.isActive = false;
        this.position = null;
    }

    isAtPosition(x, y) {
        return this.isActive && this.position && 
               this.position.x === x && 
               this.position.y === y;
    }

    // Draw the power-up on the canvas
    draw(ctx) {
        if (!this.isActive || !this.position) return;

        const cellSize = this.grid.cellSize;
        const centerX = this.position.x * cellSize + cellSize / 2;
        const centerY = this.position.y * cellSize + cellSize / 2;

        // Draw the power-up container (e.g., a square)
        ctx.fillStyle = this.config.color;
        ctx.fillRect(
            this.position.x * cellSize,
            this.position.y * cellSize,
            cellSize,
            cellSize
        );

        // Draw the symbol inside
        ctx.fillStyle = 'white';
        ctx.font = `bold ${cellSize * 0.7}px "Press Start 2P"`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.config.symbol, centerX, centerY + 2); // +2 for vertical alignment
    }
}
