(() => {
  "use strict";
  const client = window.illegalChessSupabase;
  const grid = document.getElementById("shop-grid");
  const status = document.getElementById("shop-status");
  const balance = document.getElementById("shop-balance");
  if (!client || !grid || !status || !balance) return;

  const catalogue = [
    { id:"earthquake", name:"Earthquake", icon:"〰", rarity:"COMMON", price:150, description:"Shakes the board and disrupts the position." },
    { id:"reverse_controls", name:"Reverse Controls", icon:"↔", rarity:"COMMON", price:200, description:"Reverses your movement controls for a chaotic twist." },
    { id:"shield", name:"Shield", icon:"◇", rarity:"COMMON", price:250, description:"Gives one of your pieces temporary protection." },
    { id:"freeze_time", name:"Freeze Time", icon:"❄", rarity:"COMMON", price:300, description:"Temporarily pauses the opponent's turn timer." },
    { id:"lightning_strike", name:"Lightning Strike", icon:"ϟ", rarity:"COMMON", price:350, description:"Triggers a sudden lightning-themed board effect." },
    { id:"piece_swap", name:"Piece Swap", icon:"⇄", rarity:"RARE", price:500, description:"Swaps the positions of two of your non-king pieces." },
    { id:"tornado_spin", name:"Tornado Spin", icon:"🌀", rarity:"RARE", price:550, description:"Creates a spinning disruption across the board." },
    { id:"random_teleport", name:"Random Teleport", icon:"✧", rarity:"RARE", price:600, description:"Teleports one of your pieces to a random legal square." },
    { id:"body_switch", name:"Body Switch", icon:"♟", rarity:"RARE", price:700, description:"Switches ownership of two selected non-king pieces while preserving their types and positions." },
    { id:"self_capture", name:"Self-Capture", icon:"✦", rarity:"RARE", price:750, description:"A chaotic rule-bending ability that lets you remove one of your own pieces." },
    { id:"immortal", name:"Immortal", icon:"♜", rarity:"EPIC", price:900, description:"A survival-focused cheat that protects your king from being captured once per match." },
    { id:"board_flip", name:"Board Flip", icon:"⤾", rarity:"EPIC", price:1000, description:"Flips the board orientation during a match." },
    { id:"black_hole", name:"Black Hole", icon:"●", rarity:"EPIC", price:1200, description:"Creates a black hole that pulls nearby pieces towards one chosen square." },
    { id:"ghost_mode", name:"Ghost Mode", icon:"◌", rarity:"EPIC", price:1300, description:"Lets a selected piece pass through occupied squares." },
    { id:"clone_army", name:"Clone Army", icon:"♟", rarity:"EPIC", price:1400, description:"Creates temporary copies of selected pieces." },
    { id:"gravity_glitch", name:"Gravity Glitch", icon:"⌁", rarity:"EPIC", price:1500, description:"Distorts the board's gravity rules." },
    { id:"dimension_rift", name:"Dimension Rift", icon:"⧖", rarity:"EPIC", price:1600, description:"Opens a temporary rift for a piece to cross the board." },
    { id:"time_loop", name:"Time Loop", icon:"⟲", rarity:"EPIC", price:1800, description:"Repeats a previous board state once." },
    { id:"mirror_world", name:"Mirror World", icon:"◫", rarity:"EPIC", price:1900, description:"Mirrors the board's layout for a short time." },
    { id:"rook_rocket", name:"Rook Rocket", icon:"♜", rarity:"LEGENDARY", price:2200, description:"Launches a rook-themed special move across the board." },
    { id:"bishop_portal", name:"Bishop Portal", icon:"♝", rarity:"LEGENDARY", price:2400, description:"Creates a portal for a bishop to travel through." },
    { id:"queen_factory", name:"Queen Factory", icon:"♛", rarity:"LEGENDARY", price:2600, description:"Produces a limited number of temporary queens." },
    { id:"meteor_shower", name:"Meteor Shower", icon:"☄", rarity:"LEGENDARY", price:2800, description:"Calls down a dramatic meteor effect on selected squares." },
    { id:"undo_everything", name:"Undo Everything", icon:"⟲", rarity:"LEGENDARY", price:3200, description:"Rewinds several recent moves." },
    { id:"army_of_queens", name:"Army of Queens", icon:"♛", rarity:"LEGENDARY", price:3500, description:"Summons a temporary squad of queens." },
    { id:"kingzilla", name:"Kingzilla", icon:"♚", rarity:"LEGENDARY", price:4000, description:"Transforms your king into a giant powerhouse." },
    { id:"reality_corruption", name:"Reality Corruption", icon:"▧", rarity:"LEGENDARY", price:4500, description:"Corrupts the board with unpredictable rule changes." },
    { id:"reality_break", name:"Reality Break", icon:"✴", rarity:"LEGENDARY", price:4800, description:"Breaks normal board rules for a short time." },
    { id:"chaos_dimension", name:"CHAOS DIMENSION", icon:"✹", rarity:"LEGENDARY", price:5000, description:"Unleashes a collection of unpredictable chaos effects." }
  ];
  // Developer-only shop test cards. These are local simulations and never call the purchase RPC.
  const developerTestItems = [
    { id:"test_not_enough_money", name:"Test Not Enough Money", icon:"🧪", rarity:"COMMON", price:NaN, description:"Developer test: displays NaN and simulates an insufficient-coins result.", testMode:"insufficient" },
    { id:"test_enough_money", name:"Test Enough Money", icon:"🧪", rarity:"COMMON", price:0, description:"Developer test: displays 0 and simulates a successful free purchase.", testMode:"free" }
  ];
  let user = null;
  let owned = [];
  let coins = 0;
  let developer = false;

  function setStatus(text, isError=false) {
    status.textContent = text;
    status.classList.toggle("shop-error", isError);
  }
  function render() {
    balance.textContent = developer ? "∞" : coins.toLocaleString();
    grid.replaceChildren();
    const visibleCatalogue = developer ? [...catalogue, ...developerTestItems] : catalogue;
    visibleCatalogue.forEach(item => {
      const isOwned = owned.includes(item.name);
      const card = document.createElement("article");
      card.className = "shop-card";
      const top = document.createElement("div");
      top.className = "shop-card-top";
      const icon = document.createElement("div");
      icon.className = "shop-cheat-icon";
      icon.textContent = item.icon;
      const rarity = document.createElement("span");
      rarity.className = "shop-rarity rarity-" + item.rarity.toLowerCase();
      rarity.textContent = item.rarity;
      top.append(icon, rarity);
      const title = document.createElement("h3");
      title.textContent = item.name;
      const desc = document.createElement("p");
      desc.textContent = item.description;
      const footer = document.createElement("div");
      footer.className = "shop-card-footer";
      const cost = document.createElement("strong");
      cost.innerHTML = '<span class="coin-symbol" aria-label="coins"></span><span>' + item.price.toLocaleString() + "</span>";
      const buy = document.createElement("button");
      buy.type = "button";
      buy.className = "button " + (isOwned ? "secondary" : "primary");
      buy.textContent = isOwned ? "OWNED ✓" : (item.testMode ? "TEST BUY" : (developer ? "UNLOCK FREE" : "BUY CHEAT"));
      buy.disabled = isOwned || !user;
      buy.addEventListener("click", () => purchase(item, buy));
      footer.append(cost, buy);
      card.append(top, title, desc, footer);
      grid.append(card);
    });
    if (!user) setStatus("Sign in to purchase and save cheats to your account.");
    else setStatus("Cheats purchased here are saved permanently to your account.");
  }

  async function refresh() {
    const { data: sessionData } = await client.auth.getSession();
    user = sessionData.session?.user || null;
    if (!user) {
      owned = [];
      coins = 0;
      developer = false;
      render();
      return;
    }
    const { data, error } = await client.from("player_profiles")
      .select("coins,unlocked_cheats,is_developer")
      .eq("user_id", user.id).single();
    if (error) {
      setStatus("Could not load your shop profile: " + error.message, true);
      return;
    }
    coins = Number(data.coins || 0);
    owned = Array.isArray(data.unlocked_cheats) ? data.unlocked_cheats : [];
    developer = data.is_developer === true;
    render();
  }

  async function purchase(item, button) {
    if (!user) {
      setStatus("Please sign in first.", true);
      return;
    }
    button.disabled = true;
    button.textContent = "PURCHASING…";
    if (item.testMode === "insufficient") {
      button.disabled = false;
      button.textContent = "TEST BUY";
      setStatus("Not enough coins for this test item. (Simulated — no coins changed)", true);
      return;
    }
    if (item.testMode === "free") {
      // Keep this developer test repeatable: each click simulates another successful purchase.
      button.disabled = false;
      button.textContent = "TEST BUY";
      setStatus("Test purchase successful! You can purchase this 0-coin test item again. No coins were charged.");
      return;
    }
    const { data, error } = await client.rpc("purchase_cheat", { p_cheat_id:item.id });
    if (error) {
      button.disabled = false;
      button.textContent = "BUY CHEAT";
      setStatus("Purchase failed: " + error.message, true);
      return;
    }
    if (!data?.ok) {
      await refresh();
      const messages = {
        sign_in:"Please sign in first.",
        already_owned:"You already own this cheat.",
        not_enough_coins:"Not enough coins for this cheat.",
        invalid_cheat:"That cheat is not available.",
        profile_missing:"Your player profile could not be found."
      };
      setStatus(messages[data?.reason] || "Purchase could not be completed.", true);
      if (data?.reason === "not_enough_coins" && typeof window.openCoinStore === "function") window.openCoinStore();
      return;
    }
    coins = Number(data.coins || 0);
    owned = Array.isArray(data.unlocked_cheats) ? data.unlocked_cheats : [...owned, item.name];
    render();
    setStatus(item.name + " unlocked! It is now saved to your account.");
    const accountCoins = document.getElementById("account-coins");
    if (accountCoins) accountCoins.textContent = developer ? "∞" : coins.toLocaleString();
    const accountCheats = document.getElementById("account-unlocked-cheats");
    if (accountCheats) accountCheats.textContent = owned.length ? owned.join(" · ") : "None yet";
  }

  client.auth.onAuthStateChange(() => { setTimeout(refresh, 0); });
  document.querySelectorAll('[data-screen="shop"]').forEach(button => button.addEventListener("click", refresh));
  refresh();
})();