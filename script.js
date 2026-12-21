(() => {
  const app = document.getElementById("app");
  const bgPhotoLayer = document.getElementById("bgPhotoLayer");
  const risingLayer = document.getElementById("risingLayer");
  const heartIntroOverlay = document.getElementById("heartIntroOverlay");

  const stageWelcome = document.getElementById("stageWelcome");
  const stageGame = document.getElementById("stageGame");
  const stageLetter = document.getElementById("stageLetter");

  const heartRevealWrap = document.getElementById("heartRevealWrap");
  const openSurpriseBtn = document.getElementById("openSurpriseBtn");

  const gameCounter = document.getElementById("gameCounter");
  const gameArena = document.getElementById("gameArena");
  const targetHeart = document.getElementById("targetHeart");

  const envelopeScene = document.getElementById("envelopeScene");
  const envelopeCard = document.getElementById("envelopeCard");
  const waxSealBtn = document.getElementById("waxSealBtn");
  const restartBtn = document.getElementById("restartBtn");

  const TARGET_CATCHES = 5;
  let caughtCount = 0;
  let heartMoveTimer = null;
  let risingTimer = null;
  let isSealOpening = false;

  const RISING_SYMBOLS = [
    "💖", "💕", "💗", "🎈", "🎈", "✨", "⭐", "🌸", "🎀", "💝"
  ];

  function playHeartIntro() {
    if (!heartIntroOverlay) return;
    heartIntroOverlay.classList.remove("done");
    const shape = heartIntroOverlay.querySelector(".big-heart-shape");
    if (shape) {
      shape.style.animation = "none";
      void shape.offsetHeight;
      shape.style.animation = "";
    }
    window.setTimeout(() => {
      heartIntroOverlay.classList.add("done");
    }, 1150);
  }

  function spawnRisingItem() {
    if (!risingLayer) return;
    const item = document.createElement("span");
    item.className = "rising-item";
    item.textContent = RISING_SYMBOLS[Math.floor(Math.random() * RISING_SYMBOLS.length)];

    const leftPct = Math.random() * 94 + 3;
    const sizeRem = (Math.random() * 0.9 + 0.95).toFixed(2);
    const durSec = (Math.random() * 4.2 + 5.2).toFixed(2);
    const driftPx = `${Math.round((Math.random() - 0.5) * 90)}px`;
    const rotDeg = `${Math.round((Math.random() - 0.5) * 55)}deg`;

    item.style.left = `${leftPct}%`;
    item.style.fontSize = `${sizeRem}rem`;
    item.style.setProperty("--dur", `${durSec}s`);
    item.style.setProperty("--drift", driftPx);
    item.style.setProperty("--rot", rotDeg);

    risingLayer.appendChild(item);
    window.setTimeout(() => item.remove(), parseFloat(durSec) * 1000 + 200);
  }

  function startRisingParticles() {
    stopRisingParticles();
    for (let i = 0; i < 8; i += 1) {
      window.setTimeout(spawnRisingItem, i * 220);
    }
    risingTimer = window.setInterval(spawnRisingItem, 580);
  }

  function stopRisingParticles() {
    if (risingTimer) {
      clearInterval(risingTimer);
      risingTimer = null;
    }
  }

  function switchStage(nextStage) {
    [stageWelcome, stageGame, stageLetter].forEach((stage) => {
      stage.classList.toggle("active", stage === nextStage);
    });
  }

  function moveHeartRandomly() {
    if (!gameArena || !targetHeart) return;
    const pad = 38;
    const maxX = Math.max(pad, gameArena.clientWidth - pad);
    const maxY = Math.max(pad, gameArena.clientHeight - pad);
    const x = Math.random() * (maxX - pad) + pad;
    const y = Math.random() * (maxY - pad) + pad;
    targetHeart.style.left = `${x}px`;
    targetHeart.style.top = `${y}px`;
  }

  function startHeartGame() {
    caughtCount = 0;
    gameCounter.textContent = `Caught: 0/${TARGET_CATCHES}`;
    switchStage(stageGame);
    moveHeartRandomly();
    clearInterval(heartMoveTimer);
    heartMoveTimer = window.setInterval(moveHeartRandomly, 1050);
  }

  function showEnvelopeStage() {
    clearInterval(heartMoveTimer);
    isSealOpening = false;
    envelopeCard.classList.remove("opening");
    envelopeScene.classList.remove("revealed");
    waxSealBtn.classList.remove("cracking", "broken");

    switchStage(stageLetter);
    requestAnimationFrame(() => {
      envelopeCard.classList.add("show");
    });
  }

  function openSealAndLetter() {
    if (isSealOpening) return;
    isSealOpening = true;

    // 1. Background couple photo fades in with blur and stays until the end
    bgPhotoLayer.classList.add("visible");
    app.classList.add("letter-open-theme");

    // 2. 3 gold cracks draw across purple seal (Option B)
    waxSealBtn.classList.add("cracking");

    // 3. Seal splits into 3 large pieces & falls down
    window.setTimeout(() => {
      waxSealBtn.classList.add("broken");
      envelopeScene.classList.add("revealed");
    }, 560);

    // 4. Flap opens & letter sheet slides up to full view
    window.setTimeout(() => {
      envelopeCard.classList.add("opening");
    }, 920);
  }

  function resetExperience() {
    clearInterval(heartMoveTimer);
    isSealOpening = false;

    app.classList.remove("letter-open-theme");
    bgPhotoLayer.classList.remove("visible");

    envelopeCard.classList.remove("show", "opening");
    envelopeScene.classList.remove("revealed");
    waxSealBtn.classList.remove("cracking", "broken");

    heartRevealWrap.classList.remove("expanded");
    switchStage(stageWelcome);
    startRisingParticles();
    playHeartIntro();
  }

  function handleOpenSurprise(e) {
    e.preventDefault();
    e.stopPropagation();
    heartRevealWrap.classList.add("expanded");
    startHeartGame();
  }

  openSurpriseBtn.addEventListener("click", handleOpenSurprise);
  openSurpriseBtn.addEventListener("touchend", handleOpenSurprise, { passive: false });

  targetHeart.addEventListener("click", () => {
    caughtCount += 1;
    gameCounter.textContent = `Caught: ${Math.min(caughtCount, TARGET_CATCHES)}/${TARGET_CATCHES}`;

    if (caughtCount >= TARGET_CATCHES) {
      clearInterval(heartMoveTimer);
      window.setTimeout(showEnvelopeStage, 480);
    } else {
      moveHeartRandomly();
    }
  });

  waxSealBtn.addEventListener("click", openSealAndLetter);
  restartBtn.addEventListener("click", resetExperience);

  window.addEventListener("resize", () => {
    if (stageGame.classList.contains("active")) {
      moveHeartRandomly();
    }
  });

  // Init
  startRisingParticles();
  playHeartIntro();
})();
