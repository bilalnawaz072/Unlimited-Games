class ScreenManager {
    constructor() {
        this.screens = {
            mainMenu: document.getElementById('mainMenuScreen'),
            gameplay: document.getElementById('gameplayScreen'),
            gameOver: document.getElementById('gameOverScreen'),
            // THE FIX IS HERE: Add the settings screen to the list
            settingsScreen: document.getElementById('settingsScreen') 
        };

        // This check helps prevent future errors.
        for (const key in this.screens) {
            if (!this.screens[key]) {
                console.error(`Initialization failed: Screen element with ID "${key}Screen" not found in index.html.`);
            }
        }

        this.currentScreen = null;
    }

    // Hide all screens and show the one with the specified ID
    showScreen(screenId) {
        if (!this.screens[screenId]) {
            // The original error came from this line.
            console.error(`Screen with ID "${screenId}" not found.`);
            return;
        }

        // Hide the current screen if one is active
        if (this.currentScreen) {
            this.currentScreen.classList.add('hidden');
        }

        // Show the new screen
        this.currentScreen = this.screens[screenId];
        this.currentScreen.classList.remove('hidden');
    }
}
