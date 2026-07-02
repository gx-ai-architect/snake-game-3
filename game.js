const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const CELL_GAP = 2;
const TICK_RATE = 8;
const TICK_INTERVAL = 1000 / TICK_RATE;

const COLORS = {
    background: '#0f0f23',
    grid: '#1a1a2e',
    snakeHead: '#00ff88',
    snakeBody: '#00cc66',
    food: '#ff4444',
    text: '#ffffff',
    textDim: '#888888'
};

const DIRECTION = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
};

const STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    GAME_OVER: 'game_over'
};

let gameState = STATE.MENU;
let snake = [];
let direction = DIRECTION.RIGHT;
let pendingDirection = DIRECTION.RIGHT;
let inputQueue = [];
let food = { x: 0, y: 0 };
let score = 0;
let occupiedCells = new Set();
let lastTimestamp = 0;
let accumulator = 0;

function initGame() {
    const startX = Math.floor(GRID_SIZE / 2);
    const startY = Math.floor(GRID_SIZE / 2);
    snake = [
        { x: startX, y: startY },
        { x: startX - 1, y: startY },
        { x: startX - 2, y: startY }
    ];
    direction = DIRECTION.RIGHT;
    pendingDirection = DIRECTION.RIGHT;
    inputQueue = [];
    score = 0;
    rebuildOccupiedSet();
    spawnFood();
}

function rebuildOccupiedSet() {
    occupiedCells.clear();
    for (const segment of snake) {
        occupiedCells.add(cellKey(segment.x, segment.y));
    }
}

function cellKey(x, y) {
    return x + ',' + y;
}

function spawnFood() {
    let fx, fy;
    do {
        fx = Math.floor(Math.random() * GRID_SIZE);
        fy = Math.floor(Math.random() * GRID_SIZE);
    } while (occupiedCells.has(cellKey(fx, fy)));
    food = { x: fx, y: fy };
}

function processInput() {
    if (inputQueue.length === 0) return;

    const next = inputQueue.shift();
    if (next.x + direction.x !== 0 || next.y + direction.y !== 0) {
        pendingDirection = next;
    }
}

function updateState() {
    direction = pendingDirection;

    const head = snake[0];
    const newHead = { x: head.x + direction.x, y: head.y + direction.y };

    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        gameState = STATE.GAME_OVER;
        return;
    }

    const ate = newHead.x === food.x && newHead.y === food.y;

    if (!ate) {
        const tail = snake.pop();
        occupiedCells.delete(cellKey(tail.x, tail.y));
    }

    if (occupiedCells.has(cellKey(newHead.x, newHead.y))) {
        gameState = STATE.GAME_OVER;
        return;
    }

    snake.unshift(newHead);
    occupiedCells.add(cellKey(newHead.x, newHead.y));

    if (ate) {
        score += 10;
        spawnFood();
    }
}

function render() {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameState === STATE.MENU) {
        renderMenu();
        return;
    }

    if (gameState === STATE.GAME_OVER) {
        renderGame();
        renderGameOver();
        return;
    }

    renderGame();
}

function renderGame() {
    ctx.fillStyle = COLORS.food;
    ctx.fillRect(
        food.x * CELL_SIZE + CELL_GAP,
        food.y * CELL_SIZE + CELL_GAP,
        CELL_SIZE - CELL_GAP * 2,
        CELL_SIZE - CELL_GAP * 2
    );

    for (let i = snake.length - 1; i >= 0; i--) {
        ctx.fillStyle = i === 0 ? COLORS.snakeHead : COLORS.snakeBody;
        ctx.fillRect(
            snake[i].x * CELL_SIZE + CELL_GAP,
            snake[i].y * CELL_SIZE + CELL_GAP,
            CELL_SIZE - CELL_GAP * 2,
            CELL_SIZE - CELL_GAP * 2
        );
    }

    ctx.fillStyle = COLORS.text;
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + score, 10, 20);
}

function renderMenu() {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SNAKE', canvas.width / 2, canvas.height / 2 - 20);

    ctx.fillStyle = COLORS.textDim;
    ctx.font = '14px monospace';
    ctx.fillText('Press any key to start', canvas.width / 2, canvas.height / 2 + 20);
}

function renderGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);

    ctx.font = '18px monospace';
    ctx.fillText('Score: ' + score, canvas.width / 2, canvas.height / 2 + 10);

    ctx.fillStyle = COLORS.textDim;
    ctx.font = '14px monospace';
    ctx.fillText('Press Enter to restart', canvas.width / 2, canvas.height / 2 + 50);
}

function gameLoop(timestamp) {
    if (lastTimestamp === 0) lastTimestamp = timestamp;
    const delta = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    if (gameState === STATE.PLAYING) {
        accumulator += delta;
        while (accumulator >= TICK_INTERVAL) {
            processInput();
            updateState();
            accumulator -= TICK_INTERVAL;
            if (gameState !== STATE.PLAYING) break;
        }
    }

    render();
    requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', function (e) {
    if (gameState === STATE.MENU) {
        gameState = STATE.PLAYING;
        initGame();
        return;
    }

    if (gameState === STATE.GAME_OVER) {
        if (e.key === 'Enter' || e.key === ' ') {
            gameState = STATE.PLAYING;
            initGame();
        }
        return;
    }

    let newDir = null;
    switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': newDir = DIRECTION.UP; break;
        case 'ArrowDown': case 's': case 'S': newDir = DIRECTION.DOWN; break;
        case 'ArrowLeft': case 'a': case 'A': newDir = DIRECTION.LEFT; break;
        case 'ArrowRight': case 'd': case 'D': newDir = DIRECTION.RIGHT; break;
    }

    if (newDir) {
        e.preventDefault();
        inputQueue.push(newDir);
    }
});

render();
requestAnimationFrame(gameLoop);
