# StableYogi Tab Progress + Notify

A tiny quality-of-life extension for **Forge / Forge Neo / AUTOMATIC1111**:

- Keeps your **generation progress in the browser tab title** — `[45% ETA: 12s] …` — so you can work in another tab and just glance up. No digging through Settings to enable it.
- Adds a one-click **🔔 Notify when done** checkbox to the top bar. Turn it on and you'll get a desktop notification the moment a run finishes *while you've switched to another tab* — never a nag while you're watching this one.

![The "Notify when done" toggle sits in the top bar](screenshot.png)

Built by [Stable Yogi](https://stableyogi.com).

## Install
1. Download this repo (**Code → Download ZIP**) or `git clone` it.
2. Put the `StableYogi-Tab-Progress` folder into your Web UI's **`extensions/`** folder.
3. **Restart** the Web UI (a newly added extension needs a full restart, not just *Reload UI*), then refresh the page.
4. Tick **🔔 Notify when done** in the top bar and allow notifications when your browser asks.

## Why it can't break your setup
Pure front-end JavaScript. It only wraps the Web UI's own progress-title hook and writes the tab title — it never touches Python, your models, samplers, or settings, and adds no server load. If a future Web UI update renames things, it simply stops updating; it can never interrupt or break a generation. (Works whether the UI polls progress via `fetch` or `XHR`.)

## License
MIT — see [LICENSE](LICENSE).

---
Made by **Stable Yogi** · [stableyogi.com](https://stableyogi.com) — free tools, model guides, and a friendly AI-art community.

---

### More free tools by Stable Yogi

Small, free, open tools for local AI art — Forge / Forge Neo, AUTOMATIC1111, and ComfyUI.
Browse them all at **[github.com/Stable-yogi](https://github.com/Stable-yogi)** · more at **[stableyogi.com](https://stableyogi.com)**.
