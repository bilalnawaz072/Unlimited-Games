class StorageManager {
    constructor() {
        localforage.config({ name: 'SnakeGame' });
    }
    async setItem(key, value) {
        try {
            await localforage.setItem(key, value);
        } catch (err) {
            console.error('Error saving item to storage:', err);
        }
    }
    async getItem(key) {
        try {
            return await localforage.getItem(key);
        } catch (err) {
            console.error('Error getting item from storage:', err);
            return null;
        }
    }
}
