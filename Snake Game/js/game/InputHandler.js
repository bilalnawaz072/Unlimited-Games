class InputHandler {
    constructor() {
        this.keys = {};
        this.callbacks = {};
        this.init();
    }
    
    init() {
        // Track key states
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            this.handleKeyPress(e.key);
            e.preventDefault();
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
            e.preventDefault();
        });
    }
    
    // Register callback for specific key
    on(key, callback) {
        if (!this.callbacks[key]) {
            this.callbacks[key] = [];
        }
        this.callbacks[key].push(callback);
    }
    
    // Handle key press
    handleKeyPress(key) {
        if (this.callbacks[key]) {
            this.callbacks[key].forEach(callback => callback());
        }
    }
    
    // Check if key is currently pressed
    isKeyPressed(key) {
        return !!this.keys[key];
    }
    
    // Clear all callbacks
    clear() {
        this.callbacks = {};
    }
}
