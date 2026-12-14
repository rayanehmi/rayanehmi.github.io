// A small browser implementation of Life. The linked JAX benchmark runs separately.
(() => {
  const figure = document.querySelector('.simulation');
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const play = document.querySelector('#play');
  const counter = document.querySelector('#generation');
  const size = 16;
  const width = canvas.width / size;
  const height = canvas.height / size;
  // One empty cell around each edge keeps the board finite.
  const stride = width + 2;
  const cells = stride * (height + 2);
  let board = new Uint8Array(cells);
  let next = new Uint8Array(cells);
  const trail = new Uint8Array(cells);
  const shades = ['#2a2522', '#4b3326', '#734025', '#ae5322', '#ec742b'];
  let generation = 0;
  let timer;

  function advance() {
    for (let y = 1; y <= height; y++) {
      for (let i = y * stride + 1; i <= y * stride + width; i++) {
        const count =
          board[i - stride - 1] + board[i - stride] + board[i - stride + 1] +
          board[i - 1] + board[i + 1] +
          board[i + stride - 1] + board[i + stride] + board[i + stride + 1];
        next[i] = count === 3 || (count === 2 && board[i]);
        trail[i] = board[i] ? shades.length - 1 : Math.max(0, trail[i] - 1);
      }
    }
    [board, next] = [next, board];
    generation++;
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y + 1) * stride + x + 1;
        ctx.fillStyle = board[i] ? '#ffdaaa' : shades[trail[i]];
        ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
      }
    }
    counter.textContent = generation;
    canvas.setAttribute('aria-label', 'Game of Life in JavaScript. Generation ' + generation +
      ', ' + board.reduce((sum, cell) => sum + cell, 0) + ' live cells. A glider gun sends small groups of cells diagonally across the grid.');
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = 'Play';
  }

  function reset() {
    pause();
    board.fill(0);
    trail.fill(0);
    // Gosper glider gun. Start with gliders already in flight.
    const gun = [
      [24], [22, 24], [12, 13, 20, 21, 34, 35], [11, 15, 20, 21, 34, 35],
      [0, 1, 10, 16, 20, 21], [0, 1, 10, 14, 16, 17, 22, 24],
      [10, 16, 24], [11, 15], [12, 13]
    ];
    gun.forEach((row, y) => row.forEach(x => { board[(y + 4) * stride + x + 7] = 1; }));
    generation = 0;
    while (generation < 80) advance();
    draw();
  }

  function step() {
    advance();
    draw();
  }

  play.addEventListener('click', () => {
    if (timer) return pause();
    play.textContent = 'Pause';
    timer = setInterval(step, 185);
  });
  document.querySelector('#step').addEventListener('click', () => { pause(); step(); });
  document.querySelector('#reset').addEventListener('click', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  reset();
  figure.hidden = false;
  document.querySelector('.format').hidden = false;
})();
