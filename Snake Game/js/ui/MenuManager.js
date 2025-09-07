// js/ui/MenuManager.js

class MenuManager {
    constructor(gameEngine, screenManager, audioManager) {
        this.gameEngine = gameEngine;
        this.screenManager = screenManager;
        this.audioManager = audioManager;
        
        this.initListeners();
    }
    
    initListeners() {
        // Find elements within the listener to ensure they exist on the current screen
        
        // Main Menu Listeners
        document.querySelectorAll('.modeSelectBtn').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.mode;
                this.screenManager.showScreen('gameplay');
                this.gameEngine.start(mode);
            });
        });

        const optionsBtn = document.getElementById('optionsBtn');
        if (optionsBtn) {
            optionsBtn.addEventListener('click', () => {
                this.screenManager.showScreen('settingsScreen');
            });
        }
        
        // Game Over Listeners
        const restartBtn = document.getElementById('restartBtn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                // THE FIX: "Play Again" should use the restart logic
                this.screenManager.showScreen('gameplay');
                this.gameEngine.restart();
            });
        }

        const mainMenuBtn = document.getElementById('mainMenuBtn');
        if (mainMenuBtn) {
            mainMenuBtn.addEventListener('click', () => {
                // THE FIX: "Main Menu" should go back and clear the game state
                this.audioManager.stopAllMusic();
                this.gameEngine.returnToMenu(); // New dedicated function
                this.screenManager.showScreen('mainMenu');
            });
        }

        // Settings Listener
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.screenManager.showScreen('mainMenu');
            });
        }
    }
}
