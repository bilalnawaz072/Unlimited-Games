class Grid {
    constructor(size, cellSize) {
        this.size = size;
        this.cellSize = cellSize;
        this.width = size * cellSize;
        this.height = size * cellSize;
    }
    
    // Check if position is within grid boundaries
    isValidPosition(x, y) {
        return x >= 0 && x < this.size && y >= 0 && y < this.size;
    }
    
    // Get random empty position (used for food spawning)
    getRandomPosition(occupiedPositions = []) {
        let position;
        let attempts = 0;
        const maxAttempts = this.size * this.size;
        
        do {
            position = {
                x: Math.floor(Math.random() * this.size),
                y: Math.floor(Math.random() * this.size)
            };
            attempts++;
            
            // Prevent infinite loop
            if (attempts > maxAttempts) {
                return null;
            }
        } while (this.isPositionOccupied(position, occupiedPositions));
        
        return position;
    }
    
    // Check if position is occupied
    isPositionOccupied(position, occupiedPositions) {
        return occupiedPositions.some(pos => 
            pos.x === position.x && pos.y === position.y
        );
    }
    
    // Draw grid lines (optional visual helper)
    draw(ctx, themeColors) { // <-- Accepts themeColors
        ctx.strokeStyle = themeColors.gridLines; // <-- Use theme color
        ctx.lineWidth = 0.5;
        
        // Draw vertical lines
        for (let i = 0; i <= this.size; i++) {
            ctx.beginPath();
            ctx.moveTo(i * this.cellSize, 0);
            ctx.lineTo(i * this.cellSize, this.height);
            ctx.stroke();
        }
        
        // Draw horizontal lines
        for (let i = 0; i <= this.size; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * this.cellSize);
            ctx.lineTo(this.width, i * this.cellSize);
            ctx.stroke();
        }
    }
}
