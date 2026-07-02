# Snake Game

Browser-based Snake game built with vanilla JavaScript and HTML5 Canvas API. Zero dependencies, no build step.

## Tech Stack

- **HTML5 Canvas 2D API** for rendering via `fillRect`
- **Vanilla JavaScript (ES6+)** — no frameworks or libraries
- **3-file architecture**: `index.html`, `style.css`, `game.js`

## Architecture

- **Game loop**: `requestAnimationFrame` with fixed timestep accumulator (8 ticks/sec), decoupled from display refresh rate
- **State machine**: `menu` → `playing` → `game_over`, single variable governs update/render
- **Update cycle**: `processInput()` → `updateState()` → `render()` — strict separation, rendering never mutates state
- **Grid**: 20×20 cells, all positions are integer coordinates
- **Collision**: Array for snake body + Set for O(1) occupied-cell lookups

## Critical Pitfalls

1. **Collision detection order**: Remove tail BEFORE checking self-collision — prevents false game-overs when snake moves into vacated tail space
2. **180-degree turn prevention**: Buffer input in a queue, validate pending direction against current direction before each tick
3. **Grid alignment**: All positions must be integer grid coordinates — floats cause flaky collision detection
4. **Food spawning**: Must loop until random position is not occupied by snake body
5. **Frame-rate independence**: Use fixed timestep accumulator, never tie snake speed to display refresh rate
6. **Input/state separation**: Never process keyboard events inline with state changes — buffer inputs, apply once per tick

## How to Run

Open `index.html` in a browser. No server or build step required.

## Controls

- **Arrow keys** or **WASD**: Change direction
- **Any key**: Start game from menu
- **Enter** or **Space**: Restart after game over
