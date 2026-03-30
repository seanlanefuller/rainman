#!/usr/bin/env python3
"""Rain Man toothpick counting practice.

Displays a random scattering of toothpicks and asks the user to guess how many there are.
Tracks correct/incorrect counts and percentage. Difficulty (maximum number of toothpicks)
is stored in a JSON config file in the user's home directory.

This program is inspired by the counting scenes from the movie Rain Man.
"""

import json
import os
import random
import tkinter as tk
from tkinter import ttk, messagebox

CONFIG_PATH = os.path.expanduser("~/.rainman_toothpicks_config.json")


class ToothpickApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Rain Man — Toothpick Counter")

        self.config = {"difficulty": 50}
        self.load_config()

        # stats
        self.correct = 0
        self.incorrect = 0

        # canvas
        self.canvas_w = 800
        self.canvas_h = 600

        self.setup_ui()
        self.new_scatter()

    def load_config(self):
        try:
            if os.path.exists(CONFIG_PATH):
                with open(CONFIG_PATH, "r") as f:
                    data = json.load(f)
                    if isinstance(data, dict) and "difficulty" in data:
                        self.config.update(data)
        except Exception:
            # ignore config errors and use defaults
            pass

    def save_config(self):
        try:
            with open(CONFIG_PATH, "w") as f:
                json.dump({"difficulty": int(self.config.get("difficulty", 50))}, f, indent=2)
        except Exception as e:
            messagebox.showwarning("Save config", f"Could not save config: {e}")

    def setup_ui(self):
        top = ttk.Frame(self.root)
        top.pack(side=tk.TOP, fill=tk.X, padx=8, pady=8)

        title = ttk.Label(top, text="Rain Man — Toothpick Counter", font=(None, 16, "bold"))
        title.pack(side=tk.LEFT)

        subtitle = ttk.Label(self.root, text="Inspired by Rain Man (1988). Practice counting — no talking needed.")
        subtitle.pack(anchor=tk.W, padx=10)

        # main canvas
        self.canvas = tk.Canvas(self.root, width=self.canvas_w, height=self.canvas_h, bg="#f7f5ef")
        self.canvas.pack(padx=10, pady=8)

        # controls
        ctrl = ttk.Frame(self.root)
        ctrl.pack(fill=tk.X, padx=10)

        ttk.Label(ctrl, text="Guess how many toothpicks:").grid(row=0, column=0, sticky=tk.W)
        self.guess_var = tk.StringVar()
        self.guess_entry = ttk.Entry(ctrl, textvariable=self.guess_var, width=10)
        self.guess_entry.grid(row=0, column=1, padx=6)
        self.guess_entry.bind("<Return>", lambda e: self.check_guess())

        self.submit_btn = ttk.Button(ctrl, text="Submit", command=self.check_guess)
        self.submit_btn.grid(row=0, column=2, padx=6)

        self.new_btn = ttk.Button(ctrl, text="New Scatter", command=self.new_scatter)
        self.new_btn.grid(row=0, column=3, padx=6)

        # difficulty controls
        ttk.Label(ctrl, text="Difficulty (max toothpicks):").grid(row=1, column=0, sticky=tk.W, pady=6)
        self.difficulty_var = tk.IntVar(value=self.config.get("difficulty", 50))
        self.diff_spin = ttk.Spinbox(ctrl, from_=5, to=500, textvariable=self.difficulty_var, width=8)
        self.diff_spin.grid(row=1, column=1, sticky=tk.W)
        self.set_diff_btn = ttk.Button(ctrl, text="Set", command=self.set_difficulty)
        self.set_diff_btn.grid(row=1, column=2, padx=6, sticky=tk.W)

        # stats
        stats = ttk.Frame(self.root)
        stats.pack(fill=tk.X, padx=10, pady=(6, 12))

        self.result_var = tk.StringVar(value="")
        ttk.Label(stats, textvariable=self.result_var, font=(None, 12, "bold")).pack(anchor=tk.W)

        self.stats_var = tk.StringVar()
        ttk.Label(stats, textvariable=self.stats_var).pack(anchor=tk.W)

        ttk.Label(stats, text="Tip: Try to guess quickly like Dustin Hoffman's character.").pack(anchor=tk.W, pady=(4, 0))

    def set_difficulty(self):
        try:
            d = int(self.difficulty_var.get())
            if d < 1:
                raise ValueError
            self.config["difficulty"] = d
            self.save_config()
            self.new_scatter()
        except Exception:
            messagebox.showerror("Invalid difficulty", "Please enter a valid positive integer for difficulty.")

    def new_scatter(self):
        self.canvas.delete("all")
        self.result_var.set("")

        # choose how many toothpicks
        max_t = max(1, int(self.config.get("difficulty", 50)))
        self.count = random.randint(1, max_t)

        # draw the toothpicks
        for i in range(self.count):
            self.draw_toothpick()

        # update stats display
        self.update_stats()

    def draw_toothpick(self):
        # realistic parameters
        length = random.uniform(60, 140)  # pixels
        cx = random.uniform(40, self.canvas_w - 40)
        cy = random.uniform(40, self.canvas_h - 40)
        angle = random.uniform(0, 360)

        rad = angle * (3.14159265 / 180.0)
        dx = (length / 2.0) * random.choice([0.9, 1.0, 1.1]) * random.uniform(0.9, 1.1) * math_cos(rad)
        dy = (length / 2.0) * random.choice([0.9, 1.0, 1.1]) * random.uniform(0.9, 1.1) * math_sin(rad)

        x1 = cx - dx
        y1 = cy - dy
        x2 = cx + dx
        y2 = cy + dy

        # shadow
        self.canvas.create_line(x1 + 2, y1 + 2, x2 + 2, y2 + 2, fill="#caa26b", width=7, capstyle=tk.ROUND)
        # wood-colored toothpick
        self.canvas.create_line(x1, y1, x2, y2, fill="#e0c090", width=6, capstyle=tk.ROUND)

        # tiny highlight
        self.canvas.create_line(x1 + (x2 - x1) * 0.15, y1 + (y2 - y1) * 0.15,
                                x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.25,
                                fill="#fff8e6", width=1, capstyle=tk.ROUND)

    def check_guess(self):
        g = self.guess_var.get().strip()
        try:
            guessed = int(g)
        except Exception:
            messagebox.showerror("Invalid guess", "Please enter an integer number.")
            return

        if guessed == self.count:
            self.correct += 1
            self.result_var.set(f"Correct — there were {self.count} toothpicks.")
        else:
            self.incorrect += 1
            self.result_var.set(f"No — there were {self.count} toothpicks. You guessed {guessed}.")

        self.update_stats()

    def update_stats(self):
        total = self.correct + self.incorrect
        pct = (self.correct / total * 100.0) if total > 0 else 0.0
        self.stats_var.set(f"Correct: {self.correct}    Incorrect: {self.incorrect}    Accuracy: {pct:.1f}%")


# math helpers separated so we can fall back safely if math not imported above
def math_sin(x):
    import math

    return math.sin(x)


def math_cos(x):
    import math

    return math.cos(x)


def main():
    root = tk.Tk()
    app = ToothpickApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
