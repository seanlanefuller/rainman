// Game State
const state = {
    toothpickCount: 0,
    difficulty: 50,
    correct: 0,
    incorrect: 0,
    toothpicks: []
};

// DOM Elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const guessInput = document.getElementById('guess-input');
const submitBtn = document.getElementById('submit-btn');
const scatterBtn = document.getElementById('scatter-btn');
const difficultySlider = document.getElementById('difficulty-slider');
const difficultyValue = document.getElementById('difficulty-value');
const feedbackOverlay = document.getElementById('feedback-overlay');
const statCorrect = document.getElementById('stat-correct');
const statIncorrect = document.getElementById('stat-incorrect');
const statAccuracy = document.getElementById('stat-accuracy');

// Initialization
function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Controls
    submitBtn.addEventListener('click', checkGuess);
    scatterBtn.addEventListener('click', newScatter);

    guessInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkGuess();
    });

    difficultySlider.addEventListener('input', (e) => {
        state.difficulty = parseInt(e.target.value);
        difficultyValue.textContent = state.difficulty;
    });

    // Start first game
    newScatter();
}

function resizeCanvas() {
    // Make canvas responsive but keep aspect ratio roughly correct for gameplay
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = 400; // Fixed height for consistency
    if (state.toothpicks.length > 0) {
        draw();
    }
}

function newScatter() {
    // Generate new count
    const max = Math.max(1, state.difficulty);
    state.toothpickCount = Math.floor(Math.random() * max) + 1;

    // Generate toothpicks
    state.toothpicks = [];
    for (let i = 0; i < state.toothpickCount; i++) {
        state.toothpicks.push(createToothpick());
    }

    // Clear and draw
    draw(true); // true = animate

    // Reset input
    guessInput.value = '';
    guessInput.focus();

    // Audio
    audioCtrl.playScatterSound();

    // Reset feedback
    hideFeedback();
}

function createToothpick() {
    const margin = 40;
    const width = canvas.width;
    const height = canvas.height;

    const length = randomRange(60, 140);
    const cx = randomRange(margin, width - margin);
    const cy = randomRange(margin, height - margin);
    const angle = randomRange(0, 360) * (Math.PI / 180);

    // Calculate endpoints based on center and length
    // Add some random variation to length perception (perspective)
    const perspective = randomChoice([0.9, 1.0, 1.1]) * randomRange(0.9, 1.1);
    const dx = (length / 2) * perspective * Math.cos(angle);
    const dy = (length / 2) * perspective * Math.sin(angle);

    return {
        x1: cx - dx,
        y1: cy - dy,
        x2: cx + dx,
        y2: cy + dy,
        rotation: angle
    };
}

function draw(animate = false) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (animate) {
        // Simple sequential animation effect
        let drawnCount = 0;
        const total = state.toothpicks.length;

        function animateFrame() {
            // Draw a batch at a time to render faster but still look like scattering
            const batchSize = Math.max(1, Math.ceil(total / 20)); // Draw in 20 frames approx

            for (let i = 0; i < batchSize; i++) {
                if (drawnCount < total) {
                    drawSingleToothpick(state.toothpicks[drawnCount]);
                    drawnCount++;
                }
            }

            if (drawnCount < total) {
                requestAnimationFrame(animateFrame);
            }
        }
        animateFrame();
    } else {
        // Instant draw
        state.toothpicks.forEach(t => drawSingleToothpick(t));
    }
}

function drawSingleToothpick(t) {
    // Shadow
    ctx.beginPath();
    ctx.moveTo(t.x1 + 2, t.y1 + 2);
    ctx.lineTo(t.x2 + 2, t.y2 + 2);
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000'; // black shadow for dark mode
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Wood body
    ctx.beginPath();
    ctx.moveTo(t.x1, t.y1);
    ctx.lineTo(t.x2, t.y2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#e0c090'; // light wood
    ctx.stroke();

    // Highlight (simulates roundness)
    const hx1 = t.x1 + (t.x2 - t.x1) * 0.15;
    const hy1 = t.y1 + (t.y2 - t.y1) * 0.15;
    const hx2 = t.x1 + (t.x2 - t.x1) * 0.25;
    const hy2 = t.y1 + (t.y2 - t.y1) * 0.25;

    ctx.beginPath();
    ctx.moveTo(hx1, hy1);
    ctx.lineTo(hx2, hy2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff8e6'; // very light highlight
    ctx.stroke();
}

function checkGuess() {
    const guess = parseInt(guessInput.value);

    if (isNaN(guess)) {
        showFeedback("Enter a number!", "error");
        shakeInput();
        return;
    }

    if (guess === state.toothpickCount) {
        // Correct
        state.correct++;
        audioCtrl.playWinSound();
        showFeedback(`Correct! (${state.toothpickCount})`, "success");
        // Trigger confetti or celebration?
    } else {
        // Incorrect
        state.incorrect++;
        audioCtrl.playLoseSound();
        showFeedback(`Wrong! It was ${state.toothpickCount}.`, "error");
    }

    updateStats();
    // Don't auto-scatter, let them look at the pile
}

function updateStats() {
    const total = state.correct + state.incorrect;
    const accuracy = total > 0 ? ((state.correct / total) * 100).toFixed(1) : 0;

    statCorrect.textContent = state.correct;
    statIncorrect.textContent = state.incorrect;
    statAccuracy.textContent = `${accuracy}%`;
}

function showFeedback(msg, type) {
    feedbackOverlay.textContent = msg;
    feedbackOverlay.className = type;
    feedbackOverlay.style.opacity = 1;
    feedbackOverlay.style.transform = 'translate(-50%, -50%) scale(1.2)';

    setTimeout(() => {
        feedbackOverlay.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 200);
}

function hideFeedback() {
    feedbackOverlay.style.opacity = 0;
}

function shakeInput() {
    guessInput.classList.add('shake');
    setTimeout(() => guessInput.classList.remove('shake'), 400);
}

// Helpers
function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// Boot
init();
