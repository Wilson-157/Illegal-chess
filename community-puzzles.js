(() => {
  "use strict";
  const root = document.getElementById("puzzles");
  if (!root || !window.Chess) return;

  const featured = {
    id: "knight-three-queens",
    title: "KNIGHT'S THREE-QUEEN RAID",
    author_name: "ILLEGAL CHESS",
    description: "One knight. Three enemy queens. Capture all three in exactly five moves. Only one capture order works.",
    fen: "k7/8/6q1/2q5/8/1q6/8/N6K w - - 0 1",
    solution_line: ["a1b3", "b3c5", "c5d7", "d7f8", "f8g6"],
    target_squares: ["b3", "c5", "g6"],
    hint: "Find the only order that lets the knight capture all three queens: first b3, then c5, then g6. Two moves between captures are needed."
  };

  const pieceUrls = {
    wK:"wk",wQ:"wq",wR:"wr",wB:"wb",wN:"wn",wP:"wp",
    bK:"bk",bQ:"bq",bR:"br",bB:"bb",bN:"bn",bP:"bp"
  };
  const glyphs = {wK:"♔",wQ:"♕",wR:"♖",wB:"♗",wN:"♘",wP:"♙",bK:"♚",bQ:"♛",bR:"♜",bB:"♝",bN:"♞",bP:"♟"};
  const files = "abcdefgh";
  const panel = document.createElement("section");
  panel.className = "community-puzzles";
  panel.innerHTML = `
    <div class="community-heading"><span class="puzzle-kicker">PLAYER-MADE CHALLENGES</span><h3>COMMUNITY PUZZLES</h3><p>Create a position, set the winning move, test it, then publish it for everyone.</p></div>
    <div class="community-columns">
      <div class="community-browser">
        <div class="community-subhead">PUZZLE LIBRARY <button class="button secondary" id="community-refresh" type="button">↻ REFRESH</button></div>
        <div id="community-list" class="community-list"><p class="community-muted">Loading published puzzles…</p></div>
      </div>
      <div class="community-editor">
        <div class="community-subhead">CREATE A PUZZLE</div>
        <label for="community-title">PUZZLE TITLE</label>
        <input id="community-title" maxlength="40" value="My chess puzzle" placeholder="Give it a name">
        <label for="community-description">DESCRIPTION</label>
        <input id="community-description" maxlength="180" placeholder="What is the challenge?">
        <label>BUILD THE BOARD</label>
        <div class="community-piece-tools" id="community-piece-tools" aria-label="Choose a piece to place"></div>
        <div class="community-board-editor-wrap"><div id="community-editor-board" class="chess-board puzzle-board community-editor-board" role="group" aria-label="Custom puzzle board editor"></div></div>
        <div class="community-board-tools">
          <label for="community-turn">SIDE TO MOVE</label>
          <select id="community-turn"><option value="w">White</option><option value="b">Black</option></select>
          <button class="button secondary" id="community-clear-board" type="button">CLEAR BOARD</button>
          <button class="button secondary" id="community-reset-board" type="button">RESET BOARD</button>
        </div>
        <textarea id="community-fen" rows="2" spellcheck="false" aria-label="Generated FEN" readonly></textarea>
        <div class="community-coordinate-row">
          <div><label for="community-from">MOVE FROM</label><input id="community-from" maxlength="2" value="g6" placeholder="g6"></div>
          <div><label for="community-to">MOVE TO</label><input id="community-to" maxlength="2" value="g7" placeholder="g7"></div>
        </div>
        <label for="community-hint">HINT (OPTIONAL)</label>
        <input id="community-hint" maxlength="180" placeholder="A small clue">
        <div class="community-editor-actions"><button class="button secondary" id="community-test" type="button">TEST PUZZLE</button><button class="button primary" id="community-publish" type="button">PUBLISH</button></div>
        <p id="community-message" class="community-message" role="status" aria-live="polite">Sign in to publish. Anyone can solve public puzzles.</p>
      </div>
    </div>
    <div class="community-solver" id="community-solver" hidden>
      <div><span class="puzzle-kicker">NOW SOLVING</span><h3 id="community-solver-title">PUZZLE</h3><p id="community-solver-description"></p></div>
      <div class="community-board-wrap"><div id="community-board" class="chess-board puzzle-board" role="group" aria-label="Community puzzle chess board"></div></div>
      <div class="community-solver-side"><p id="community-solver-status" class="puzzle-status">YOUR MOVE</p><p id="community-solver-hint" class="puzzle-hint" hidden></p><button class="button secondary" id="community-show-hint" type="button">SHOW HINT</button><button class="button secondary" id="community-reset" type="button">↻ RESET</button></div>
    </div>`;
  const back = root.querySelector(".back-home");
  root.insertBefore(panel, back || null);

  const $ = id => document.getElementById(id);
  const client = () => window.illegalChessSupabase || null;
  let active = null, game = null, selected = null, isSolved = false;
  let puzzleMoveCount = 0, queenCaptures = 0;
  let currentUserId = null;

  function setMessage(message, error=false) {
    $("community-message").textContent = message;
    $("community-message").classList.toggle("community-error", error);
  }

  function renderBoard() {
    const boardEl = $("community-board");
    if (!game) return;
    boardEl.replaceChildren();
    const board = game.board();
    const targets = selected ? game.moves({square:selected, verbose:true}).map(m=>m.to) : [];
    board.forEach((rank, row) => rank.forEach((piece, col) => {
      const sq = files[col] + (8-row);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chess-square " + ((row+col)%2===0 ? "light" : "dark");
      if (selected === sq) button.classList.add("selected-square");
      if (targets.includes(sq)) button.classList.add(piece ? "capture-target" : "legal-target");
      if (piece) {
        const code = piece.color + piece.type.toUpperCase();
        const img = document.createElement("img");
        img.className = "chess-piece";
        img.alt = "";
        img.src = "https://images.chesscomfiles.com/chess-themes/pieces/neo/150/" + pieceUrls[code] + ".png";
        img.onerror = () => { const span=document.createElement("span"); span.className="piece-fallback"; span.textContent=glyphs[code]; img.replaceWith(span); };
        button.appendChild(img);
      }
      if (col===0) { const n=document.createElement("span"); n.className="square-coordinate rank-coordinate"; n.textContent=String(8-row); button.appendChild(n); }
      if (row===7) { const n=document.createElement("span"); n.className="square-coordinate file-coordinate"; n.textContent=files[col]; button.appendChild(n); }
      button.addEventListener("click",()=>moveAt(sq));
      boardEl.appendChild(button);
    }));
  }

  function startPuzzle(puzzle) {
    try { game = new window.Chess(puzzle.fen); }
    catch { setMessage("This puzzle has an invalid FEN position.", true); return; }
    if (game.game_over()) { setMessage("This position is already finished. Choose a position where the side to move can play.", true); return; }
    active = puzzle; selected = null; isSolved = false;
    puzzleMoveCount = 0; queenCaptures = 0;
    $("community-solver").hidden = false;
    $("community-solver-title").textContent = puzzle.title;
    $("community-solver-description").textContent = puzzle.description || ("Published by " + (puzzle.author_name || "Player"));
    $("community-solver-status").textContent = puzzle.solution_line ? "CAPTURE ALL 3 QUEENS IN 5 KNIGHT MOVES" : "FIND THE CHECKMATE MOVE";
    $("community-solver-status").classList.remove("puzzle-success","puzzle-error");
    $("community-solver-hint").hidden = true;
    $("community-solver-hint").textContent = puzzle.hint || "No hint for this puzzle.";
    renderBoard();
    $("community-solver").scrollIntoView({behavior:"smooth",block:"nearest"});
  }

  function moveAt(square) {
    if (!game || !active || isSolved) return;
    const piece = game.get(square);
    if (selected) {
      const legal = game.moves({square:selected,verbose:true}).some(m=>m.to===square);
      if (legal) {
        const from = selected;
        if (active.solution_line) {
          const expected = active.solution_line[puzzleMoveCount];
          const attempted = from + square;
          if (attempted !== expected) {
            $("community-solver-status").textContent = "Wrong route! Find the only capture order.";
            $("community-solver-status").classList.add("puzzle-error");
            selected = null;
            renderBoard();
            return;
          }
          const played = game.move({from,to:square});
          selected = null;
          if (!played) {
            $("community-solver-status").textContent = "That move is not legal. Try again.";
            $("community-solver-status").classList.add("puzzle-error");
            renderBoard();
            return;
          }
          puzzleMoveCount++;
          if (played.captured === "q") queenCaptures++;
          if (puzzleMoveCount === active.solution_line.length) {
            if (queenCaptures === 3 && game.get("g6")?.type === "n" && game.get("g6")?.color === "w") {
              isSolved = true;
              $("community-solver-status").textContent = "THREE QUEENS CAPTURED! RAID COMPLETE. ♞";
              $("community-solver-status").classList.add("puzzle-success");
            } else {
              game.undo();
              puzzleMoveCount--;
              if (played.captured === "q") queenCaptures--;
              $("community-solver-status").textContent = "Not quite. Reset and try again.";
              $("community-solver-status").classList.add("puzzle-error");
            }
          } else {
            // This is a special puzzle: White gets all five moves in a row.
            // Rebuild the same position with White to move so chess.js does
            // not hand the turn to Black between the knight's captures.
            const fen = game.fen().split(" ");
            fen[1] = "w";
            game = new window.Chess(fen.join(" "));
            $("community-solver-status").textContent = puzzleMoveCount + "/5 MOVES · " + queenCaptures + "/3 QUEENS CAPTURED";
            $("community-solver-status").classList.remove("puzzle-error");
          }
          renderBoard();
          return;
        }
        if (from===active.solution_from && square===active.solution_to) {
          game.move({from,to:square});
          selected = null;
          if (!game.in_checkmate()) {
            game.undo();
            $("community-solver-status").textContent = "Legal move, but not checkmate. Try again!";
            $("community-solver-status").classList.add("puzzle-error");
          } else {
            isSolved = true;
            $("community-solver-status").textContent = "CHECKMATE! PUZZLE SOLVED. ♛";
            $("community-solver-status").classList.add("puzzle-success");
          }
          renderBoard(); return;
        }
        $("community-solver-status").textContent = "That is not the winning move. Try again.";
        $("community-solver-status").classList.add("puzzle-error");
      }
    }
    selected = piece && piece.color===game.turn() ? square : null;
    renderBoard();
  }

  function addCard(puzzle, index, likeCount=0, liked=false) {
    const card = document.createElement("div");
    card.className = "community-puzzle-card";
    const title = document.createElement("strong"); title.textContent = puzzle.title;
    const desc = document.createElement("small"); desc.textContent = puzzle.author_name ? "BY " + puzzle.author_name.toUpperCase() : "FEATURED · ILLEGAL CHESS";
    const detail = document.createElement("span"); detail.textContent = puzzle.description || "Checkmate challenge";
    const actions = document.createElement("div"); actions.className = "community-card-actions";
    const solve = document.createElement("button");
    solve.type = "button"; solve.className = "button secondary community-solve-button";
    solve.textContent = "SOLVE PUZZLE";
    solve.addEventListener("click",()=>startPuzzle(puzzle));
    actions.appendChild(solve);
    if (puzzle.id && !puzzle.solution_line) {
      const like = document.createElement("button");
      like.type = "button";
      like.className = "button secondary community-like-button" + (liked ? " is-liked" : "");
      like.textContent = (liked ? "♥ LIKED · " : "♡ LIKE · ") + likeCount;
      like.setAttribute("aria-pressed",String(liked));
      like.addEventListener("click",async(event)=>{
        event.stopPropagation();
        like.disabled=true;
        try {
          const supabase=client();
          const {data}=await supabase.auth.getUser();
          const user=data?.user;
          if (!user) {
            document.querySelector('[data-screen="account"]')?.click();
            throw new Error("Sign in to like community puzzles.");
          }
          const query=supabase.from("community_puzzle_likes");
          const result=liked
            ? await query.delete().eq("puzzle_id",puzzle.id).eq("user_id",user.id)
            : await query.insert({puzzle_id:puzzle.id,user_id:user.id});
          if (result.error) throw result.error;
          await loadCommunity();
        } catch(error) {
          like.disabled=false;
          like.textContent="♡ LIKE · " + likeCount;
          setMessage(error.message || "Could not update your like.",true);
        }
      });
      actions.appendChild(like);
    }
    card.append(title,desc,detail,actions);
    $("community-list").appendChild(card);
  }

  async function loadCommunity() {
    const list = $("community-list");
    list.replaceChildren();
    addCard(featured, 0);
    const supabase = client();
    if (!supabase) {
      const note=document.createElement("p"); note.className="community-muted"; note.textContent="Sign-in service is loading. Refresh to load community submissions.";
      list.appendChild(note); return;
    }
    const {data:userData}=await supabase.auth.getUser();
    currentUserId=userData?.user?.id || null;
    const {data,error}=await supabase.from("community_puzzles")
      .select("id,title,description,fen,solution_from,solution_to,hint,author_name,created_at")
      .eq("published",true).order("created_at",{ascending:false}).limit(50);
    if (error) {
      const note=document.createElement("p"); note.className="community-muted"; note.textContent="Community puzzles could not load right now.";
      list.appendChild(note); return;
    }
    const puzzles=data||[];
    const ids=puzzles.map(p=>p.id);
    let likes=[];
    if(ids.length) {
      const {data:likeRows,error:likeError}=await supabase.from("community_puzzle_likes")
        .select("puzzle_id,user_id").in("puzzle_id",ids);
      if(!likeError) likes=likeRows||[];
    }
    puzzles.forEach((p,i)=>{
      const puzzleLikes=likes.filter(row=>row.puzzle_id===p.id);
      addCard(p,i+1,puzzleLikes.length,!!currentUserId && puzzleLikes.some(row=>row.user_id===currentUserId));
    });
  }


  // Visual board editor: select a piece, then click a square to place it.
  let editorBoard=Array.from({length:8},()=>Array(8).fill(null));
  let editorTurn="w",editorTool="wK";
  const toolCodes=["wK","wQ","wR","wB","wN","wP","bK","bQ","bR","bB","bN","bP","erase"];
  const toolNames={wK:"White king",wQ:"White queen",wR:"White rook",wB:"White bishop",wN:"White knight",wP:"White pawn",bK:"Black king",bQ:"Black queen",bR:"Black rook",bB:"Black bishop",bN:"Black knight",bP:"Black pawn",erase:"Erase piece"};
  function editorFen(){
    const rows=editorBoard.map(rank=>{let out="",empty=0;rank.forEach(piece=>{if(!piece)empty++;else{if(empty){out+=empty;empty=0;}out+=piece.color==="w"?piece.type.toUpperCase():piece.type;}});if(empty)out+=empty;return out;});
    return rows.join("/")+" "+editorTurn+" - - 0 1";
  }
  function syncEditorFen(){$("community-fen").value=editorFen();}
  function renderEditorBoard(){
    const el=$("community-editor-board");if(!el)return;el.replaceChildren();
    editorBoard.forEach((rank,row)=>rank.forEach((piece,col)=>{
      const square=files[col]+(8-row),button=document.createElement("button");
      button.type="button";button.className="chess-square "+((row+col)%2===0?"light":"dark");
      button.setAttribute("aria-label",square+(piece?" "+(piece.color==="w"?"White ":"Black ")+piece.type:" empty"));
      if(piece){const code=piece.color+piece.type.toUpperCase(),img=document.createElement("img");img.className="chess-piece";img.alt="";
        img.src="https://images.chesscomfiles.com/chess-themes/pieces/neo/150/"+pieceUrls[code]+".png";
        img.onerror=()=>{const span=document.createElement("span");span.className="piece-fallback";span.textContent=glyphs[code];img.replaceWith(span);};button.appendChild(img);}
      if(col===0){const n=document.createElement("span");n.className="square-coordinate rank-coordinate";n.textContent=String(8-row);button.appendChild(n);}
      if(row===7){const n=document.createElement("span");n.className="square-coordinate file-coordinate";n.textContent=files[col];button.appendChild(n);}
      button.addEventListener("click",()=>{editorBoard[row][col]=editorTool==="erase"?null:{color:editorTool[0],type:editorTool[1].toLowerCase()};syncEditorFen();renderEditorBoard();});
      el.appendChild(button);
    }));
  }
  function setEditorBoard(fen){
    try{const position=new window.Chess(fen);editorBoard=position.board().map(rank=>rank.map(piece=>piece?{color:piece.color,type:piece.type}:null));editorTurn=position.turn();}
    catch{editorBoard=Array.from({length:8},()=>Array(8).fill(null));editorBoard[7][4]={color:"w",type:"k"};editorBoard[0][4]={color:"b",type:"k"};editorTurn="w";}
    $("community-turn").value=editorTurn;syncEditorFen();renderEditorBoard();
  }
  toolCodes.forEach(code=>{const button=document.createElement("button");button.type="button";button.className="community-piece-tool";
    button.dataset.piece=code;button.textContent=code==="erase"?"⌫ ERASE":glyphs[code];button.title=toolNames[code];button.setAttribute("aria-label",toolNames[code]);
    button.addEventListener("click",()=>{editorTool=code;$("community-piece-tools").querySelectorAll("button").forEach(item=>item.classList.toggle("selected",item===button));});
    $("community-piece-tools").appendChild(button);
  });
  $("community-turn").addEventListener("change",event=>{editorTurn=event.target.value;syncEditorFen();});
  $("community-clear-board").addEventListener("click",()=>{editorBoard=Array.from({length:8},()=>Array(8).fill(null));syncEditorFen();renderEditorBoard();});
  $("community-reset-board").addEventListener("click",()=>{editorBoard=Array.from({length:8},()=>Array(8).fill(null));editorBoard[7][4]={color:"w",type:"k"};editorBoard[0][4]={color:"b",type:"k"};editorTurn="w";$("community-turn").value="w";syncEditorFen();renderEditorBoard();});

  function validatePuzzle() {
    const puzzle = {
      title:$("community-title").value.trim(),
      description:$("community-description").value.trim(),
      fen:$("community-fen").value.trim(),
      solution_from:$("community-from").value.trim().toLowerCase(),
      solution_to:$("community-to").value.trim().toLowerCase(),
      hint:$("community-hint").value.trim()
    };
    if (puzzle.title.length<3) throw new Error("Title must be at least 3 characters.");
    if (!/^[a-h][1-8]$/.test(puzzle.solution_from) || !/^[a-h][1-8]$/.test(puzzle.solution_to)) throw new Error("Use valid squares such as g6 and g7.");
    let test;
    try { test = new window.Chess(puzzle.fen); } catch { throw new Error("That FEN position is not valid."); }
    if (!test.get(puzzle.solution_from)) throw new Error("There is no piece on your FROM square.");
    const move = test.move({from:puzzle.solution_from,to:puzzle.solution_to});
    if (!move) throw new Error("That solution move is not legal in this position.");
    if (!test.in_checkmate()) throw new Error("The selected move does not deliver checkmate. Only mate-in-one puzzles can be published right now.");
    return puzzle;
  }

  $("community-test").addEventListener("click",()=>{
    try {
      const puzzle=validatePuzzle();
      setMessage("Puzzle verified! " + puzzle.solution_from + " → " + puzzle.solution_to + " delivers checkmate.");
    } catch(error) { setMessage(error.message,true); }
  });

  $("community-publish").addEventListener("click",async()=>{
    const button=$("community-publish");
    button.disabled=true;
    try {
      const puzzle=validatePuzzle();
      const supabase=client();
      if (!supabase) throw new Error("Account service is still loading. Refresh and try again.");
      const {data:sessionData}=await supabase.auth.getSession();
      if (!sessionData.session) {
        document.querySelector('[data-screen="account"]')?.click();
        throw new Error("Please sign in before publishing a puzzle.");
      }
      const {data,error}=await supabase.from("community_puzzles").insert({
        author_id:sessionData.session.user.id,
        title:puzzle.title,description:puzzle.description,fen:puzzle.fen,
        solution_from:puzzle.solution_from,solution_to:puzzle.solution_to,hint:puzzle.hint,published:true
      }).select("id").single();
      if (error) throw error;
      setMessage("Published! Your puzzle is now in the community library.");
      await loadCommunity();
      $("community-title").value="My chess puzzle";
      $("community-description").value="";
    } catch(error) { setMessage(error.message || "Could not publish this puzzle.",true); }
    finally { button.disabled=false; }
  });

  $("community-refresh").addEventListener("click",loadCommunity);
  $("community-show-hint").addEventListener("click",()=>{$("community-solver-hint").hidden=!$("community-solver-hint").hidden;});
  $("community-reset").addEventListener("click",()=>{if(active) startPuzzle(active);});
  setEditorBoard("4k3/8/8/8/8/8/8/4K3 w - - 0 1");
  $("community-piece-tools").querySelector('[data-piece="wK"]')?.classList.add("selected");
  $("community-from").value=featured.solution_from;
  $("community-to").value=featured.solution_to;
  $("community-title").value=featured.title;
  $("community-description").value=featured.description;
  $("community-hint").value=featured.hint;
  loadCommunity();
  startPuzzle(featured);
})();