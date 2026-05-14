// games/blackjack.js — single-deck blackjack vs. dealer.

const SUITS = ["♠", "♥", "♦", "♣"];
const VALUES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const value of VALUES) {
      deck.push({ suit, value });
    }
  }
  return RNG.shuffleArray(deck);
}

function cardValue(card) {
  if (card.value === "A") return 11;
  if (["K", "Q", "J"].includes(card.value)) return 10;
  return Number(card.value);
}

function handTotal(hand) {
  let total = hand.reduce((sum, c) => sum + cardValue(c), 0);
  let aces = hand.filter((c) => c.value === "A").length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

function isBlackjack(hand) {
  return hand.length === 2 && handTotal(hand) === 21;
}

function renderCard(card, hidden = false) {
  const isRed = card && (card.suit === "♥" || card.suit === "♦");
  const node = Helpers.el("div", { class: "card" + (hidden ? " back" : isRed ? " red" : "") });
  if (hidden) {
    node.textContent = "🂠";
    return node;
  }
  node.appendChild(Helpers.el("div", {}, card.value));
  node.appendChild(Helpers.el("div", { class: "card-suit" }, card.suit));
  node.appendChild(Helpers.el("div", { style: { textAlign: "right" } }, card.value));
  return node;
}

function renderBlackjack(container) {
  Helpers.clearChildren(container);

  const panel = Helpers.el("div", { class: "panel blackjack" });
  panel.appendChild(Helpers.el("h2", { class: "panel-title" }, "🃏 Blackjack"));

  const dealerArea = Helpers.el("div", { class: "hand-area" });
  dealerArea.appendChild(Helpers.el("div", { class: "hand-label" }, "Dealer"));
  const dealerHand = Helpers.el("div", { class: "hand" });
  dealerArea.appendChild(dealerHand);
  const dealerTotal = Helpers.el("div", { class: "hand-total" }, "Total: —");
  dealerArea.appendChild(dealerTotal);
  panel.appendChild(dealerArea);

  const playerArea = Helpers.el("div", { class: "hand-area" });
  playerArea.appendChild(Helpers.el("div", { class: "hand-label" }, "You"));
  const playerHand = Helpers.el("div", { class: "hand" });
  playerArea.appendChild(playerHand);
  const playerTotal = Helpers.el("div", { class: "hand-total" }, "Total: —");
  playerArea.appendChild(playerTotal);
  panel.appendChild(playerArea);

  const result = Helpers.el("div", { class: "blackjack-result muted" }, "Place a bet to start.");
  panel.appendChild(result);

  const controls = Helpers.el("div", { class: "blackjack-controls" });
  const betInput = Helpers.el("input", {
    type: "number",
    class: "bet-input",
    min: "1",
    value: "20"
  });
  const dealBtn = Helpers.el("button", { class: "btn" }, "Deal");
  const hitBtn = Helpers.el("button", { class: "btn btn-cyan" }, "Hit");
  const standBtn = Helpers.el("button", { class: "btn btn-secondary" }, "Stand");
  const doubleBtn = Helpers.el("button", { class: "btn btn-secondary" }, "Double");

  hitBtn.disabled = true;
  standBtn.disabled = true;
  doubleBtn.disabled = true;

  controls.appendChild(Helpers.el("span", { class: "muted" }, "Bet:"));
  controls.appendChild(betInput);
  controls.appendChild(dealBtn);
  controls.appendChild(hitBtn);
  controls.appendChild(standBtn);
  controls.appendChild(doubleBtn);
  panel.appendChild(controls);

  container.appendChild(panel);

  let deck = [];
  let player = [];
  let dealer = [];
  let bet = 0;
  let inRound = false;

  function refreshHands(hideDealer) {
    Helpers.clearChildren(dealerHand);
    Helpers.clearChildren(playerHand);

    dealer.forEach((c, i) => dealerHand.appendChild(renderCard(c, hideDealer && i === 1)));
    player.forEach((c) => playerHand.appendChild(renderCard(c)));

    const dealerShown = hideDealer ? [dealer[0]] : dealer;
    dealerTotal.innerHTML = `Total: <strong>${hideDealer ? "?" : handTotal(dealer)}</strong>`;
    if (hideDealer) dealerTotal.innerHTML = `Showing: <strong>${handTotal(dealerShown)}</strong>`;
    playerTotal.innerHTML = `Total: <strong>${handTotal(player)}</strong>`;
  }

  function setActionsActive(active) {
    hitBtn.disabled = !active;
    standBtn.disabled = !active;
    doubleBtn.disabled = !active || player.length !== 2 || !Wallet.canAfford(bet);
    dealBtn.disabled = active;
    betInput.disabled = active;
  }

  function startRound() {
    const b = Math.floor(Number(betInput.value || 0));
    if (!Wallet.canAfford(b)) {
      Notify.notify("Not enough balance.", "lose");
      Anim.shakeElement(panel);
      return;
    }

    bet = b;
    Wallet.changeBalance(-bet);
    Wallet.recordGame("blackjack");

    deck = createDeck();
    player = [deck.pop(), deck.pop()];
    dealer = [deck.pop(), deck.pop()];

    inRound = true;
    result.textContent = "";
    result.className = "blackjack-result";

    refreshHands(true);
    setActionsActive(true);

    if (isBlackjack(player)) {
      finishRound(false);
    }
  }

  function playerHit() {
    if (!inRound) return;
    player.push(deck.pop());
    refreshHands(true);

    if (handTotal(player) > 21) {
      finishRound(false);
    } else if (handTotal(player) === 21) {
      finishRound(false);
    } else {
      doubleBtn.disabled = true;
    }
  }

  function playerStand() {
    if (!inRound) return;
    finishRound(false);
  }

  function playerDouble() {
    if (!inRound || player.length !== 2) return;
    if (!Wallet.canAfford(bet)) {
      Notify.notify("Not enough to double.", "lose");
      return;
    }
    Wallet.changeBalance(-bet);
    bet *= 2;
    player.push(deck.pop());
    refreshHands(true);
    finishRound(false);
  }

  async function finishRound() {
    setActionsActive(false);
    inRound = false;

    const playerTotalVal = handTotal(player);
    const playerBust = playerTotalVal > 21;
    const playerBJ = isBlackjack(player);

    refreshHands(false);
    await Helpers.sleep(400);

    // Dealer plays unless player already busted.
    if (!playerBust) {
      while (handTotal(dealer) < 17) {
        dealer.push(deck.pop());
        refreshHands(false);
        await Helpers.sleep(450);
      }
    }

    const dealerTotalVal = handTotal(dealer);
    const dealerBust = dealerTotalVal > 21;
    const dealerBJ = isBlackjack(dealer);

    let payout = 0;
    let message;
    let resultClass;

    if (playerBust) {
      payout = 0;
      message = `Bust! Lost ${Helpers.formatMoney(bet)}`;
      resultClass = "lose-text";
    } else if (playerBJ && !dealerBJ) {
      payout = Math.floor(bet * 2.5);
      message = `Blackjack! +${Helpers.formatMoney(payout - bet)}`;
      resultClass = "win-text";
      Anim.confettiBurst();
    } else if (dealerBust || playerTotalVal > dealerTotalVal) {
      payout = bet * 2;
      message = `You win! +${Helpers.formatMoney(payout - bet)}`;
      resultClass = "win-text";
    } else if (playerTotalVal === dealerTotalVal) {
      payout = bet;
      message = `Push. Bet returned.`;
      resultClass = "muted";
    } else {
      payout = 0;
      message = `Dealer wins. Lost ${Helpers.formatMoney(bet)}`;
      resultClass = "lose-text";
    }

    if (payout > 0) Wallet.changeBalance(payout);

    const net = payout - bet;
    Wallet.recordResult(net);

    result.textContent = message;
    result.className = "blackjack-result " + resultClass;
    if (net > 0) Notify.notify(`Blackjack win: +${Helpers.formatMoney(net)}`, "win");

    dealBtn.disabled = false;
    betInput.disabled = false;
  }

  dealBtn.addEventListener("click", startRound);
  hitBtn.addEventListener("click", playerHit);
  standBtn.addEventListener("click", playerStand);
  doubleBtn.addEventListener("click", playerDouble);
}

window.Blackjack = { render: renderBlackjack };
