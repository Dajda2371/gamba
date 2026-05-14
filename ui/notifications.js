// ui/notifications.js — toast notifications for wins, losses, and info.

function notify(message, type = "info", duration = 2500) {
  const root = document.getElementById("notifications");
  if (!root) return;

  const node = document.createElement("div");
  node.className = "notification " + type;
  node.textContent = message;
  root.appendChild(node);

  setTimeout(() => {
    node.classList.add("removing");
    setTimeout(() => node.remove(), 320);
  }, duration);
}

window.Notify = { notify };
