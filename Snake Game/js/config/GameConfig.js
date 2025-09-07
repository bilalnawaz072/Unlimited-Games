const GameConfig = {

    // NEW: Power-Up Configurations
    POWER_UPS: {
        spawnChance: 0.15, // 15% chance to spawn a power-up instead of food
        duration: 5000, // Power-ups last for 5 seconds (5000 ms)
        types: {
            SCORE_BOOST: {
                color: '#facc15', // Yellow
                symbol: '$',
                multiplier: 3
            },
            SPEED_TRAP: {
                color: '#a855f7', // Purple
                symbol: '!',
                speed: 60 // Sets game speed to a very fast value
            }
        }
    },
    // NEW: Time Attack Mode Config
    TIME_ATTACK: {
        duration: 90000, // 90 seconds in milliseconds
        startSpeed: 100 // Starts faster than classic normal
    },
    ACHIEVEMENTS: [
        { id: 'first_meal', name: 'First Meal', description: 'Eat your first food.', condition: (stats) => stats.foodEaten >= 1 },
        { id: 'novice_eater', name: 'Novice Eater', description: 'Eat 10 total food items.', condition: (stats) => stats.foodEaten >= 10 },
        { id: 'centurion', name: 'Centurion', description: 'Score 100 points in Classic Mode.', condition: (stats) => stats.mode === 'classic' && stats.score >= 100 },
        { id: 'long_hauler', name: 'Long Hauler', description: 'Grow the snake to a length of 20.', condition: (stats) => stats.snakeLength >= 20 },
        { id: 'sprinter', name: 'Sprinter', description: 'Survive 30 seconds in Time Attack.', condition: (stats) => stats.mode === 'timeAttack' && stats.timePlayed >= 30000 },
        { id: 'time_score_50', name: 'Time Cruncher', description: 'Score 50 points in Time Attack.', condition: (stats) => stats.mode === 'timeAttack' && stats.score >= 50 },
        { id: 'close_call', name: 'Close Call', description: 'Finish a game with a score of exactly 10.', condition: (stats) => stats.score === 10 }
    ],
    // Grid settings like half of screen size
    GRID_SIZE: 40,  
    CELL_SIZE: 40,  

    SPEED_INCREMENT: 5,
    MIN_SPEED: 50,
    DIFFICULTY_LEVELS: {
        slow: 200,
        normal: 150,
        fast: 100
    },
    STORAGE_KEYS: {
        HIGH_SCORE: 'snakeHighScore', // Note: We will append the mode to this
        SETTINGS_MUSIC: 'snakeSettingsMusic',
        SETTINGS_SFX: 'snakeSettingsSfx',
        SETTINGS_DIFFICULTY: 'snakeSettingsDifficulty',
        SETTINGS_SKIN: 'snakeSettingsSkin',
        SETTINGS_THEME: 'snakeSettingsTheme',
        UNLOCKED_ACHIEVEMENTS: 'snakeUnlockedAchievements', // <-- NEW
        SETTINGS_DISPLAY_SIZE: 'snakeSettingsDisplaySize' // <-- NEW
    },
    // NEW: Display Size Options
    DISPLAY_SIZES: {
        small: { label: 'Small', class: 'w-96' },       // 384px
        medium: { label: 'Medium', class: 'w-[560px]' },  // 560px
        large: { label: 'Large', class: 'w-[720px]' },    // 720px
    },
    // NEW: Snake Skin Palettes
    SKINS: [
        { name: 'Classic', head: '#4ade80', body: '#22c55e' },
        { name: 'Fire', head: '#f97316', body: '#ef4444' },
        { name: 'Ice', head: '#38bdf8', body: '#0ea5e9' },
        { name: 'Ghost', head: '#e5e7eb', body: '#d1d5db' }
    ],
    // NEW: Arena Theme Palettes
    THEMES: [
        { name: 'Dark', grid: '#1f2937', gridLines: '#374151', food: '#ef4444', text: '#f9fafb' },
        { name: 'Light', grid: '#e5e7eb', gridLines: '#d1d5db', food: '#dc2626', text: '#111827' },
        { name: 'Forest', grid: '#14532d', gridLines: '#166534', food: '#fde047', text: '#f0fdf4' },
        { name: 'Ocean', grid: '#1e3a8a', gridLines: '#1d4ed8', food: '#fdba74', text: '#eff6ff' }
    ],
    COLORS: {
        SNAKE_HEAD: '#4ade80',
        SNAKE_BODY: '#22c55e',
        FOOD: '#ef4444',
        GRID: '#1f2937',
        GRID_LINES: '#374151'
    },
    POINTS_PER_FOOD: 10,
    DIRECTIONS: {
        UP: { x: 0, y: -1 },
        DOWN: { x: 0, y: 1 },
        LEFT: { x: -1, y: 0 },
        RIGHT: { x: 1, y: 0 }
    },
    AUDIO: {
        sfx: {
            eat: 'assets/audio/eat.wav',
            gameOver: 'assets/audio/gameOver.wav'
        },
        music: {
            background: 'assets/audio/music.mp3'
        }
    }
};
