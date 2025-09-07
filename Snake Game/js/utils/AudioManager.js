class AudioManager {
    constructor(config) {
        this.sounds = {};
        this.musicTracks = {};
        this.isSfxMuted = false;
        this.isMusicMuted = false;

        for (const key in config.sfx) {
            this.sounds[key] = new Howl({ src: [config.sfx[key]] });
        }
        for (const key in config.music) {
            this.musicTracks[key] = new Howl({ src: [config.music[key]], loop: true, volume: 0.5 });
        }
    }
    playSfx(key) {
        if (!this.isSfxMuted && this.sounds[key]) {
            this.sounds[key].play();
        }
    }
    playMusic(key) {
        if (!this.isMusicMuted && this.musicTracks[key] && !this.musicTracks[key].playing()) {
            this.musicTracks[key].play();
        }
    }
    stopAllMusic() {
        Howler.stop();
    }
    setSfxMuted(muted) {
        this.isSfxMuted = muted;
    }
    setMusicMuted(muted) {
        this.isMusicMuted = muted;
        for (const key in this.musicTracks) {
            this.musicTracks[key].mute(muted);
        }
    }
}
