// ui/wallet.js — central wallet + stats manager backed by Storage.

const data = Storage.loadData();

function getBalance() {
  return data.balance;
}

function getStats() {
  return data.stats;
}

function setBalance(value) {
  const balanceEl = document.getElementById("balance");
  const prev = data.balance;
  data.balance = Math.max(0, Math.floor(value));
  Storage.saveData(data);

  if (balanceEl) {
    Anim.tweenNumber(balanceEl, prev, data.balance, 500);
    Anim.popElement(balanceEl);
  }
}

function changeBalance(delta) {
  setBalance(data.balance + delta);
}

function canAfford(bet) {
  return bet > 0 && bet <= data.balance;
}

function renderBalance() {
  const balanceEl = document.getElementById("balance");
  if (balanceEl) balanceEl.textContent = data.balance.toLocaleString("en-US");
}

function recordGame(gameName) {
  if (data.stats.gamesPlayed[gameName] != null) {
    data.stats.gamesPlayed[gameName]++;
  }
  data.stats.totalSpins++;
}

function recordResult(net) {
  if (net > 0) {
    data.stats.totalWins++;
    if (net > data.stats.biggestWin) data.stats.biggestWin = net;
  } else if (net < 0) {
    data.stats.totalLosses++;
    if (-net > data.stats.biggestLoss) data.stats.biggestLoss = -net;
  }
  Storage.saveData(data);
}

function resetAll() {
  const fresh = Storage.resetData();
  Object.assign(data, fresh);
  renderBalance();
}

window.Wallet = {
  getBalance,
  setBalance,
  changeBalance,
  canAfford,
  renderBalance,
  getStats,
  recordGame,
  recordResult,
  resetAll
};
