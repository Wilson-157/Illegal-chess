(() => {
  "use strict";
  const client = window.illegalChessSupabase;
  const grid = document.getElementById("shop-grid");
  const status = document.getElementById("shop-status");
  const balance = document.getElementById("shop-balance");
  if (!client || !grid || !status || !balance) return;

  const catalogue = [
    { id:"queen_spawner", name:"Queen Spawner", icon:"♛", rarity:"COMMON", price:500, description:"Unlock GothamChess's signature cheat. Add queen chaos to your collection." },
    { id:"gun", name:"Gun", icon:"✦", rarity:"RARE", price:750, description:"Gemini's exclusive game cheat. A mysterious special ability." },
    { id:"body_swap", name:"Body Swap", icon:"♞", rarity:"EPIC", price:900, description:"Mittens's strange trick. Swap the identity of pieces." },
    { id:"chatgot_chaos", name:"CHATGOT CHAOS", icon:"⚡", rarity:"LEGENDARY", price:1200, description:"ChatGPT's ten-second chaos engine. Maximum rule-breaking energy." }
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
    catalogue.forEach(item => {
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
      buy.textContent = isOwned ? "OWNED ✓" : (developer ? "UNLOCK FREE" : "BUY CHEAT");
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