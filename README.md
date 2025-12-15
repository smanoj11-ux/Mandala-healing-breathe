# Breathing Mandala 🌸

A mindfulness web application designed to help with stress relief and meditation through generative art and breathing exercises.

## Features

- **Breathing Guide**: Visual geometric expansions match the 4-7-8 breathing rhythm (Inhale 4s, Hold 7s, Exhale 8s).
- **Audio Reactivity**: Toggle the microphone to see the mandala pulse to your voice or ambient music.
- **Mood Palettes**: Switch between "Calm", "Focus", "Sleep", and "Energy" themes instantly.
- **Generative Art**: Every layer is drawn procedurally using HTML5 Canvas.

## How to Run

Since this project uses modern ES Modules, it requires a local web server to run correctly (opening `index.html` directly in the browser will likely cause CORS errors).

### Option 1: Python (Mac/Linux)
Run this command in the project folder:
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

### Option 2: VS Code
Install the **Live Server** extension, right-click `index.html`, and choose "Open with Live Server".

## Tech Stack
- Vanilla HTML/CSS
- HTML5 Canvas API (No heavy libraries)
- Web Audio API
