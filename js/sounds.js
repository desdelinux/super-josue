/* ========================================
   SISTEMA DE SONIDOS - Super Josué
   Música y efectos de sonido
   ======================================== */

class SoundManager {
    constructor() {
        this.sounds = {};
        this.music = null;
        this.isMuted = false;
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        this.isInitialized = false;

        this.init();
    }

    init() {
        this.createAudioContext();
        this.generateSounds();
        this.createMuteButton();
    }

    createAudioContext() {
        // Crear contexto de audio
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    generateSounds() {
        // Generamos sonidos sintéticos (sin necesidad de archivos externos)
        this.sounds = {
            click: () => this.playTone(800, 0.1, 'square'),
            select: () => this.playTone(600, 0.15, 'sine'),
            goal: () => this.playGoalSound(),
            victory: () => this.playVictorySound(),
            powerUp: () => this.playPowerUpSound(),
            dialog: () => this.playTone(400, 0.05, 'sine'),
            companion: () => this.playCompanionSound(),
            kick: () => this.playKickSound(),
            save: () => this.playTone(200, 0.3, 'sawtooth'),
            levelUp: () => this.playLevelUpSound(),
            transform: () => this.playTransformSound()
        };
    }

    playTone(frequency, duration, type = 'sine') {
        if (this.isMuted || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = type;

            gainNode.gain.setValueAtTime(this.sfxVolume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            console.log('Audio error:', e);
        }
    }

    playGoalSound() {
        if (this.isMuted) return;

        // Secuencia de tonos para gol
        const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.2, 'square'), i * 100);
        });
    }

    playVictorySound() {
        if (this.isMuted) return;

        // Fanfarria de victoria
        const melody = [
            { freq: 523, time: 0 },
            { freq: 659, time: 150 },
            { freq: 784, time: 300 },
            { freq: 1047, time: 450 },
            { freq: 784, time: 600 },
            { freq: 1047, time: 750 }
        ];

        melody.forEach(note => {
            setTimeout(() => this.playTone(note.freq, 0.25, 'square'), note.time);
        });
    }

    playPowerUpSound() {
        if (this.isMuted) return;

        // Sonido ascendente de power up
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                this.playTone(300 + (i * 100), 0.1, 'sine');
            }, i * 50);
        }
    }

    playCompanionSound() {
        if (this.isMuted) return;

        // Sonido amigable del compañero
        this.playTone(800, 0.1, 'sine');
        setTimeout(() => this.playTone(1000, 0.1, 'sine'), 100);
        setTimeout(() => this.playTone(1200, 0.15, 'sine'), 200);
    }

    playKickSound() {
        if (this.isMuted) return;

        // Sonido de patada
        this.playTone(150, 0.1, 'square');
        setTimeout(() => this.playTone(100, 0.15, 'sawtooth'), 50);
    }

    playLevelUpSound() {
        if (this.isMuted) return;

        const notes = [392, 523, 659, 784]; // G4, C5, E5, G5
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sine'), i * 150);
        });
    }

    playTransformSound() {
        if (this.isMuted) return;

        // Sonido épico de transformación
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const freq = 200 + (i * 50) + Math.random() * 100;
                this.playTone(freq, 0.15, 'sawtooth');
            }, i * 50);
        }
    }

    play(soundName) {
        if (this.isMuted) return;

        // Inicializar audio context con la primera interacción
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }

    createMuteButton() {
        const button = document.createElement('button');
        button.className = 'sound-toggle';
        button.innerHTML = '🔊';
        button.setAttribute('aria-label', 'Toggle sound');
        button.title = 'Activar/Desactivar sonido (M)';

        button.addEventListener('click', () => this.toggleMute(button));

        // Tecla M para mutear
        document.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'm') {
                this.toggleMute(button);
            }
        });

        document.body.appendChild(button);
    }

    toggleMute(button) {
        this.isMuted = !this.isMuted;
        button.innerHTML = this.isMuted ? '🔇' : '🔊';
        button.classList.toggle('muted', this.isMuted);

        if (!this.isMuted) {
            this.play('click');
        }
    }

    // Música de fondo (loop simple generado)
    startBackgroundMusic() {
        if (this.isMuted || this.music) return;

        // Crear un loop de música ambiental simple
        const playNote = (freq, time, duration) => {
            if (this.isMuted) return;
            setTimeout(() => {
                if (!this.isMuted) this.playTone(freq, duration, 'sine');
            }, time);
        };

        const loop = () => {
            if (this.isMuted) return;

            // Melodía simple de fondo
            const pattern = [
                { freq: 261, time: 0 },
                { freq: 329, time: 500 },
                { freq: 392, time: 1000 },
                { freq: 329, time: 1500 },
            ];

            pattern.forEach(note => playNote(note.freq, note.time, 0.4));
        };

        this.music = setInterval(loop, 2000);
    }

    stopBackgroundMusic() {
        if (this.music) {
            clearInterval(this.music);
            this.music = null;
        }
    }
}

// Inicializar
let soundManager;
document.addEventListener('DOMContentLoaded', () => {
    soundManager = new SoundManager();
    window.soundManager = soundManager;
});
