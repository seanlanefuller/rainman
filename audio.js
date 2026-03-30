class AudioController {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playScatterSound() {
        this.init();
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        // Play sequence of rapid wooden clicks
        const count = 15;
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                this._playClick(Math.random() * 0.5 + 0.5);
            }, i * 30 + Math.random() * 20);
        }
    }

    _playClick(volume) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        // Wooden sound characteristics
        // Low frequency clear tone + noise burst (simulated by short envelope)

        osc.frequency.setValueAtTime(200 + Math.random() * 400, this.ctx.currentTime);
        osc.type = 'triangle';

        // Envelope for percussive hit
        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3000, this.ctx.currentTime);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    playWinSound() {
        this.init();
        this._playTone(523.25, 0.1, 0.2); // C5
        setTimeout(() => this._playTone(659.25, 0.1, 0.2), 100); // E5
        setTimeout(() => this._playTone(783.99, 0.1, 0.4), 200); // G5
    }

    playLoseSound() {
        this.init();
        this._playTone(150, 0.3, 0.4, 'sawtooth');
        setTimeout(() => this._playTone(120, 0.3, 0.4, 'sawtooth'), 200);
    }

    _playTone(freq, startVol, duration, type = 'sine') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.frequency.value = freq;
        osc.type = type;

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(startVol, this.ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }
}

const audioCtrl = new AudioController();
