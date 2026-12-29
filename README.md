# Treasure Compass

A small, responsive treasure-hunting game built with HTML, CSS, and the Canvas API. No dependencies or build step are required.

The main menu features an illustrated island scene, selectable difficulty levels, instructions, and a sound toggle.
The canvas maps use level-specific terrain, dense forests, ancient temples, branching pathways, quicksand hazards, relic chests, sea glints, and fireflies. Open Waters animates its trail markers and temple motes, and its compass glow strengthens as treasure signals grow stronger. Deep Island is a dramatic ancient kingdom with monumental temples, a sealed hidden chamber, and a cascading waterfall.

## Run the game

Open `index.html` in a modern browser, or serve this folder with any static web server.

## How to play

- Follow the compass needle to locate the hidden treasure; advanced charts show both target bearings at once.
- Read the live bearing and direction clues to stay on the treasure trail.
- Move with the arrow keys or WASD. On touch screens, use the directional buttons below the map.
- Click or tap a clear spot on the island to chart an obstacle-aware route.
- Adjust compass accuracy to trade steadier bearings and distance estimates for a more challenging search. On advanced charts, each clue improves that target's compass independently.
- Find and walk over the hidden parchment clues. Each clue sharpens that treasure's compass bearing, improves its distance estimate and signal, and narrows its marked search area. On advanced charts, clue chains for targets A and B cross-link to reveal the next fragments.
- **The Shallows** is a two-step clue hunt with two clues that appear as you approach, a simple main trail, and fewer static obstacles. Complete it within five minutes to unlock Open Waters.
- **Open Waters** and **Deep Island** are advanced hunts with two simultaneous treasures and twin compass bearings. Open Waters features dense forests, ancient temples, branching trails, and quicksand bogs. Both advanced islands add faster roaming sentinels, extra moving spike traps, and timed steam vents. A collision briefly slows you and interrupts a plotted route; hazards do not deduct score, so rechart around them or wait for an opening.
- Finish Open Waters to unlock **Deep Island**, the final chart.
- **Deep Island** has two treasures, three linked clues for each, a denser obstacle layout, and a waterfall that blocks the route. Combine both final clue fragments to solve the three-rune chamber lock before either treasure can be recovered.
- Follow the objective HUD from clue to clue, then use the straight compass bearing to the treasure. The Shallows has a five-minute limit; Open Waters has six minutes to recover both treasures; Deep Island is untimed. Running out of time ends a timed search, and restart begins a fresh attempt.
- Finding the Level 1 treasure unlocks Open Waters; recovering both Open Waters treasures unlocks Deep Island. The final victory screen appears after solving the rune lock and recovering both Deep Island treasures.
- The elapsed timer freezes at discovery or timeout. Unlocks, final victory, expedition score, and the last selected chart are saved in this browser; restarting a hunt preserves saved progress.
- Discover each hidden chest to earn reward points; harder levels and collected clues increase each treasure's reward. Solving Deep Island's chamber lock awards 300 points. Recover both Open Waters treasures quickly to earn 25 bonus points per full minute remaining.
- After collecting all six Deep Island clues, reach the sealed chamber and press **E** or use its action button. Use the final A and B fragments to work out the rune order; a wrong rune resets the sequence.
- A close compass signal reveals a buried chest on advanced charts; move in to recover it. Each target is detected and recovered independently.
- Clue, hazard, treasure, and timeout sounds are synthesized in-browser and can be muted from the main menu.
- Guide the animated explorer as they turn, walk, and smoothly slow down; slide around obstacles to find a clear route.
- Avoid the trees, rocks, and old ruins. The compass signal gets stronger as you get closer.
- Select **Start a new search** to hide another treasure.
- Use **Main menu** to return to the title screen. The **Exit** dialog explains how to close the browser tab.

## Project structure

- `index.html` — game layout and accessible controls
- `css/styles.css` — responsive visual styles
- `js/game.js` — game state, input, animation loop, and canvas rendering
