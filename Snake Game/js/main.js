// js/main.js

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const canvas = document.getElementById('gameCanvas');

        // Initialize ALL managers
        const storageManager = new StorageManager();
        const audioManager = new AudioManager(GameConfig.AUDIO);
        const toastUIManager = new ToastUIManager();
        const achievementManager = new AchievementManager(storageManager, toastUIManager);
        const settingsManager = new SettingsManager(storageManager, audioManager);
        const screenManager = new ScreenManager();
        const scoreManager = new ScoreManager();
        const statusUIManager = new StatusUIManager();

        // Load persistent data first
        await achievementManager.loadUnlockedAchievements();
        await settingsManager.loadSettings();
        settingsManager.initListeners();

        const handleGameOver = () => screenManager.showScreen('gameOver');

        const gameEngine = new GameEngine(
            canvas, scoreManager, statusUIManager, achievementManager,
            audioManager, storageManager, settingsManager, handleGameOver
        );
        // Note: gameEngine.init() is now called inside gameEngine.start()
        
        new MenuManager(gameEngine, screenManager, audioManager);

        // Show main menu and do not render the game until a mode is selected.
        screenManager.showScreen('mainMenu');
        
        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });
    } catch (error) {
        console.error("A critical error occurred during initialization:", error);
    }
});
