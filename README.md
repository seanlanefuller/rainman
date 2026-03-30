# Rain Man — Toothpick Counter

A small Python/Tkinter program inspired by the counting scenes in the movie *Rain Man*. The app displays a random scattering of toothpicks and asks you to guess how many there are. It tracks correct and incorrect guesses and shows your accuracy.

Features
- Random, visually realistic toothpick scatter on a Tkinter canvas
- Submit numeric guesses and receive immediate feedback
- Track correct / incorrect counts and accuracy percentage
- Difficulty setting that controls the maximum number of toothpicks
- Difficulty is remembered between runs via a simple JSON config file

Requirements
- Python 3.8+
- Tkinter (usually included with standard Python builds)

Files
- `rainman_toothpicks.py` — the main application script
- `example_config.json` — example config file showing how difficulty is stored

Running
1. Ensure you have Python 3 installed and Tkinter available.
2. Run the script:

```bash
python3 rainman_toothpicks.py
```

Config
The app stores the difficulty in `~/.rainman_toothpicks_config.json`. Example contents:

```json
{
  "difficulty": 50
}
```

Notes
- This is a small desktop practice tool and a playful homage to the movie *Rain Man*. It is not endorsed by the film rights holders.
