// games/crash.js — multiplier-growth crash game with cashout.

const crashHistory = [];

function generateCrashPoint() {
  // House edge ~3%. Distribution: 97% of the time we sample a multiplier
  // from a heavy-tailed curve, otherwise instant crash at 1.00x.
  if (Math.random() < 0.03) return 1.00;
  const r = Math.random();
  return Math.max(1.01, (1 / (1 - r)) * 0.97);
}

function renderCrash(container) {
  Helpers.clearChildren(container);

  const panel = Helpers.el("div", { class: "panel crash" });
  panel.appendChild(Helpers.el("h2", { class: "panel-title" }, "📈 Crash"));

  const display = Helpers.el("div", { class: "crash-display" });
  const multiplierEl = Helpers.el("div", { class: "crash-multiplier" }, "1.00×");
  const status = Helpers.el("div", { class: "crash-status" }, "Ready to launch");

  // Curve canvas
  const canvas = Helpers.el("canvas", { class: "crash-line" });
  display.appendChild(canvas);
  display.appendChild(multiplierEl);
  display.appendChild(status);
  panel.appendChild(display);

  const historyRow = Helpers.el("div", { class: "crash-history" });
  renderHistory(historyRow);
  panel.appendChild(historyRow);

  const controls = Helpers.el("div", { class: "row", style: { justifyContent: "center", marginTop: "16px" } });
  const betInput = Helpers.el("input", {
    type: "number",
    class: "bet-input",
    min: "1",
    value: "20"
  });
  const launchBtn = Helpers.el("button", { class: "btn" }, "Launch");
  const cashoutBtn = Helpers.el("button", { class: "btn btn-cyan" }, "Cash Out");
  cashoutBtn.disabled = true;

  const targetLabel = Helpers.el("span", { class: "muted" }, "Auto-cashout:");
  const targetInput = Helpers.el("input", {
    type: "number",
    class: "bet-input",
    min: "1.01",
    step: "0.1",
    value: "2.00"
  });

  controls.appendChild(Helpers.el("span", { class: "muted" }, "Bet:"));
  controls.appendChild(betInput);
  controls.appendChild(targetLabel);
  controls.appendChild(targetInput);
  controls.appendChild(launchBtn);
  controls.appendChild(cashoutBtn);
  panel.appendChild(controls);

  container.appendChild(panel);

  // Canvas sizing
  function fitCanvas() {
    const rect = display.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }
  fitCanvas();
  window.addEventListener("resize", fitCanvas);

  let running = false;
  let multiplier = 1;
  let crashPoint = 0;
  let bet = 0;
  let cashedOut = false;
  let startTime = 0;
  let points = [];
  let rafId = null;

  function reset() {
    multiplier = 1;
    multiplierEl.textContent = "1.00×";
    multiplierEl.className = "crash-multiplier";
    points = [];
    drawCurve();
    status.textContent = "Ready to launch";
  }

  function setColorClass(m) {
    multiplierEl.className = "crash-multiplier";
    if (m >= 5) multiplierEl.classList.add("danger");
    else if (m >= 2) multiplierEl.classList.add("warn");
  }

  function drawCurve() {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (points.length < 2) return;

    const padding = 12;
    const w = canvas.width - padding * 2;
    const h = canvas.height - padding * 2;

    const maxX = Math.max(...points.map((p) => p.t), 1);
    const maxY = Math.max(...points.map((p) => p.m), 1.5);

    ctx.beginPath();
    points.forEach((p, i) => {
      const x = padding + (p.t / maxX) * w;
      const y = padding + h - ((p.m - 1) / (maxY - 1)) * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, "#2ee9ff");
    gradient.addColorStop(0.5, "#8a4dff");
    gradient.addColorStop(1, "#ff3ea5");

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.shadowColor = "rgba(138, 77, 255, 0.5)";
    ctx.shadowBlur = 12;
    ctx.stroke();
  }

  function tick(now) {
    if (!running) return;
    const elapsed = (now - startTime) / 1000;

    // Exponential growth: multiplier = e^(0.07 * t) approximately.
    multiplier = Math.pow(Math.E, 0.075 * elapsed);
    points.push({ t: elapsed, m: multiplier });

    multiplierEl.textContent = multiplier.toFixed(2) + "×";
    setColorClass(multiplier);
    drawCurve();

    const target = Number(targetInput.value || 0);
    if (!cashedOut && target >= 1.01 && multiplier >= target) {
      cashout(true);
    }

    if (multiplier >= crashPoint) {
      crash();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function launch() {
    if (running) return;
    bet = Math.floor(Number(betInput.value || 0));

    if (!Wallet.canAfford(bet)) {
      Notify.notify("Not enough balance.", "lose");
      Anim.shakeElement(panel);
      return;
    }

    Wallet.changeBalance(-bet);
    Wallet.recordGame("crash");

    crashPoint = generateCrashPoint();
    running = true;
    cashedOut = false;
    points = [{ t: 0, m: 1 }];
    startTime = performance.now();
    status.textContent = "In flight — cash out anytime!";
    launchBtn.disabled = true;
    cashoutBtn.disabled = false;
    betInput.disabled = true;
    rafId = requestAnimationFrame(tick);
  }

  function cashout(auto = false) {
    if (!running || cashedOut) return;
    cashedOut = true;
    const payout = Math.floor(bet * multiplier);
    Wallet.changeBalance(payout);
    const net = payout - bet;
    Wallet.recordResult(net);
    cashoutBtn.disabled = true;
    status.textContent = (auto ? "Auto-cashed out at " : "Cashed out at ") + multiplier.toFixed(2) + "× — +" + Helpers.formatMoney(net);
    Notify.notify(`Cashed out: +${Helpers.formatMoney(net)} at ${multiplier.toFixed(2)}×`, "win");
    if (multiplier >= 5) Anim.confettiBurst();
  }

  function crash() {
    running = false;
    cancelAnimationFrame(rafId);
    multiplierEl.classList.add("crashed");
    multiplierEl.textContent = "💥 " + multiplier.toFixed(2) + "×";
    status.textContent = "Crashed at " + multiplier.toFixed(2) + "×";

    if (!cashedOut) {
      Wallet.recordResult(-bet);
      Notify.notify(`Crashed at ${multiplier.toFixed(2)}×. Lost ${Helpers.formatMoney(bet)}`, "lose");
      Anim.shakeElement(display);
    }

    crashHistory.unshift(multiplier);
    if (crashHistory.length > 10) crashHistory.pop();
    renderHistory(historyRow);

    launchBtn.disabled = false;
    cashoutBtn.disabled = true;
    betInput.disabled = false;

    setTimeout(reset, 1500);
  }

  launchBtn.addEventListener("click", launch);
  cashoutBtn.addEventListener("click", () => cashout(false));
}

function renderHistory(row) {
  Helpers.clearChildren(row);
  if (crashHistory.length === 0) {
    row.appendChild(Helpers.el("span", { class: "muted", style: { fontSize: "12px" } }, "No rounds yet"));
    return;
  }
  crashHistory.forEach((m) => {
    const cls = m < 1.5 ? "low" : m < 3 ? "mid" : "high";
    row.appendChild(Helpers.el("span", { class: "crash-history-chip " + cls }, m.toFixed(2) + "×"));
  });
}

window.Crash = { render: renderCrash };
