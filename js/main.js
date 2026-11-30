// Entry point & UI state wiring
(function () {
  const loadingOverlay = document.getElementById("loading-overlay");
  const loadingText = document.getElementById("loading-text");
  const startOverlay = document.getElementById("start-overlay");
  const startBtn = document.getElementById("start-btn");
  const hud = document.getElementById("hud");
  const hudHint = document.getElementById("hud-hint");
  const backStreetBtn = document.getElementById("back-street-btn");
  const navButtons = document.querySelectorAll(".nav-pill[data-station]");
  const canvas = document.getElementById("webgl-canvas");

  function setStationUI(station) {
    navButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.station === station);
    });
    if (station === "home") {
      backStreetBtn.classList.add("hidden");
      hudHint.classList.remove("hidden");
    } else {
      backStreetBtn.classList.remove("hidden");
      hudHint.classList.add("hidden");
    }
  }

  const world = new window.CyberpunkRamenWorld(canvas, {
    onStationChange: setStationUI
  });

  // Smooth loading counter while textures & scene initialize
  let progress = 0;
  const timer = setInterval(() => {
    progress = Math.min(100, progress + Math.floor(Math.random() * 18) + 12);
    loadingText.textContent = `Cooking Your Ramen... ${progress}%`;
    if (progress >= 100) {
      clearInterval(timer);
      setTimeout(() => {
        loadingOverlay.classList.add("hidden");
        startOverlay.classList.remove("hidden");
      }, 220);
    }
  }, 60);

  startBtn.addEventListener("click", () => {
    startOverlay.classList.add("hidden");
    hud.classList.remove("hidden");
    hudHint.classList.remove("hidden");
    world.start();
  });

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      world.goToStation(btn.dataset.station);
    });
  });

  backStreetBtn.addEventListener("click", () => {
    world.goToStation("home");
  });
})();
