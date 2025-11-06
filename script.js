const canvas = document.getElementById("snake");
const ctx = canvas.getContext("2d");
const gridSize = 20; // Size of each grid cell

let snake = [{ x: 200, y: 200 }]; // Initial snake position
let direction = { x: gridSize, y: 0 }; // Initial movement direction
let score = 0;

// Barrier config: vertical rectangle 50px (width) x 100px (height), centered
const barrier = {
  w: 25,
  h: 200,
  get x() { return canvas.width / 2 - this.w / 2; },
  get y() { return canvas.height / 2 - this.h / 2; }
};

// Generate random position for food on the grid, avoiding the barrier
function getRandomPosition() {
  return Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize;
}

function foodOverlapsBarrier(fx, fy) {
  // AABB overlap between a grid cell and the barrier rectangle
  return (
    fx < barrier.x + barrier.w &&
    fx + gridSize > barrier.x &&
    fy < barrier.y + barrier.h &&
    fy + gridSize > barrier.y
  );
}

let food = (function makeFood() {
  let fx, fy;
  do {
    fx = getRandomPosition();
    fy = getRandomPosition();
  } while (foodOverlapsBarrier(fx, fy));
  return { x: fx, y: fy };
})();

// Draw the game
function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // --- Draw vertical barrier (50x100, centered) ---
  ctx.fillStyle = "blue";
  ctx.fillRect(barrier.x, barrier.y, barrier.w, barrier.h);

  // Draw food
  ctx.fillStyle = "red";
  ctx.fillRect(food.x, food.y, gridSize, gridSize);

  // Draw snake
  ctx.fillStyle = "green";
  snake.forEach(segment => ctx.fillRect(segment.x, segment.y, gridSize, gridSize));

  // Move the snake
  let head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  // --- Wrap around screen edges (pass-through 4 walls) ---
  if (head.x < 0) head.x = canvas.width - gridSize;
  else if (head.x >= canvas.width) head.x = 0;
  if (head.y < 0) head.y = canvas.height - gridSize;
  else if (head.y >= canvas.height) head.y = 0;

  // --- Collision with barrier (cannot pass through) ---
  const hitsBarrier =
    head.x < barrier.x + barrier.w &&
    head.x + gridSize > barrier.x &&
    head.y < barrier.y + barrier.h &&
    head.y + gridSize > barrier.y;

  if (hitsBarrier) {
    alert(`Game Over! You hit the barrier. Score: ${score}`);
    document.location.reload();
    return;
  }

  snake.unshift(head);

  // Check if the snake eats the food
  if (head.x === food.x && head.y === food.y) {
    score++;

    // Generate new food avoiding barrier and snake body
    let fx, fy, onSnake;
    do {
      fx = getRandomPosition();
      fy = getRandomPosition();
      onSnake = snake.some(seg => seg.x === fx && seg.y === fy);
    } while (onSnake || foodOverlapsBarrier(fx, fy));
    food = { x: fx, y: fy };
  } else {
    snake.pop(); // Remove tail if no food eaten
  }

  // Check self-collision only
  if (snake.slice(1).some(segment => segment.x === head.x && segment.y === head.y)) {
    alert(`Game Over! Your score is ${score}`);
    document.location.reload();
  }
}

// Change direction based on key press
document.addEventListener("keydown", event => {
  const keyMap = {
    ArrowUp: { x: 0, y: -gridSize },
    ArrowDown: { x: 0, y: gridSize },
    ArrowLeft: { x: -gridSize, y: 0 },
    ArrowRight: { x: gridSize, y: 0 }
  };
  const newDirection = keyMap[event.key];
  if (newDirection && (newDirection.x !== -direction.x || newDirection.y !== -direction.y)) {
    direction = newDirection;
  }
});

// Run the game loop
setInterval(drawGame, 100);