# Treasure Compass

A small, responsive treasure-hunting game built with HTML, CSS, and the Canvas API. No dependencies or build step are required.

The main menu features an illustrated island scene, selectable difficulty levels, instructions, and a sound toggle.

## Run the game

Open `index.html` in a modern browser, or serve this folder with any static web server.

## How to play

- Follow the compass needle to locate the hidden treasure.
- Move with the arrow keys or WASD. On touch screens, use the directional buttons below the map.
- Avoid trees and rocks. The compass signal gets stronger as you get closer.
- Select **Start a new search** to hide another treasure.
- Use **Main menu** to return to the title screen. The **Exit** dialog explains how to close the browser tab.

## Project structure

- `index.html` — game layout and accessible controls
- `css/styles.css` — responsive visual styles
- `js/game.js` — game state, input, animation loop, and canvas rendering
