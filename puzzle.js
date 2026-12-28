(() => {
  "use strict";
  const screen = document.getElementById("puzzles");
  if (!screen) return;

  const puzzles = [
    { id:"royal-net", title:"THE ROYAL NET", difficulty:"MEDIUM", reward:50,
      fen:"7k/8/5KQ1/8/8/8/8/8 w - - 0 1", from:"g6", to:"g7",
      hint:"Look for a queen move that checks the king while your own king covers the escape squares.",
      prompt:"WHITE TO MOVE · Find checkmate in one." },
    { id:"cornered-king", title:"CORNERED KING", difficulty:"HARD", reward:75,
      fen:"k7/8/1KQ5/8/8/8/8/8 w - - 0 1", from:"c6", to:"b7",
      hint:"The queen needs protection. Check which squares your king already controls.",
      prompt:"WHITE TO MOVE · Find the queen move that mates." },
    { id:"rook-lock", title:"ROOK LOCKDOWN", difficulty:"HARD", reward:75,
      fen:"7k/5KR1/6B1/8/8/8/8/8 w - - 0 1", from:"g7", to:"h7",
      hint:"Move the rook one square to h7. Your bishop protects it, and your king covers the escape squares.",
      prompt:"WHITE TO MOVE · Deliver checkmate with your rook." }
  ];

  const files = "abcdefgh";
  const boardEl = document.getElementById("puzzle-board");
  const listEl = document.getElementById("puzzle-list");
  const titleEl = document.getElementById("puzzle-title");
  const promptEl = document.getElementById("puzzle-prompt");
  const statusEl = document.getElementById("puzzle-status");
  const hintEl = document.getElementById("puzzle-hint");
  const hintButton = document.getElementById("puzzle-hint-button");
  const resetButton = document.getElementById("puzzle-reset-button");
  const claimButton = document.getElementById("puzzle-claim-button");
  const progressEl = document.getElementById("puzzle-progress");

  const pieceImages = {
    wK:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wk.png",
    wQ:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wq.png",
    wR:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wr.png",
    wB:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wb.png",
    wN:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wn.png",
    wP:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wp.png",
    bK:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bk.png",
    bQ:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bq.png",
    bR:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/br.png",
    bB:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bb.png",
    bN:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bn.png",
    bP:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bp.png"
  };
  const pieceFallback = {
    wK:"♔",wQ:"♕",wR:"♖",wB:"♗",wN:"♘",wP:"♙",
    bK:"♚",bQ:"♛",bR:"♜",bB:"♝",bN:"♞",bP:"♟"
  };

  let activePuzzle = puzzles[0];
  let puzzleGame = null;
  let selectedSquare = null;
  let solved = false;
  let claimed = false;

  function squareName(row, col) { return files[col] + (8 - row); }

  function updateProgress() {
    progressEl.textContent = puzzles.length + " puzzles · " + puzzles.reduce((n, p) => n + (localStorage.getItem("ic-puzzle-solved-" + p.id) === "1" ? 1 : 0), 0) + " solved";
  }

  function renderBoard() {
    if (!puzzleGame) return;
    boardEl.replaceChildren();
    const board = puzzleGame.board();
    const targets = selectedSquare
      ? puzzleGame.moves({ square: selectedSquare, verbose: true }).map(move => move.to)
      : [];

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const name = squareName(row, col);
        const piece = board[row][col];
        const square = document.createElement("button");
        square.type = "button";
        square.className = "chess-square " + ((row + col) % 2 === 0 ? "light" : "dark");
        square.dataset.square = name;
        if (selectedSquare === name) square.classList.add("selected-square");
        if (targets.includes(name)) square.classList.add(piece ? "capture-target" : "legal-target");

        if (piece) {
          const code = piece.color + piece.type.toUpperCase();
          const img = document.createElement("img");
          img.className = "chess-piece";
          img.src = pieceImages[code];
          img.alt = "";
          img.draggable = false;
          img.onerror = () => {
            const fallback = document.createElement("span");
            fallback.className = "piece-fallback";
            fallback.textContent = pieceFallback[code];
            img.replaceWith(fallback);
          };
          square.appendChild(img);
        }
        if (col === 0) {
          const rank = document.createElement("span");
          rank.className = "square-coordinate rank-coordinate";
          rank.textContent = String(8 - row);
          square.appendChild(rank);
        }
        if (row === 7) {
          const file = document.createElement("span");
          file.className = "square-coordinate file-coordinate";
          file.textContent = files[col];
          square.appendChild(file);
        }
        square.addEventListener("click", () => handleSquare(name));
        boardEl.appendChild(square);
      }
    }
  }

  function handleSquare(name) {
    if (solved || !puzzleGame) return;
    const piece = puzzleGame.get(name);
    if (selectedSquare) {
      const legal = puzzleGame.moves({ square: selectedSquare, verbose: true }).some(move => move.to === name);
      if (legal) {
        if (selectedSquare === activePuzzle.from && name === activePuzzle.to) {
          puzzleGame.move({ from: selectedSquare, to: name });
          selectedSquare = null;
          if (typeof puzzleGame.in_checkmate === "function" && !puzzleGame.in_checkmate()) {
            puzzleGame.undo();
            statusEl.textContent = "That move is legal, but it is not checkmate. Keep looking!";
            statusEl.classList.remove("puzzle-success");
            renderBoard();
            return;
          }
          solved = true;
          localStorage.setItem("ic-puzzle-solved-" + activePuzzle.id, "1");
          statusEl.textContent = "PUZZLE SOLVED! +" + activePuzzle.reward + " COINS AVAILABLE";
          statusEl.classList.add("puzzle-success");
          claimButton.hidden = false;
          claimButton.disabled = false;
          claimButton.textContent = "CLAIM " + activePuzzle.reward + " COINS";
          renderBoard();
          updateProgress();
          return;
        }
        statusEl.textContent = "That move is legal, but it isn't the puzzle solution. Try again!";
        statusEl.classList.remove("puzzle-success");
      }
    }
    if (piece && piece.color === puzzleGame.turn()) selectedSquare = name;
    else selectedSquare = null;
    renderBoard();
  }

  function loadPuzzle(puzzle) {
    activePuzzle = puzzle;
    puzzleGame = new window.Chess(puzzle.fen);
    selectedSquare = null;
    solved = false;
    claimed = false;
    titleEl.textContent = puzzle.title;
    promptEl.textContent = puzzle.prompt;
    hintEl.hidden = true;
    hintEl.textContent = puzzle.hint;
    statusEl.textContent = "FIND CHECKMATE IN ONE";
    statusEl.classList.remove("puzzle-success", "puzzle-error");
    claimButton.hidden = true;
    claimButton.disabled = true;
    claimButton.textContent = "CLAIM " + puzzle.reward + " COINS";
    listEl.querySelectorAll(".puzzle-choice").forEach(button => {
      const active = button.dataset.puzzleId === puzzle.id;
      button.classList.toggle("selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderBoard();
  }

  async function claimReward() {
    const client = window.illegalChessSupabase;
    if (!client) {
      statusEl.textContent = "Account service is still loading. Please try again.";
      return;
    }
    const { data: sessionData } = await client.auth.getSession();
    if (!sessionData.session) {
      statusEl.textContent = "Sign in to save your reward. Your solved puzzle will stay marked on this device.";
      document.querySelector('[data-screen="account"]')?.click();
      return;
    }
    claimButton.disabled = true;
    claimButton.textContent = "CLAIMING…";
    const { data, error } = await client.rpc("claim_puzzle_reward", { p_puzzle_id: activePuzzle.id });
    if (error) {
      claimButton.disabled = false;
      claimButton.textContent = "RETRY CLAIM";
      statusEl.textContent = "Could not save reward: " + error.message;
      statusEl.classList.add("puzzle-error");
      return;
    }
    if (data?.ok || data?.reason === "already_claimed") {
      claimed = true;
      claimButton.textContent = "REWARD CLAIMED ✓";
      statusEl.textContent = data.reason === "already_claimed"
        ? "This puzzle's coin reward was already claimed on your account."
        : "Reward saved! +" + Number(data.coins_awarded || 0) + " coins.";
      statusEl.classList.add("puzzle-success");
      const accountCoins = document.getElementById("account-coins");
      if (accountCoins && accountCoins.textContent !== "∞" && Number.isFinite(Number(data.coins))) {
        accountCoins.textContent = Number(data.coins).toLocaleString();
      }
      window.dispatchEvent(new CustomEvent("illegal-chess-coins-updated"));
      const wallet = document.getElementById("coin-balance-value");
      if (wallet && data.coins != null) wallet.textContent = Number(data.coins).toLocaleString();
      return;
    }
    claimButton.disabled = false;
    claimButton.textContent = "RETRY CLAIM";
    statusEl.textContent = "Reward could not be claimed. Please try again.";
    statusEl.classList.add("puzzle-error");
  }

  puzzles.forEach((puzzle, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "puzzle-choice";
    button.dataset.puzzleId = puzzle.id;
    button.innerHTML = '<span class="puzzle-choice-number">0' + (index + 1) + '</span><span class="puzzle-choice-copy"><strong>' + puzzle.title + '</strong><small>' + puzzle.difficulty + ' · +' + puzzle.reward + ' COINS</small></span><span class="puzzle-choice-arrow">›</span>';
    button.addEventListener("click", () => loadPuzzle(puzzle));
    listEl.appendChild(button);
  });

  hintButton.addEventListener("click", () => { hintEl.hidden = !hintEl.hidden; });
  resetButton.addEventListener("click", () => loadPuzzle(activePuzzle));
  claimButton.addEventListener("click", claimReward);

  if (typeof window.Chess === "function") loadPuzzle(activePuzzle);
  else statusEl.textContent = "Chess engine is loading. Refresh if this message remains.";
  updateProgress();
})();