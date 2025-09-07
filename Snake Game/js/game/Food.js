// js/game/Food.js

class Food {
    constructor(grid) {
        this.grid = grid;
        this.position = null;
        this.isEaten = false;
        this.animationProgress = 0;
        this.animationDuration = 200;
    }
    
    spawn(occupiedPositions) {
        this.isEaten = false;
        this.animationProgress = 0;
        this.position = this.grid.getRandomPosition(occupiedPositions);
        return this.position;
    }

    startEatenAnimation() {
        if (!this.isEaten) {
            this.isEaten = true;
            this.animationProgress = 0;
        }
    }

    update(deltaTime) {
        if (this.isEaten && this.animationProgress < 1) {
            this.animationProgress += deltaTime / this.animationDuration;
            if (this.animationProgress > 1) this.animationProgress = 1;
        }
    }
    
    isAnimationFinished() {
        return this.isEaten && this.animationProgress >= 1;
    }

    isAtPosition(x, y) {
        return !this.isEaten && this.position && 
               this.position.x === x && 
               this.position.y === y;
    }
    
draw(ctx, themeColors) {
    if (!this.position) return; // no-op if not spawned
  
    const cellSize = this.grid.cellSize;
    const centerX = this.position.x * cellSize + cellSize / 2;
    const centerY = this.position.y * cellSize + cellSize / 2;
  
    ctx.fillStyle = themeColors.food;
  
    if (this.isEaten) {
      const scale = 1 + this.animationProgress * 1.5;
      const alpha = 1 - this.animationProgress;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(centerX, centerY, (cellSize / 3) * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.beginPath();
      ctx.arc(centerX, centerY, cellSize / 3, 0, Math.PI * 2);
      ctx.fill();
  
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.arc(centerX - 2, centerY - 2, cellSize / 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
}
