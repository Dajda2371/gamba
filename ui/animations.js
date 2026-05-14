// ui/animations.js — small visual effects (confetti, counter tween, shakes).

function tweenNumber(element, fromValue, toValue, duration = 600) {
  const start = performance.now();
  const delta = toValue - fromValue;

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const current = Math.round(fromValue + delta * eased);
    element.textContent = current.toLocaleString("en-US");
    if (t < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

function popElement(element) {
  element.classList.remove("balance-pop");
  void element.offsetWidth;
  element.classList.add("balance-pop");
}

function shakeElement(element) {
  element.classList.remove("shake");
  void element.offsetWidth;
  element.classList.add("shake");
}

function confettiBurst() {
  const colors = ["#ff3ea5", "#8a4dff", "#2ee9ff", "#3ef39b", "#ffd23f"];
  const count = 28;
  const container = document.body;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    const size = 6 + Math.random() * 6;
    const left = 20 + Math.random() * 60;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const drift = (Math.random() - 0.5) * 200;
    const duration = 1200 + Math.random() * 800;

    Object.assign(piece.style, {
      position: "fixed",
      top: "30%",
      left: left + "%",
      width: size + "px",
      height: size + "px",
      background: color,
      borderRadius: Math.random() > 0.5 ? "50%" : "2px",
      pointerEvents: "none",
      zIndex: 250,
      transform: "translate(0, 0)",
      transition: `transform ${duration}ms cubic-bezier(0.2, 0.7, 0.3, 1), opacity ${duration}ms ease-out`,
      opacity: "1"
    });

    container.appendChild(piece);

    requestAnimationFrame(() => {
      piece.style.transform = `translate(${drift}px, ${window.innerHeight * 0.7}px) rotate(${Math.random() * 720}deg)`;
      piece.style.opacity = "0";
    });

    setTimeout(() => piece.remove(), duration + 100);
  }
}

window.Anim = { tweenNumber, popElement, shakeElement, confettiBurst };
