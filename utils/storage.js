// utils/storage.js — LocalStorage persistence for balance + stats.

const STORAGE_KEY = "casinoData";

const DEFAULT_DATA = {
  balance: 1000,
  stats: {
    totalSpins: 0,
    totalWins: 0,
    totalLosses: 0,
    biggestWin: 0,
    biggestLoss: 0,
    gamesPlayed: {
      slots: 0,
      roulette: 0,
      blackjack: 0,
      crash: 0
    }
  }
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw);
    return mergeDefaults(parsed);
  } catch (e) {
    console.warn("Failed to load casino data, resetting.", e);
    return cloneDefault();
  }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("Failed to save casino data.", e);
  }
}

function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  return cloneDefault();
}

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function mergeDefaults(parsed) {
  const base = cloneDefault();
  if (typeof parsed.balance === "number") base.balance = parsed.balance;
  if (parsed.stats && typeof parsed.stats === "object") {
    Object.assign(base.stats, parsed.stats);
    if (parsed.stats.gamesPlayed) {
      Object.assign(base.stats.gamesPlayed, parsed.stats.gamesPlayed);
    }
  }
  return base;
}

window.Storage = { loadData, saveData, resetData };
