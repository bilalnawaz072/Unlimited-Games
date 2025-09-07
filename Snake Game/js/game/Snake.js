class Snake {
    constructor(grid) {
        this.grid = grid;
        this.reset();
    }
    
    reset() {
        const centerX = Math.floor(this.grid.size / 2);
        const centerY = Math.floor(this.grid.size / 2);
        
        this.body = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        
        this.direction = GameConfig.DIRECTIONS.RIGHT;
        this.nextDirection = GameConfig.DIRECTIONS.RIGHT;
        this.growing = false;
    }
    
    update() {
        this.direction = this.nextDirection;
        
        const head = this.getHead();
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
        
        this.body.unshift(newHead);
        
        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }
        
        return newHead;
    }
    
    setDirection(newDirection) {
        const isOpposite = (
            (this.direction.x === -newDirection.x && this.direction.x !== 0) ||
            (this.direction.y === -newDirection.y && this.direction.y !== 0)
        );
        
        if (!isOpposite) {
            this.nextDirection = newDirection;
        }
    }

    grow() {
        this.growing = true;
    }
    
    getHead() {
        return this.body[0];
    }
    
    hasHitWall() {
        const head = this.getHead();
        return !this.grid.isValidPosition(head.x, head.y);
    }
    
    hasHitSelf() {
        const head = this.getHead();
        for (let i = 1; i < this.body.length; i++) {
            if (head.x === this.body[i].x && head.y === this.body[i].y) {
                return true;
            }
        }
        return false;
    }
    
    isAtPosition(x, y) {
        const head = this.getHead();
        return head.x === x && head.y === y;
    }
    
    getOccupiedPositions() {
        return [...this.body];
    }
    
draw(ctx, skinColors) {
    const cellSize = this.grid.cellSize;
    
    this.body.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? skinColors.head : skinColors.body;
  
      const padding = 2;
      ctx.fillRect(
        segment.x * cellSize + padding,
        segment.y * cellSize + padding,
        cellSize - padding * 2,
        cellSize - padding * 2
      );
  
      if (index === 0) {
        ctx.fillStyle = 'white';
        const eyeSize = 3;
        const eyeOffset = 5;
  
        if (this.direction.x === 1) { // Right
          ctx.fillRect(segment.x * cellSize + cellSize - eyeOffset - eyeSize, segment.y * cellSize + eyeOffset, eyeSize, eyeSize);
          ctx.fillRect(segment.x * cellSize + cellSize - eyeOffset - eyeSize, segment.y * cellSize + cellSize - eyeOffset - eyeSize, eyeSize, eyeSize);
        } else if (this.direction.x === -1) { // Left
          ctx.fillRect(segment.x * cellSize + eyeOffset, segment.y * cellSize + eyeOffset, eyeSize, eyeSize);
          ctx.fillRect(segment.x * cellSize + eyeOffset, segment.y * cellSize + cellSize - eyeOffset - eyeSize, eyeSize, eyeSize);
        } else if (this.direction.y === -1) { // Up
          ctx.fillRect(segment.x * cellSize + eyeOffset, segment.y * cellSize + eyeOffset, eyeSize, eyeSize);
          ctx.fillRect(segment.x * cellSize + cellSize - eyeOffset - eyeSize, segment.y * cellSize + eyeOffset, eyeSize, eyeSize);
        } else { // Down
          ctx.fillRect(segment.x * cellSize + eyeOffset, segment.y * cellSize + cellSize - eyeOffset - eyeSize, eyeSize, eyeSize);
          ctx.fillRect(segment.x * cellSize + cellSize - eyeOffset - eyeSize, segment.y * cellSize + cellSize - eyeOffset - eyeSize, eyeSize, eyeSize);
        }
      }
    });
  }
  
}
