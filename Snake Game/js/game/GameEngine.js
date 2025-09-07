class GameEngine {
    constructor(canvas, scoreManager, statusUIManager, achievementManager, audioManager, storageManager, settings, onGameOver) {
        this.grid = new Grid(GameConfig.GRID_SIZE, GameConfig.CELL_SIZE);
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.scoreManager = scoreManager;
        this.statusUIManager = statusUIManager;
        this.achievementManager = achievementManager;
        this.audioManager = audioManager;
        this.storageManager = storageManager;
        this.settings = settings;
        this.onGameOver = onGameOver;
        // FIX: set the canvas internal pixel size so drawings are visible
        this.canvas.width = this.grid.width;    // width = GRID_SIZE * CELL_SIZE
        this.canvas.height = this.grid.height;  // height = GRID_SIZE * CELL_SIZE


        this.snake = new Snake(this.grid);
        this.food = new Food(this.grid);
        this.powerUp = new PowerUp(this.grid);
        this.inputHandler = new InputHandler();

        this.gameMode = null;
        this.isRunning = false;
        this.isPaused = false;
        this.stats = {};
        this.timeAttackTimer = 0;
        this.activePowerUp = null;
        this.powerUpTimer = 0;
        this.scoreMultiplier = 1;
        this.naturalGameSpeed = 0;
        this.gameSpeed = 0;
        this.highScore = 0;
        this.lastUpdateTime = 0;
        this.gameLoopId = null;
        this.gameSpeedTimer = 0;

        this.setupControls();
    }

    async start(mode) {
        if (this.isRunning) return;
        this.gameMode = mode;
        await this.init();

        this.isRunning = true;
        this.isPaused = false;
        this.lastUpdateTime = performance.now();
        this.audioManager.playMusic('background');
        this.gameLoop();
    }

    async init() {
        this.highScore = await this.loadHighScore() || 0;
        this.resetState();
    }

    resetState() {
        this.stats = {
            mode: this.gameMode, score: 0, foodEaten: 0, snakeLength: 3, timePlayed: 0
        };
        this.score = 0;
        document.getElementById('timerDisplay').classList.toggle('hidden', this.gameMode !== 'timeAttack');
        if (this.gameMode === 'timeAttack') {
            this.timeAttackTimer = GameConfig.TIME_ATTACK.duration;
            this.naturalGameSpeed = GameConfig.TIME_ATTACK.startSpeed;
        } else {
            const difficulty = this.settings.getDifficulty();
            this.naturalGameSpeed = GameConfig.DIFFICULTY_LEVELS[difficulty];
        }
        this.gameSpeed = this.naturalGameSpeed;
        this.clearActivePowerUp();
        this.powerUp.deactivate();
        this.statusUIManager.clearStatus();
        this.snake.reset();
        this.spawnFoodOrPowerUp();
        this.scoreManager.reset();
        this.scoreManager.updateHighScore(this.highScore, this.gameMode);
    }

    returnToMenu() {
        this.isRunning = false;
        this.gameMode = null;
        if (this.gameLoopId) {
            cancelAnimationFrame(this.gameLoopId);
            this.gameLoopId = null;
        }
        this.snake.reset();
        this.food.deactivate();
        this.powerUp.deactivate();
        this.render();
    }

    async restart() {
        if (!this.gameMode) {
            console.error("Cannot restart without a game mode selected.");
            this.returnToMenu();
            if (window.screenManager) window.screenManager.showScreen('mainMenu');
            return;
        }
        await this.start(this.gameMode);
    }

    setupControls() {
        this.inputHandler.on('ArrowUp', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.UP));
        this.inputHandler.on('ArrowDown', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.DOWN));
        this.inputHandler.on('ArrowLeft', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.LEFT));
        this.inputHandler.on('ArrowRight', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.RIGHT));
        this.inputHandler.on(' ', () => { if (this.isRunning) this.togglePause(); });
        this.inputHandler.on('w', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.UP));
        this.inputHandler.on('s', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.DOWN));
        this.inputHandler.on('a', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.LEFT));
        this.inputHandler.on('d', () => this.isRunning && !this.isPaused && this.snake.setDirection(GameConfig.DIRECTIONS.RIGHT));
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        if (!this.isPaused) {
            this.lastUpdateTime = performance.now(); // avoid big movement jump
            this.gameLoop();
        }
    }

    gameLoop(currentTime = performance.now()) {
        if (!this.isRunning || this.isPaused) {
            if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId);
            return;
        }
        const deltaTime = currentTime - this.lastUpdateTime;
        this.lastUpdateTime = currentTime;
        this.update(deltaTime);
        this.render();
        this.gameLoopId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
        // ... (rest of the update method is correct)
        this.stats.timePlayed += deltaTime;
        if (this.gameMode === 'timeAttack') {
            this.timeAttackTimer -= deltaTime;
            document.getElementById('timer').textContent = (this.timeAttackTimer / 1000).toFixed(1);
            if (this.timeAttackTimer <= 0) {
                document.getElementById('timer').textContent = "0.0";
                this.gameOver("TIME'S UP!");
                return;
            }
        }
        this.food.update(deltaTime);
        if (this.food.isAnimationFinished()) this.spawnFoodOrPowerUp();
        if (this.activePowerUp) {
            this.powerUpTimer -= deltaTime;
            this.statusUIManager.showStatus(this.activePowerUp, this.powerUpTimer);
            if (this.powerUpTimer <= 0) this.clearActivePowerUp();
        }
        this.gameSpeedTimer = (this.gameSpeedTimer || 0) + deltaTime;
        if (this.gameSpeedTimer < this.gameSpeed) return;
        this.gameSpeedTimer = 0;
        const newHead = this.snake.update();
        if (this.snake.hasHitWall() || this.snake.hasHitSelf()) this.gameOver();
        else if (this.food.isAtPosition(newHead.x, newHead.y)) this.eatFood();
        else if (this.powerUp.isAtPosition(newHead.x, newHead.y)) this.collectPowerUp();
    }

    eatFood() {
        // ... (this method is correct)
        this.audioManager.playSfx('eat');
        this.snake.grow();
        this.score += GameConfig.POINTS_PER_FOOD * this.scoreMultiplier;
        this.stats.foodEaten++;
        this.stats.score = this.score;
        this.stats.snakeLength = this.snake.body.length;
        this.scoreManager.updateScore(this.score);
        this.food.startEatenAnimation();
        if (this.naturalGameSpeed > GameConfig.MIN_SPEED) this.naturalGameSpeed -= GameConfig.SPEED_INCREMENT;
        if (this.activePowerUp !== 'SPEED_TRAP') this.gameSpeed = this.naturalGameSpeed;
    }

    render() {
        // ADD THIS DIAGNOSTIC LINE
        // console.log("Rendering frame. Snake length:", this.snake.body.length);

        const theme = this.settings.getTheme();
        const skin = this.settings.getSkin();
        this.ctx.fillStyle = theme.grid;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.grid.draw(this.ctx, theme);
        this.food.draw(this.ctx, theme);
        this.powerUp.draw(this.ctx);
        this.snake.draw(this.ctx, skin);
        if (this.isPaused) this.drawPauseOverlay(theme);
    }
    

    // ... (All other methods like spawn, collectPowerUp, gameOver, etc. are correct)
    spawnFoodOrPowerUp() { this.food.deactivate?.(); this.powerUp.deactivate(); const occupied = this.snake.getOccupiedPositions(); if (Math.random() < GameConfig.POWER_UPS.spawnChance) { this.powerUp.spawn(occupied); } else { this.food.spawn(occupied); } }
    collectPowerUp() { const type = this.powerUp.type; this.audioManager.playSfx('eat'); this.powerUp.deactivate(); this.activatePowerUp(type); this.spawnFoodOrPowerUp(); }
    activatePowerUp(type) { this.clearActivePowerUp(); this.activePowerUp = type; this.powerUpTimer = GameConfig.POWER_UPS.duration; const config = GameConfig.POWER_UPS.types[type]; switch (type) { case 'SCORE_BOOST': this.scoreMultiplier = config.multiplier; break; case 'SPEED_TRAP': this.gameSpeed = config.speed; break; } }
    clearActivePowerUp() { if (!this.activePowerUp) return; const type = this.activePowerUp; switch (type) { case 'SCORE_BOOST': this.scoreMultiplier = 1; break; case 'SPEED_TRAP': this.gameSpeed = this.naturalGameSpeed; break; } this.activePowerUp = null; this.powerUpTimer = 0; this.statusUIManager.clearStatus(); }
    async gameOver(reason = "GAME OVER") { if (!this.isRunning) return; this.isRunning = false; this.audioManager.stopAllMusic(); this.audioManager.playSfx('gameOver'); if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId); document.getElementById('gameOverTitle').textContent = reason; if (this.score > this.highScore) { this.highScore = this.score; await this.saveHighScore(); } this.scoreManager.displayFinalScores(this.score, this.highScore); this.achievementManager.checkAndNotify(this.stats); if (this.onGameOver) this.onGameOver(); }
    async loadHighScore() { if (!this.gameMode) return 0; const key = `${GameConfig.STORAGE_KEYS.HIGH_SCORE}_${this.gameMode}`; const score = await this.storageManager.getItem(key); return parseInt(score || '0'); }
    async saveHighScore() { if (!this.gameMode) return; const key = `${GameConfig.STORAGE_KEYS.HIGH_SCORE}_${this.gameMode}`; await this.storageManager.setItem(key, this.highScore); }
    drawPauseOverlay(theme) { this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'; this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); this.ctx.fillStyle = theme.text; this.ctx.font = '20px "Press Start 2P"'; this.ctx.textAlign = 'center'; this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2); }
}

Food.prototype.deactivate = function () { this.isEaten = false; this.animationProgress = 0; this.position = null; };
