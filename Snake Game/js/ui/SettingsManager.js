class SettingsManager {
    constructor(storageManager, audioManager) {
        this.storage = storageManager;
        this.audio = audioManager;
        this.settings = {
            music: true, sfx: true, difficulty: 'normal',
            skinIndex: 0, themeIndex: 0,
            displaySizeKey: 'medium'
        };
        this.gameContainer = document.getElementById('gameContainer');

        this.musicToggleBtn = document.getElementById('musicToggleBtn');
        this.sfxToggleBtn = document.getElementById('sfxToggleBtn');
        this.difficultyBtns = document.querySelectorAll('.difficultyBtn');
        this.prevSkinBtn = document.getElementById('prevSkinBtn');
        this.nextSkinBtn = document.getElementById('nextSkinBtn');
        this.skinName = document.getElementById('skinName');
        this.prevThemeBtn = document.getElementById('prevThemeBtn');
        this.nextThemeBtn = document.getElementById('nextThemeBtn');
        this.themeName = document.getElementById('themeName');
        this.prevSizeBtn = document.getElementById('prevSizeBtn');
        this.nextSizeBtn = document.getElementById('nextSizeBtn');
        this.sizeName = document.getElementById('sizeName');
    }

    async loadSettings() {
        const music = await this.storage.getItem(GameConfig.STORAGE_KEYS.SETTINGS_MUSIC);
        const sfx = await this.storage.getItem(GameConfig.STORAGE_KEYS.SETTINGS_SFX);
        const difficulty = await this.storage.getItem(GameConfig.STORAGE_KEYS.SETTINGS_DIFFICULTY);
        const skinIndex = await this.storage.getItem(GameConfig.STORAGE_KEYS.SETTINGS_SKIN);
        const themeIndex = await this.storage.getItem(GameConfig.STORAGE_KEYS.SETTINGS_THEME);
        const displaySizeKey = await this.storage.getItem(GameConfig.STORAGE_KEYS.SETTINGS_DISPLAY_SIZE);
        
        this.settings.music = music !== null ? music : true;
        this.settings.sfx = sfx !== null ? sfx : true;
        this.settings.difficulty = difficulty || 'normal';
        this.settings.skinIndex = skinIndex || 0;
        this.settings.themeIndex = themeIndex || 0;
        this.settings.displaySizeKey = displaySizeKey || 'medium';

        this.applyAllSettings();
        this.updateUI();
    }
    
    initListeners() {
        this.musicToggleBtn.addEventListener('click', () => { this.settings.music = !this.settings.music; this.storage.setItem(GameConfig.STORAGE_KEYS.SETTINGS_MUSIC, this.settings.music); this.applyAudioSettings(); this.updateUI(); });
        this.sfxToggleBtn.addEventListener('click', () => { this.settings.sfx = !this.settings.sfx; this.storage.setItem(GameConfig.STORAGE_KEYS.SETTINGS_SFX, this.settings.sfx); this.applyAudioSettings(); this.updateUI(); });
        this.difficultyBtns.forEach(btn => { btn.addEventListener('click', () => { this.settings.difficulty = btn.dataset.difficulty; this.storage.setItem(GameConfig.STORAGE_KEYS.SETTINGS_DIFFICULTY, this.settings.difficulty); this.updateUI(); }); });
        this.prevSkinBtn.addEventListener('click', () => this.cycleSkin(-1));
        this.nextSkinBtn.addEventListener('click', () => this.cycleSkin(1));
        this.prevThemeBtn.addEventListener('click', () => this.cycleTheme(-1));
        this.nextThemeBtn.addEventListener('click', () => this.cycleTheme(1));
        this.prevSizeBtn.addEventListener('click', () => this.cycleDisplaySize(-1));
        this.nextSizeBtn.addEventListener('click', () => this.cycleDisplaySize(1));
    }

    applyAllSettings() {
        this.applyAudioSettings();
        this.applyDisplaySize();
    }

    applyAudioSettings() {
        this.audio.setMusicMuted(!this.settings.music);
        this.audio.setSfxMuted(!this.settings.sfx);
    }
    
    applyDisplaySize() {
        if (!this.gameContainer) return;
        const sizeKeys = Object.keys(GameConfig.DISPLAY_SIZES);
        const sizeInfo = GameConfig.DISPLAY_SIZES[this.settings.displaySizeKey];
        sizeKeys.forEach(key => { this.gameContainer.classList.remove(GameConfig.DISPLAY_SIZES[key].class); });
        this.gameContainer.classList.add(sizeInfo.class);
    }
    
    cycleDisplaySize(direction) {
        const sizeKeys = Object.keys(GameConfig.DISPLAY_SIZES);
        const currentIndex = sizeKeys.indexOf(this.settings.displaySizeKey);
        const newIndex = (currentIndex + direction + sizeKeys.length) % sizeKeys.length;
        this.settings.displaySizeKey = sizeKeys[newIndex];
        this.storage.setItem(GameConfig.STORAGE_KEYS.SETTINGS_DISPLAY_SIZE, this.settings.displaySizeKey);
        this.applyDisplaySize();
        this.updateUI();
    }
    
    cycleSkin(direction) {
        const numSkins = GameConfig.SKINS.length;
        this.settings.skinIndex = (this.settings.skinIndex + direction + numSkins) % numSkins;
        this.storage.setItem(GameConfig.STORAGE_KEYS.SETTINGS_SKIN, this.settings.skinIndex);
        this.updateUI();
    }
    
    cycleTheme(direction) {
        const numThemes = GameConfig.THEMES.length;
        this.settings.themeIndex = (this.settings.themeIndex + direction + numThemes) % numThemes;
        this.storage.setItem(GameConfig.STORAGE_KEYS.SETTINGS_THEME, this.settings.themeIndex);
        this.updateUI();
    }

    updateUI() {
        this.updateToggleButton(this.musicToggleBtn, this.settings.music);
        this.updateToggleButton(this.sfxToggleBtn, this.settings.sfx);
        this.difficultyBtns.forEach(btn => {
            const isSelected = btn.dataset.difficulty === this.settings.difficulty;
            btn.classList.toggle('bg-green-600', isSelected);
            btn.classList.toggle('hover:bg-green-500', isSelected);
            btn.classList.toggle('bg-gray-600', !isSelected);
            btn.classList.toggle('hover:bg-gray-500', !isSelected);
        });
        this.skinName.textContent = this.getSkin().name;
        this.themeName.textContent = this.getTheme().name;
        const sizeInfo = GameConfig.DISPLAY_SIZES[this.settings.displaySizeKey];
        this.sizeName.textContent = sizeInfo.label;
    }
    
    updateToggleButton(button, isEnabled) {
        button.textContent = isEnabled ? 'ON' : 'OFF';
        button.classList.toggle('bg-green-600', isEnabled);
        button.classList.toggle('bg-red-600', !isEnabled);
    }

    getDifficulty() { return this.settings.difficulty; }
    getSkin() { return GameConfig.SKINS[this.settings.skinIndex]; }
    getTheme() { return GameConfig.THEMES[this.settings.themeIndex]; }
}
