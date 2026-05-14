// games/roulette.js — European-style roulette (single zero) with simple bets.

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

// European wheel order, anti-clockwise from 0.
const WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

function getColor(n) {
  if (n === 0) return "green";
  return RED_NUMBERS.includes(n) ? "red" : "black";
}

const BET_TYPES = [
  { id: "red", label: "Red", payout: 2, match: (n) => getColor(n) === "red" },
  { id: "black", label: "Black", payout: 2, match: (n) => getColor(n) === "black" },
  { id: "green", label: "Green (0)", payout: 35, match: (n) => n === 0 },
  { id: "odd", label: "Odd", payout: 2, match: (n) => n !== 0 && n % 2 === 1 },
  { id: "even", label: "Even", payout: 2, match: (n) => n !== 0 && n % 2 === 0 },
  { id: "low", label: "1–18", payout: 2, match: (n) => n >= 1 && n <= 18 },
  { id: "high", label: "19–36", payout: 2, match: (n) => n >= 19 && n <= 36 },
  { id: "dozen1", label: "1st 12", payout: 3, match: (n) => n >= 1 && n <= 12 },
  { id: "dozen2", label: "2nd 12", payout: 3, match: (n) => n >= 13 && n <= 24 },
  { id: "dozen3", label: "3rd 12", payout: 3, match: (n) => n >= 25 && n <= 36 }
];

function renderRoulette(container) {
  Helpers.clearChildren(container);

  const panel = Helpers.el("div", { class: "panel" });
  panel.appendChild(Helpers.el("h2", { class: "panel-title" }, "🎡 Roulette"));

  const layout = Helpers.el("div", { class: "roulette-layout" });

  // Wheel
  const wheelWrap = Helpers.el("div", { class: "wheel-wrap" });
  wheelWrap.appendChild(Helpers.el("div", { class: "wheel-pointer" }));
  const wheel = buildWheel();
  wheelWrap.appendChild(wheel);
  const center = Helpers.el("div", { class: "wheel-center" }, "—");
  wheelWrap.appendChild(center);
  layout.appendChild(wheelWrap);

  // Controls
  const controls = Helpers.el("div", { class: "roulette-controls" });

  const result = Helpers.el("div", { class: "roulette-result muted" }, "Pick a bet, set amount, then spin.");
  controls.appendChild(result);

  const betGrid = Helpers.el("div", { class: "bet-grid" });
  let selectedBet = BET_TYPES[0];

  const chips = BET_TYPES.map((bet) => {
    const chip = Helpers.el("button", {
      class: "bet-chip" + (bet.id === "red" ? " color-red" : bet.id === "black" ? " color-black" : bet.id === "green" ? " color-green" : "")
    }, bet.label);

    chip.addEventListener("click", () => {
      selectedBet = bet;
      chips.forEach((c) => c.classList.remove("selected"));
      chip.classList.add("selected");
    });

    betGrid.appendChild(chip);
    return chip;
  });
  chips[0].classList.add("selected");
  controls.appendChild(betGrid);

  const betRow = Helpers.el("div", { class: "row", style: { justifyContent: "center" } });
  const betInput = Helpers.el("input", {
    type: "number",
    class: "bet-input",
    min: "1",
    value: "10"
  });
  const spinBtn = Helpers.el("button", { class: "btn" }, "SPIN");
  betRow.appendChild(Helpers.el("span", { class: "muted" }, "Bet:"));
  betRow.appendChild(betInput);
  betRow.appendChild(spinBtn);
  controls.appendChild(betRow);

  const payoutInfo = Helpers.el("div", { class: "muted", style: { fontSize: "12px", textAlign: "center" } },
    "Red/Black/Odd/Even/Low/High pay 2×. Dozens pay 3×. Green pays 35×.");
  controls.appendChild(payoutInfo);

  layout.appendChild(controls);
  panel.appendChild(layout);
  container.appendChild(panel);

  let spinning = false;
  let currentRotation = 0;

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
    result.textContent = "Spinning...";
    result.className = "roulette-result muted";

    Wallet.changeBalance(-bet);
    Wallet.recordGame("roulette");

    const winningNumber = RNG.randomInt(0, 36);
    const slotIndex = WHEEL_ORDER.indexOf(winningNumber);
    const sliceDeg = 360 / WHEEL_ORDER.length;
    const targetAngle = -slotIndex * sliceDeg;
    const fullSpins = 360 * (4 + RNG.randomInt(0, 2));
    currentRotation = fullSpins + targetAngle;

    wheel.style.transform = `rotate(${currentRotation}deg)`;

    await Helpers.sleep(4100);

    center.textContent = winningNumber;
    center.style.color = getColor(winningNumber) === "red"
      ? "#ff5577"
      : getColor(winningNumber) === "black"
      ? "#dddddd"
      : "#3ef39b";

    const won = selectedBet.match(winningNumber);
    const payout = won ? bet * selectedBet.payout : 0;
    const net = payout - bet;

    if (won) {
      Wallet.changeBalance(payout);
      result.innerHTML = `${winningNumber} ${getColor(winningNumber).toUpperCase()} — <span class="win-text">WIN +${Helpers.formatMoney(payout)}</span>`;
      result.className = "roulette-result";
      Notify.notify(`Roulette win: +${Helpers.formatMoney(payout)}`, "win");
      if (selectedBet.payout >= 10) Anim.confettiBurst();
    } else {
      result.innerHTML = `${winningNumber} ${getColor(winningNumber).toUpperCase()} — <span class="lose-text">Lost ${Helpers.formatMoney(bet)}</span>`;
      result.className = "roulette-result";
    }

    Wallet.recordResult(net);
    spinning = false;
    spinBtn.disabled = false;
  });
}

function buildWheel() {
  const wheel = Helpers.el("div", { class: "wheel" });
  const slices = WHEEL_ORDER.length;
  const sliceDeg = 360 / slices;

  // Build SVG-style gradient: conic gradient of colored slices.
  const stops = WHEEL_ORDER.map((n, i) => {
    const color = getColor(n);
    const fill = color === "red" ? "#b8002e" : color === "black" ? "#0e0e14" : "#1a8a4a";
    const start = (i * sliceDeg).toFixed(3);
    const end = ((i + 1) * sliceDeg).toFixed(3);
    return `${fill} ${start}deg ${end}deg`;
  }).join(", ");

  wheel.style.background = `conic-gradient(${stops})`;

  // Number labels around the rim.
  const labelLayer = Helpers.el("div", { style: { position: "absolute", inset: 0 } });
  WHEEL_ORDER.forEach((n, i) => {
    const rotation = i * sliceDeg + sliceDeg / 2;
    const label = Helpers.el("div", {
      style: {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `rotate(${rotation}deg) translate(0, -42%)`,
        transformOrigin: "0 0",
        color: "#fff",
        fontSize: "10px",
        fontWeight: "800",
        textShadow: "0 0 4px rgba(0,0,0,0.8)",
        pointerEvents: "none"
      }
    }, String(n));
    labelLayer.appendChild(label);
  });
  wheel.appendChild(labelLayer);

  return wheel;
}

window.Roulette = { render: renderRoulette };
