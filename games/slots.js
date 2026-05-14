// games/slots.js — three-reel slot machine with animated spin.

const SLOT_SYMBOLS = [
  { value: "🍒", weight: 30, payout: 3 },
  { value: "🍋", weight: 25, payout: 4 },
  { value: "🔔", weight: 18, payout: 6 },
  { value: "⭐", weight: 12, payout: 10 },
  { value: "💎", weight: 8, payout: 20 },
  { value: "7️⃣", weight: 4, payout: 50 }
];

const SLOT_VALUES = SLOT_SYMBOLS.map((s) => ({ value: s.value, weight: s.weight }));

function getSymbolPayout(value) {
  return SLOT_SYMBOLS.find((s) => s.value === value)?.payout ?? 0;
}

function spinReel() {
  return RNG.weightedRandom(SLOT_VALUES);
}

function renderSlots(container) {
  Helpers.clearChildren(container);

  const panel = Helpers.el("div", { class: "panel slots" });
  panel.appendChild(Helpers.el("h2", { class: "panel-title" }, "🎰 Slots"));

  const reels = Helpers.el("div", { class: "reels" });
  const reelEls = [];
  for (let i = 0; i < 3; i++) {
    const reel = Helpers.el("div", { class: "reel" });
    const strip = Helpers.el("div", { class: "reel-strip" });
    const symbol = Helpers.el("div", { class: "reel-symbol" }, "❔");
    strip.appendChild(symbol);
    reel.appendChild(strip);
    reels.appendChild(reel);
    reelEls.push({ reel, strip, symbol });
  }
  panel.appendChild(reels);

  const result = Helpers.el("div", { class: "slot-result muted" }, "Place your bet and spin!");
  panel.appendChild(result);

  const controls = Helpers.el("div", { class: "row", style: { justifyContent: "center", marginTop: "16px" } });
  const betInput = Helpers.el("input", {
    type: "number",
    class: "bet-input",
    min: "1",
    max: "1000",
    value: "10"
  });
  const spinBtn = Helpers.el("button", { class: "btn" }, "SPIN");
  const half = Helpers.el("button", { class: "btn btn-secondary" }, "½");
  const double = Helpers.el("button", { class: "btn btn-secondary" }, "2×");
  const max = Helpers.el("button", { class: "btn btn-secondary" }, "MAX");

  half.addEventListener("click", () => { betInput.value = Math.max(1, Math.floor(Number(betInput.value || 0) / 2)); });
  double.addEventListener("click", () => { betInput.value = Math.max(1, Number(betInput.value || 0) * 2); });
  max.addEventListener("click", () => { betInput.value = Wallet.getBalance(); });

  controls.appendChild(half);
  controls.appendChild(betInput);
  controls.appendChild(double);
  controls.appendChild(max);
  controls.appendChild(spinBtn);
  panel.appendChild(controls);

  const info = Helpers.el("div", { class: "slot-info" });
  info.appendChild(Helpers.el("span", {}, "3 matching: 3×–50× bet"));
  info.appendChild(Helpers.el("span", {}, "2 matching: 1× bet"));
  panel.appendChild(info);

  let spinning = false;

  spinBtn.addEventListener("click", async () => {
    if (spinning) return;
    const bet = Math.floor(Number(betInput.value || 0));

    if (!Wallet.canAfford(bet)) {
      Notify.notify("Not enough balance.", "lose");
      Anim.shakeElement(panel);
      return;
    }

    spinning = true;
    spinBtn.disabled = true;
    result.textContent = "";
    result.className = "slot-result muted";

    Wallet.changeBalance(-bet);
    Wallet.recordGame("slots");

    const finalSymbols = [spinReel(), spinReel(), spinReel()];

    await Promise.all(reelEls.map((r, i) => animateReel(r, finalSymbols[i], 700 + i * 350)));

    const payout = evaluateSlots(finalSymbols, bet);
    const net = payout - bet;

    if (payout > 0) {
      Wallet.changeBalance(payout);
      reelEls.forEach((r) => r.reel.classList.add("win"));
      setTimeout(() => reelEls.forEach((r) => r.reel.classList.remove("win")), 2000);

      result.textContent = `WIN +${Helpers.formatMoney(payout)}`;
      result.className = "slot-result win-text";
      Notify.notify(`Slot win: +${Helpers.formatMoney(payout)}`, "win");
      if (payout >= bet * 10) Anim.confettiBurst();
    } else {
      result.textContent = `No match. Lost ${Helpers.formatMoney(bet)}`;
      result.className = "slot-result lose-text";
    }

    Wallet.recordResult(net);
    spinning = false;
    spinBtn.disabled = false;
  });

  container.appendChild(panel);
}

function evaluateSlots(symbols, bet) {
  const [a, b, c] = symbols;
  if (a === b && b === c) {
    return bet * getSymbolPayout(a);
  }
  if (a === b || b === c || a === c) {
    return bet; // breakeven-ish on two-match
  }
  return 0;
}

async function animateReel(reelObj, finalSymbol, duration) {
  const { reel, strip, symbol } = reelObj;
  reel.classList.add("spinning");

  const start = performance.now();
  const tickMs = 70;
  let lastTick = start;

  return new Promise((resolve) => {
    function frame(now) {
      const elapsed = now - start;

      if (now - lastTick > tickMs) {
        symbol.textContent = spinReel();
        lastTick = now;
      }

      if (elapsed < duration) {
        requestAnimationFrame(frame);
      } else {
        symbol.textContent = finalSymbol;
        reel.classList.remove("spinning");
        resolve();
      }
    }
    requestAnimationFrame(frame);
  });
}

window.Slots = { render: renderSlots };
