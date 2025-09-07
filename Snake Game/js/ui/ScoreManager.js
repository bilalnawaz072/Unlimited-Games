// js/ui/ScoreManager.js

class ScoreManager {
    constructor() {
        this.scoreEl = document.getElementById('score');
        this.highScoreEl = document.getElementById('highScore');
        this.finalScoreEl = document.getElementById('finalScore');
        this.finalHighScoreEl = document.getElementById('finalHighScore');
        this.highScoreLabelEl = document.getElementById('highScoreLabel');
    }

    updateScore(score) {
        if(this.scoreEl) this.scoreEl.textContent = score;
    }

    updateHighScore(highScore, mode) {
        // THE FIX: Check if 'mode' exists before trying to use it.
        if (mode && this.highScoreLabelEl) {
            const modeName = mode.charAt(0).toUpperCase() + mode.slice(1);
            this.highScoreLabelEl.textContent = `HIGH (${modeName}):`;
        } else if (this.highScoreLabelEl) {
            this.highScoreLabelEl.textContent = 'HIGH:';
        }
        if (this.highScoreEl) this.highScoreEl.textContent = highScore;
    }

    displayFinalScores(score, highScore) {
        if (this.finalScoreEl) this.finalScoreEl.textContent = score;
        if (this.finalHighScoreEl) this.finalHighScoreEl.textContent = highScore;
    }

    reset() {
        this.updateScore(0);
    }
}
