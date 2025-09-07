class AchievementManager {
    constructor(storageManager, toastUIManager) {
        this.storage = storageManager;
        this.toastUI = toastUIManager;
        this.unlockedAchievements = new Set();
    }

    async loadUnlockedAchievements() {
        const unlocked = await this.storage.getItem(GameConfig.STORAGE_KEYS.UNLOCKED_ACHIEVEMENTS);
        if (unlocked && Array.isArray(unlocked)) {
            this.unlockedAchievements = new Set(unlocked);
        }
    }

    checkAndNotify(gameStats) {
        let newAchievementsUnlocked = false;
        GameConfig.ACHIEVEMENTS.forEach(achievement => {
            if (!this.unlockedAchievements.has(achievement.id)) {
                if (achievement.condition(gameStats)) {
                    this.unlockedAchievements.add(achievement.id);
                    this.toastUI.showToast(`🏆 ${achievement.name}`, achievement.description);
                    newAchievementsUnlocked = true;
                }
            }
        });

        if (newAchievementsUnlocked) {
            this.saveUnlockedAchievements();
        }
    }

    async saveUnlockedAchievements() {
        await this.storage.setItem(GameConfig.STORAGE_KEYS.UNLOCKED_ACHIEVEMENTS, [...this.unlockedAchievements]);
    }
}
