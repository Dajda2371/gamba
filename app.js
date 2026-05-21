// app.js — bootstraps the casino: navigation, home screen, stats modal.

const games = {
  home: { render: renderHome },
  slots: Slots,
  roulette: Roulette,
  blackjack: Blackjack,
  crash: Crash
};

const GAME_META = [
  { id: "slots", title: "Slots", icon: "🎰", desc: "Spin three reels, match symbols, win big." },
  { id: "roulette", title: "Roulette", icon: "🎡", desc: "Bet on red, black, numbers, or dozens." },
  { id: "blackjack", title: "Blackjack", icon: "🃏", desc: "Beat the dealer to 21 without busting." },
  { id: "crash", title: "Crash", icon: "📈", desc: "Cash out before the multiplier crashes." }
];

document.addEventListener("DOMContentLoaded", () => {
  Wallet.renderBalance();
  attachNav();
  attachHeader();
  showGame("home");
});

function attachNav() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const game = btn.dataset.game; //hra kterou si uzivatel vybral
      showGame(game);
    });
  });
}

function attachHeader() {
  const resetBtn = document.getElementById("reset-btn");
  const statsBtn = document.getElementById("stats-btn");
  const modalRoot = document.getElementById("modal-root");
  const modalClose = document.getElementById("modal-close");

  resetBtn.addEventListener("click", () => {
    openModal(renderResetConfirm());
  });

  statsBtn.addEventListener("click", () => {
    openModal(renderStats());
  });

  modalClose.addEventListener("click", closeModal);
  modalRoot.addEventListener("click", (e) => {
    if (e.target === modalRoot) closeModal();
  });
}

function showGame(name) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.game === name);
  });

  const container = document.getElementById("game-container");
  const game = games[name];
  if (!game) {
    container.innerHTML = "<p>Unknown game.</p>";
    return;
  }
  game.render(container);
}

function renderHome(container) {
  Helpers.clearChildren(container);

  const hero = Helpers.el("div", { class: "home-hero" });
  hero.appendChild(Helpers.el("h2", {}, "Welcome to the Neon Casino"));
  hero.appendChild(Helpers.el("p", {},
    "Play fake-money casino classics in your browser. Your balance saves automatically. No registration, no real money — just neon."));
  container.appendChild(hero);

  const grid = Helpers.el("div", { class: "game-grid" });

  GAME_META.forEach((meta) => {
    const card = Helpers.el("div", { class: "game-card" });
    card.appendChild(Helpers.el("span", { class: "game-card-icon" }, meta.icon));
    card.appendChild(Helpers.el("div", { class: "game-card-title" }, meta.title));
    card.appendChild(Helpers.el("div", { class: "game-card-desc" }, meta.desc));
    card.addEventListener("click", () => showGame(meta.id));
    grid.appendChild(card);
  });

  container.appendChild(grid);

  const tip = Helpers.el("p", { class: "muted", style: { textAlign: "center", marginTop: "30px", fontSize: "13px" } },
    "Tip: tap “Stats” at the top to see how you’re doing. “Reset” gives you a fresh $1000.");
  container.appendChild(tip);
}

function openModal(content) {
  const root = document.getElementById("modal-root");
  const body = document.getElementById("modal-body");
  Helpers.clearChildren(body); //deklarovano v utils/helpers.js
  body.appendChild(content);
  root.classList.remove("hidden"); //ukaze to
}

function closeModal() {
  document.getElementById("modal-root").classList.add("hidden");
}

function renderStats() {
  const stats = Wallet.getStats();
  const wrap = Helpers.el("div");

  wrap.appendChild(Helpers.el("h2", { style: { marginTop: 0, letterSpacing: "3px" } }, "STATISTICS"));

  const totalRounds = stats.totalSpins || 0;
  const winRate = totalRounds > 0 ? Math.round((stats.totalWins / totalRounds) * 100) : 0;

  const grid = Helpers.el("div", { class: "stats-grid" });
  grid.appendChild(tile("Total Rounds", totalRounds));
  grid.appendChild(tile("Wins", stats.totalWins));
  grid.appendChild(tile("Losses", stats.totalLosses));
  grid.appendChild(tile("Win Rate", winRate + "%"));
  grid.appendChild(tile("Biggest Win", Helpers.formatMoney(stats.biggestWin)));
  grid.appendChild(tile("Biggest Loss", Helpers.formatMoney(stats.biggestLoss)));
  wrap.appendChild(grid);

  wrap.appendChild(Helpers.el("h3", { style: { marginTop: "20px", letterSpacing: "2px" } }, "Rounds per game"));
  const perGame = Helpers.el("div", { class: "stats-grid" });
  Object.entries(stats.gamesPlayed).forEach(([name, count]) => {
    perGame.appendChild(tile(name, count));
  });
  wrap.appendChild(perGame);

  return wrap;
}

function tile(label, value) {
  const t = Helpers.el("div", { class: "stat-tile" });
  t.appendChild(Helpers.el("div", { class: "stat-label" }, label));
  t.appendChild(Helpers.el("div", { class: "stat-value" }, String(value)));
  return t;
}

function renderResetConfirm() {
  const wrap = Helpers.el("div");
  wrap.appendChild(Helpers.el("h2", { style: { marginTop: 0 } }, "Reset balance?"));
  wrap.appendChild(Helpers.el("p", { class: "muted" },
    "This will wipe your balance and statistics, then give you a fresh $1000."));
  const row = Helpers.el("div", { class: "row", style: { justifyContent: "flex-end", marginTop: "16px" } });

  const cancel = Helpers.el("button", { class: "btn btn-secondary" }, "Cancel");
  const confirm = Helpers.el("button", { class: "btn btn-danger" }, "Reset");

  cancel.addEventListener("click", closeModal);
  confirm.addEventListener("click", () => {
    Wallet.resetAll();
    closeModal();
    showGame("home");
    Notify.notify("Balance reset to $1000.", "info");
  });

  row.appendChild(cancel);
  row.appendChild(confirm);
  wrap.appendChild(row);
  return wrap;
}
