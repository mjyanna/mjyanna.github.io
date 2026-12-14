(() => {
  const entry = document.querySelector(".chess-entry");
  const game = document.getElementById("chess");
  const board = document.getElementById("chess-board");
  const level = document.getElementById("chess-level");
  const progress = document.getElementById("chess-progress");
  const next = document.getElementById("chess-next");
  const reset = document.getElementById("chess-reset");
  const hint = document.getElementById("chess-hint");
  const status = game.querySelector('[role="status"]');
  const story = document.getElementById("ma-story");
  const badminton = document.getElementById("badminton");
  // White king, knight, rook, black king, then alternating forced moves.
  const puzzles = [
    ["b6 e8 g8 c8", "e8f6"],
    ["b6 d5 b7 a8", "d5c7"],
    ["d7 c5 g7 f8", "c5e6"],
    ["e6 h4 d7 e8", "h4f5 e8f8 d7d8"],
    ["h6 f8 e7 h8", "f8g6 h8g8 e7g7"],
    ["b6 e8 h7 d8", "e8f6 d8c8 h7h8"],
    ["h5 b4 g6 h8", "b4d5 h8h7 d5f6 h7h8 g6g8"],
    ["d6 c8 e6 d8", "c8e7 d8e8 e6f6 e8d8 f6f8"],
    ["c5 a6 c7 a8", "a6b4 a8b8 c5b6 b8a8 c7c8"]
  ];
  const icons = { K: "\uf43f", N: "\uf441", R: "\uf447", k: "\uf43f" };
  const labels = { K: "White king", N: "White knight", R: "White rook", k: "Black king" };
  const squares = {};
  const storageKey = "jiayu.chess.v1";
  const solved = new Set();
  let index = 0;
  let pieces, line, step, selected, reply;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const valid = n => Number.isInteger(n) && n >= 0 && n < puzzles.length;
    if (Array.isArray(saved?.solved)) saved.solved.filter(valid).forEach(n => solved.add(n));
    if (valid(saved?.index)) index = saved.index;
  } catch { /* Storage can be disabled in private browsing. */ }
  const seal = document.getElementById("jia-seal");
  let yu = false;
  try {
    yu = localStorage.getItem("jiayu.rally.unlocked") === "1";
  } catch { /* In-memory unlocks still work. */ }
  seal.hidden = !yu || solved.size !== puzzles.length;

  function revealBonus(dialog) {
    if (!yu || solved.size !== puzzles.length) return;
    seal.hidden = false;
    if (dialog.querySelector(".name-bonus")) return;
    const message = document.createElement("p");
    message.className = "name-bonus";
    message.textContent = "You found the missing character! Jia (佳) means “excellent.” Together, the three characters spell my name, 马佳羽.";
    dialog.append(message);
  }
  badminton.addEventListener("yu-unlocked", () => {
    if (!yu) {
      yu = true;
      try {
        localStorage.setItem("jiayu.rally.unlocked", "1");
      } catch { /* Keep the seal for this visit. */ }
    }
    revealBonus(badminton);
  });
  badminton.addEventListener("close", () => badminton.querySelector(".name-bonus")?.remove());

  // In these positions Black has only a king.
  function legal(from, to) {
    if (pieces[to]) return false;
    const dx = to.charCodeAt(0) - from.charCodeAt(0);
    const dy = to[1] - from[1];
    if (pieces[from] === "N") return Math.abs(dx * dy) === 2;
    if (pieces[from] === "K") {
      const king = Object.keys(pieces).find(sq => pieces[sq] === "k");
      return Math.max(Math.abs(dx), Math.abs(dy)) === 1 &&
        (Math.abs(to.charCodeAt(0) - king.charCodeAt(0)) > 1 || Math.abs(to[1] - king[1]) > 1);
    }
    if (dx && dy) return false;
    for (let i = 1; i < Math.abs(dx || dy); i++) {
      const file = String.fromCharCode(from.charCodeAt(0) + i * Math.sign(dx));
      if (pieces[file + (Number(from[1]) + i * Math.sign(dy))]) return false;
    }
    return true;
  }

  function render() {
    for (const [sq, cell] of Object.entries(squares)) {
      const piece = pieces[sq];
      cell.textContent = icons[piece] || "";
      cell.setAttribute("aria-label", sq + " " + (labels[piece] || "empty"));
      cell.classList.toggle("black", piece === "k");
      cell.classList.toggle("chosen", sq === selected);
      cell.classList.toggle("legal", Boolean(selected && legal(selected, sq)));
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ index, solved: [...solved] }));
    } catch { /* Keep playing in memory. */ }
  }

  function updateProgress() {
    const complete = solved.size === puzzles.length;
    const done = solved.has(index);
    progress.textContent = `Solved ${solved.size}/${puzzles.length}`;
    level.textContent = complete ? "All puzzles solved" : `Puzzle ${index + 1} · Mate in ${(line.length + 1) / 2}`;
    game.classList.toggle("complete", complete);
    hint.hidden = reset.hidden = done;
    next.hidden = complete || (!done && solved.size === puzzles.length - 1);
    next.textContent = done ? "Next puzzle" : "Skip";
    board.inert = done;
    if (complete) {
      document.getElementById("chess-title").textContent = "Nine for nine!";
      status.textContent = "Checkmate! You unlocked the Midnight Garden theme.";
    }
  }

  function start() {
    clearTimeout(reply);
    const puzzle = puzzles[index];
    pieces = {};
    puzzle[0].split(" ").forEach((sq, i) => pieces[sq] = "KNRk"[i]);
    line = puzzle[1].split(" ");
    step = 0;
    selected = null;
    story.hidden = true;
    game.querySelector(".name-bonus")?.remove();
    status.textContent = "Select a white piece, then its destination.";
    if (solved.size === puzzles.length) {
      while (step < line.length) movePiece();
      story.hidden = false;
      revealBonus(game);
    }
    updateProgress();
    render();
  }

  function movePiece() {
    const move = line[step++];
    const from = move.slice(0, 2);
    const to = move.slice(2);
    pieces[to] = pieces[from];
    delete pieces[from];
    return { from, to };
  }

  function advance() {
    const { from, to } = movePiece();
    selected = null;
    render();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const a = squares[from].getBoundingClientRect();
      const b = squares[to].getBoundingClientRect();
      const glyph = document.createElement("span");
      glyph.textContent = squares[to].textContent;
      squares[to].replaceChildren(glyph);
      glyph.animate([{ transform: `translate(${a.x-b.x}px, ${a.y-b.y}px)` }, { transform: "none" }], {duration: 220, easing: "ease-out"});
    }
    if (step === line.length) {
      status.textContent = "Checkmate!";
      solved.add(index);
      save();
      updateProgress();
      story.hidden = false;
      revealBonus(game);
    } else if (step % 2) {
      status.textContent = "Black to move…";
      reply = setTimeout(advance, 550);
    } else {
      status.textContent = "Your move.";
    }
  }

  function choose(sq) {
    if (step % 2) return;
    if (pieces[sq] && pieces[sq] !== "k") {
      selected = selected === sq ? null : sq;
      render();
    } else if (selected && legal(selected, sq)) {
      if (selected + sq === line[step]) advance();
      else status.textContent = "That move misses the forced mate. Try again.";
    }
  }

  for (let rank = 8; rank >= 1; rank--) {
    for (const file of "abcdefgh") {
      const sq = file + rank;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.classList.toggle("dark", (rank + file.charCodeAt(0)) % 2 === 0);
      cell.addEventListener("click", () => choose(sq));
      squares[sq] = cell;
      board.append(cell);
    }
  }
  entry.addEventListener("click", () => {
    if (solved.has(index) && solved.size < puzzles.length) nextPuzzle();
    else start();
    game.showModal();
  });
  game.addEventListener("close", () => clearTimeout(reply));
  function nextPuzzle() {
    if (solved.size === puzzles.length) return;
    do {
      index = (index + 1) % puzzles.length;
    } while (solved.has(index));
    save();
    start();
  }
  next.onclick = nextPuzzle;
  reset.onclick = start;
  hint.onclick = () => {
    if (step % 2) return;
    selected = line[step].slice(0, 2);
    status.textContent = "Try moving the " + labels[pieces[selected]].split(" ")[1] + " from " + selected + ".";
    render();
  };
  entry.hidden = false;
})();
