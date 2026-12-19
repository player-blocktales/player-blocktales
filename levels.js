const ART_L = {
  instPromptBg: "Untitled18_20261217212054.png",
  levelInstBg: "Untitled25_20261219153522.png",
  page1: "Untitled25_20261219161729.png",
  nextBtn: "Untitled25_20261219161735.png",
  nextHover: "Untitled25_20261219161742.png",
  page2: "Untitled25_20261219161751.png",
  okBtn: "Untitled25_20261219161826.png",
  okHover: "Untitled25_20261219161831.png",
  backBtn: "Untitled25_20261219161842.png",
  backHover: "Untitled25_20261219161846.png",

  livesLabel: "Untitled20_20261218145741.png",
  num3: "Untitled20_20261218145923.png",
  num2: "Untitled20_20261218150111.png",
  num1: "Untitled20_20261218150128.png",

  gameOverBg: "Untitled21_20261218151639.png",
  gameOverLogo: "Untitled21_20261218151632.png",
  tryAgainBtn: "Untitled19_20261218145123.png",
  tryAgainHover: "Untitled19_20261218145134.png",

  l1Bg: "Untitled25_20261219164326.png",
  bobbyNormal: "Untitled23_20261219145744.png",
  bobbyOpen: "Untitled23_20261219145737.png",
  bobbyDrool: "Untitled23_20261219145732.png",
  bobbyGross: "Untitled23_20261219145726.png",
  bobbyWin: "Untitled23_20261219145722.png",

  bubbleHungry: "Untitled24_20261219150409.png",
  bubbleBattery: "Untitled24_20261219150533.png",
  bubbleVeggie: "Untitled24_20261219150639.png",
  bubbleSus: "Untitled24_20261219150725.png",

  burger: "Untitled25_20261219162940.png",
  pizza: "Untitled25_20261219163553.png",
  donut: "Untitled25_20261219163834.png",
  fries: "Untitled25_20261219164111.png",
  broccoli: "Untitled24_20261219151906.png",
  carrot: "Untitled24_20261219152509.png",
  battery: "Untitled24_20261219152914.png",
  bomb: "Untitled24_20261219153317.png",
  amogus: "amoungus.jpeg",

  boomVideo: "Screen recording 2026-12-16 2.50.01 PM.webm",
  bombFuseSfx: "bomb-fuse.mp3",
  vineBoomSfx: "vine-boom.mp3",
  gameOverSfx: "metal-pipe-vine-boom.mp3"
};

(function injectLevelStyles() {
  if (document.getElementById("levels-custom-styles")) return;
  const st = document.createElement("style");
  st.id = "levels-custom-styles";
  st.textContent = `
    @keyframes lifeSpinOut {
      0% { transform: rotate(0deg) scale(1); opacity: 1; }
      100% { transform: rotate(360deg) scale(0.2); opacity: 0; }
    }
    @keyframes lifeSpinIn {
      0% { transform: rotate(-540deg) scale(0.2); opacity: 0; }
      100% { transform: rotate(0deg) scale(1); opacity: 1; }
    }
    @keyframes goLogoSpinFadeIn {
      0% { transform: rotate(-720deg) scale(0.35); opacity: 0; }
      100% { transform: rotate(0deg) scale(1); opacity: 1; }
    }
    @keyframes simpleFadeIn {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }
    .life-spin-out { animation: lifeSpinOut 0.2s linear forwards; }
    .life-spin-in { animation: lifeSpinIn 0.5s cubic-bezier(.22,1,.36,1) forwards; }
    .go-logo-anim { animation: goLogoSpinFadeIn 1s cubic-bezier(.22,1,.36,1) forwards; }
    .try-again-fade { animation: simpleFadeIn 0.8s ease forwards; }
  `;
  document.head.appendChild(st);
})();

let instructionsEnabled = false;
let lives = 3;
let activeKeyHandler = null;
let activeKeyUpHandler = null;
let activeLoopId = null;
let activeBombFuseAudio = null;
let activeCleanups = [];

function stopBombFuse() {
  if (activeBombFuseAudio) {
    activeBombFuseAudio.pause();
    activeBombFuseAudio.currentTime = 0;
    activeBombFuseAudio = null;
  }
}

function setLevelKeyHandlers(downFn, upFn) {
  if (activeKeyHandler) {
    document.removeEventListener("keydown", activeKeyHandler);
    activeKeyHandler = null;
  }
  if (activeKeyUpHandler) {
    document.removeEventListener("keyup", activeKeyUpHandler);
    activeKeyUpHandler = null;
  }
  if (downFn) {
    activeKeyHandler = function(e) {
      if (typeof locked !== "undefined" && locked) return;
      downFn(e);
    };
    document.addEventListener("keydown", activeKeyHandler);
  }
  if (upFn) {
    activeKeyUpHandler = function(e) {
      upFn(e);
    };
    document.addEventListener("keyup", activeKeyUpHandler);
  }
}

function stopActiveLoop() {
  if (activeLoopId) {
    cancelAnimationFrame(activeLoopId);
    activeLoopId = null;
  }
}

function removeInstBackBtn() {
  const oldBtn = document.getElementById("inst-back-btn");
  if (oldBtn) oldBtn.remove();
}

function clearLevelView() {
  stopActiveLoop();
  stopBombFuse();
  setLevelKeyHandlers(null, null);
  removeInstBackBtn();
  while (activeCleanups.length > 0) {
    const fn = activeCleanups.pop();
    if (typeof fn === "function") fn();
  }
  if (typeof clearView === "function") {
    clearView();
  } else {
    scr.innerHTML = "";
  }
}

// Re-bind the Play button reliably every time the menu opens!
function bindPlayButtonHook() {
  const playSlot = document.getElementById("slot-play");
  if (playSlot) {
    playSlot.onclick = function() {
      if (typeof popSound === "function") popSound();
      lives = 3;
      showInstructionsPrompt();
    };
  }
}

if (typeof showMenu === "function") {
  const origShowMenu = showMenu;
  showMenu = function(fade) {
    origShowMenu(fade);
    bindPlayButtonHook();
  };
}
bindPlayButtonHook();

function mountLivesHUD() {
  const hud = document.createElement("div");
  hud.id = "custom-lives-hud";
  hud.style.cssText = "position:absolute;bottom:8px;left:10px;display:flex;align-items:center;gap:4px;z-index:65;pointer-events:none;";

  const labelImg = document.createElement("img");
  labelImg.src = ART_L.livesLabel;
  labelImg.style.cssText = "height:44px;width:auto;object-fit:contain;";
  hud.appendChild(labelImg);

  const numImg = document.createElement("img");
  numImg.id = "custom-lives-num";
  numImg.src = lives === 3 ? ART_L.num3 : (lives === 2 ? ART_L.num2 : ART_L.num1);
  numImg.style.cssText = "height:48px;width:48px;object-fit:contain;transform-origin:center center;";
  hud.appendChild(numImg);

  scr.appendChild(hud);
}

function animateLifeDrop(newLives) {
  const numImg = document.getElementById("custom-lives-num");
  if (!numImg) return;
  const nextSrc = newLives === 2 ? ART_L.num2 : ART_L.num1;
  numImg.classList.remove("life-spin-in", "life-spin-out");
  void numImg.offsetWidth;
  numImg.classList.add("life-spin-out");

  setTimeout(function() {
    if (!document.getElementById("custom-lives-num")) return;
    numImg.src = nextSrc;
    numImg.classList.remove("life-spin-out");
    void numImg.offsetWidth;
    numImg.classList.add("life-spin-in");
  }, 200);
}

function makeOriginalSpotOverlayBtn(normalSrc, hoverSrc, onClickFn, fallbackZone) {
  const layer = document.createElement("img");
  layer.src = normalSrc;
  layer.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:25;";
  scr.appendChild(layer);

  const hitCanvas = document.createElement("canvas");
  const hCtx = hitCanvas.getContext("2d", { willReadFrequently: true });
  let pixelReady = false;

  const probe = new Image();
  probe.crossOrigin = "anonymous";
  probe.onload = function() {
    try {
      hitCanvas.width = probe.naturalWidth || 740;
      hitCanvas.height = probe.naturalHeight || 560;
      hCtx.drawImage(probe, 0, 0, hitCanvas.width, hitCanvas.height);
      hCtx.getImageData(0, 0, 1, 1);
      pixelReady = true;
    } catch (err) {
      pixelReady = false;
    }
  };
  probe.src = normalSrc;

  let isOver = false;
  function checkHit(e) {
    const rect = scr.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    if (rx < 0 || rx > 1 || ry < 0 || ry > 1) return false;

    if (pixelReady && hitCanvas.width > 0) {
      try {
        const px = Math.floor(rx * hitCanvas.width);
        const py = Math.floor(ry * hitCanvas.height);
        return hCtx.getImageData(px, py, 1, 1).data[3] > 20;
      } catch (err) {
        pixelReady = false;
      }
    }

    if (fallbackZone) {
      return rx >= fallbackZone.x1 && rx <= fallbackZone.x2 && ry >= fallbackZone.y1 && ry <= fallbackZone.y2;
    }
    return false;
  }

  function onMove(e) {
    const hit = checkHit(e);
    if (hit && !isOver) {
      isOver = true;
      layer.src = hoverSrc;
      scr.style.cursor = "pointer";
    } else if (!hit && isOver) {
      isOver = false;
      layer.src = normalSrc;
      scr.style.cursor = "auto";
    }
  }

  function onClick(e) {
    if (checkHit(e)) {
      cleanup();
      if (typeof popSound === "function") popSound();
      onClickFn();
    }
  }

  function cleanup() {
    scr.removeEventListener("mousemove", onMove);
    scr.removeEventListener("click", onClick);
    scr.style.cursor = "auto";
  }

  scr.addEventListener("mousemove", onMove);
  scr.addEventListener("click", onClick);
  activeCleanups.push(cleanup);
  return layer;
}

function showInstructionsPrompt() {
  renderYesNoScreen(
    "Do you want instructions?",
    function onYes() {
      showConfirmScreen(
        "Are you sure? you will be given instructions before each level.",
        function onConfirmYes() {
          instructionsEnabled = true;
          startLevel1();
        },
        function onConfirmNo() {
          showInstructionsPrompt();
        }
      );
    },
    function onNo() {
      showConfirmScreen(
        "Are you sure?",
        function onConfirmYes() {
          instructionsEnabled = false;
          startLevel1();
        },
        function onConfirmNo() {
          showInstructionsPrompt();
        }
      );
    }
  );
}

function showConfirmScreen(questionText, onYes, onNo) {
  renderYesNoScreen(questionText, onYes, onNo);
}

function renderYesNoScreen(promptText, onYes, onNo) {
  clearLevelView();

  scr.style.backgroundImage = "url('" + ART_L.instPromptBg + "')";
  scr.style.backgroundSize = "100% 100%";
  scr.style.backgroundPosition = "center";
  scr.style.backgroundRepeat = "no-repeat";

  const wrap = document.createElement("div");
  wrap.style.cssText = "width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:16px;box-sizing:border-box;";

  const title = document.createElement("div");
  title.innerText = promptText;
  title.style.cssText = "font-size:28px;font-weight:bold;color:#000000;margin-bottom:24px;line-height:1.35;max-width:560px;text-shadow:2px 2px 4px rgba(0,0,0,0.35), 0 0 8px rgba(255,255,255,0.9);";
  wrap.appendChild(title);

  const row = document.createElement("div");
  row.style.cssText = "display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:bold;height:64px;";

  const yesBox = document.createElement("div");
  yesBox.style.cssText = "width:130px;display:flex;justify-content:flex-end;align-items:center;padding-right:16px;";
  const yesSpan = document.createElement("span");
  yesSpan.innerText = "Y";
  yesSpan.style.cssText = "color:#000000;cursor:pointer;display:inline-block;transition:transform 0.12s ease,color 0.12s ease;text-shadow:2px 2px 4px rgba(0,0,0,0.35);";

  yesSpan.onmouseenter = function() {
    yesSpan.innerText = "yes";
    yesSpan.style.color = "#1a75ff";
    yesSpan.style.transform = "scale(1.18) translateX(-8px)";
    yesSpan.style.textShadow = "-2px -2px 0 #fff, 2px -2px 0 #fff, -2px 2px 0 #fff, 2px 2px 0 #fff, 0 0 6px #fff";
  };
  yesSpan.onmouseleave = function() {
    yesSpan.innerText = "Y";
    yesSpan.style.color = "#000000";
    yesSpan.style.transform = "scale(1) translateX(0)";
    yesSpan.style.textShadow = "2px 2px 4px rgba(0,0,0,0.35)";
  };
  yesSpan.onclick = function() {
    if (typeof popSound === "function") popSound();
    onYes();
  };
  yesBox.appendChild(yesSpan);

  const slash = document.createElement("span");
  slash.innerText = "/";
  slash.style.cssText = "color:#000000;pointer-events:none;text-shadow:2px 2px 4px rgba(0,0,0,0.35);";

  const noBox = document.createElement("div");
  noBox.style.cssText = "width:130px;display:flex;justify-content:flex-start;align-items:center;padding-left:16px;";
  const noSpan = document.createElement("span");
  noSpan.innerText = "N";
  noSpan.style.cssText = "color:#000000;cursor:pointer;display:inline-block;transition:transform 0.12s ease,color 0.12s ease;text-shadow:2px 2px 4px rgba(0,0,0,0.35);";

  noSpan.onmouseenter = function() {
    noSpan.innerText = "no";
    noSpan.style.color = "#1a75ff";
    noSpan.style.transform = "scale(1.18) translateX(8px)";
    noSpan.style.textShadow = "-2px -2px 0 #fff, 2px -2px 0 #fff, -2px 2px 0 #fff, 2px 2px 0 #fff, 0 0 6px #fff";
  };
  noSpan.onmouseleave = function() {
    noSpan.innerText = "N";
    noSpan.style.color = "#000000";
    noSpan.style.transform = "scale(1) translateX(0)";
    noSpan.style.textShadow = "2px 2px 4px rgba(0,0,0,0.35)";
  };
  noSpan.onclick = function() {
    if (typeof popSound === "function") popSound();
    onNo();
  };
  noBox.appendChild(noSpan);

  row.appendChild(yesBox);
  row.appendChild(slash);
  row.appendChild(noBox);
  wrap.appendChild(row);
  scr.appendChild(wrap);

  const gameWin = document.getElementById("game-window");
  const backBtn = document.createElement("button");
  backBtn.id = "inst-back-btn";
  backBtn.className = "paint-btn";
  backBtn.innerText = "BACK TO MENU";
  backBtn.style.cssText = "position:absolute;bottom:28px;left:32px;margin:0;padding:11px 22px;font-size:18px;z-index:999;";
  backBtn.onclick = function() {
    if (typeof popSound === "function") popSound();
    clearLevelView();
    showMenu(false);
  };
  gameWin.appendChild(backBtn);

  setLevelKeyHandlers(function(e) {
    const k = e.key.toLowerCase();
    if (k === "y") {
      if (typeof popSound === "function") popSound();
      onYes();
    } else if (k === "n") {
      if (typeof popSound === "function") popSound();
      onNo();
    }
  }, null);
}

function showGameOver() {
  clearLevelView();

  new Audio(ART_L.gameOverSfx).play().catch(function() {});

  scr.style.backgroundImage = "url('" + ART_L.gameOverBg + "')";
  scr.style.backgroundSize = "100% 100%";
  scr.style.backgroundPosition = "center";
  scr.style.backgroundRepeat = "no-repeat";

  const logoImg = document.createElement("img");
  logoImg.src = ART_L.gameOverLogo;
  logoImg.className = "go-logo-anim";
  logoImg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:20;";
  scr.appendChild(logoImg);

  const tryTimer = setTimeout(function() {
    if (!scr.contains(logoImg)) return;
    const tryLayer = makeOriginalSpotOverlayBtn(
      ART_L.tryAgainBtn,
      ART_L.tryAgainHover,
      function() {
        lives = 3;
        clearLevelView();
        showMenu(true);
      },
      { x1: 0.2, x2: 0.8, y1: 0.55, y2: 0.92 }
    );
    tryLayer.style.opacity = "0";
    tryLayer.classList.add("try-again-fade");
  }, 3000);

  activeCleanups.push(function() { clearTimeout(tryTimer); });
}

function startLevel1() {
  if (instructionsEnabled) {
    showLevel1Page1();
  } else {
    runLevel1Game();
  }
}

function showLevel1Page1() {
  clearLevelView();
  scr.style.backgroundImage = "url('" + ART_L.levelInstBg + "')";
  scr.style.backgroundSize = "100% 100%";

  const p1 = document.createElement("img");
  p1.src = ART_L.page1;
  p1.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:10;";
  scr.appendChild(p1);

  makeOriginalSpotOverlayBtn(
    ART_L.nextBtn,
    ART_L.nextHover,
    function() { showLevel1Page2(); },
    { x1: 0.65, x2: 0.98, y1: 0.72, y2: 0.98 }
  );
}

function showLevel1Page2() {
  clearLevelView();
  scr.style.backgroundImage = "url('" + ART_L.levelInstBg + "')";
  scr.style.backgroundSize = "100% 100%";

  const p2 = document.createElement("img");
  p2.src = ART_L.page2;
  p2.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:10;";
  scr.appendChild(p2);

  makeOriginalSpotOverlayBtn(
    ART_L.backBtn,
    ART_L.backHover,
    function() { showLevel1Page1(); },
    { x1: 0.02, x2: 0.35, y1: 0.72, y2: 0.98 }
  );

  makeOriginalSpotOverlayBtn(
    ART_L.okBtn,
    ART_L.okHover,
    function() { runLevel1Game(); },
    { x1: 0.65, x2: 0.98, y1: 0.72, y2: 0.98 }
  );
}

function runLevel1Game() {
  clearLevelView();
  scr.style.backgroundImage = "url('" + ART_L.l1Bg + "')";
  scr.style.backgroundSize = "100% 100%";

  const counterHud = document.createElement("div");
  counterHud.style.cssText = "position:absolute;top:12px;left:16px;font-size:28px;font-weight:bold;color:#000000;text-shadow:2px 2px 4px rgba(0,0,0,0.45), 0 0 6px #ffffff;z-index:65;pointer-events:none;";
  counterHud.innerText = "0 / 15";
  scr.appendChild(counterHud);

  mountLivesHUD();

  const bubbleImg = document.createElement("img");
  bubbleImg.style.cssText = "position:absolute;width:175px;height:115px;object-fit:contain;pointer-events:none;z-index:45;display:none;";
  scr.appendChild(bubbleImg);

  const bobbyEl = document.createElement("img");
  bobbyEl.src = ART_L.bobbyNormal;
  bobbyEl.style.cssText = "position:absolute;bottom:8px;width:96px;height:126px;object-fit:contain;pointer-events:none;z-index:40;transform:translateX(-50%);";
  scr.appendChild(bobbyEl);

  const itemsLayer = document.createElement("div");
  itemsLayer.style.cssText = "position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:30;";
  scr.appendChild(itemsLayer);

  const W = scr.clientWidth || 684;
  const H = scr.clientHeight || 488;
  let bobbyX = W / 2;
  const bobbyY = H - 70;
  const moveSpeed = 6.8;

  let leftHeld = false;
  let rightHeld = false;
  let fedCount = 0;
  let lastFedTime = performance.now();
  let grossUntil = 0;
  let activeBubbleType = "";
  let bubbleUntil = 0;
  let items = [];
  let finished = false;
  let lastBombTime = performance.now();
  let nextFoodDelay = 820;
  let lastFoodSpawn = performance.now();

  function triggerBubble(src, durationMs, type) {
    bubbleImg.src = src;
    bubbleImg.style.display = "block";
    activeBubbleType = type;
    bubbleUntil = performance.now() + durationMs;
  }

  function updateBombFuseLoop() {
    const bombOnScreen = items.some(function(it) { return it.kind === "bomb"; });
    if (bombOnScreen) {
      if (!activeBombFuseAudio) {
        activeBombFuseAudio = new Audio(ART_L.bombFuseSfx);
        activeBombFuseAudio.loop = true;
        activeBombFuseAudio.play().catch(function() {});
      }
    } else {
      stopBombFuse();
    }
  }

  function playBombExplosionOnBobby() {
    const vid = document.createElement("video");
    vid.src = encodeURIComponent(ART_L.boomVideo);
    vid.playsInline = true;
    const cvs = document.createElement("canvas");
    cvs.width = 140;
    cvs.height = 140;
    cvs.style.cssText = "position:absolute;bottom:4px;left:" + bobbyX + "px;transform:translateX(-50%);width:140px;height:140px;z-index:55;pointer-events:none;";
    scr.appendChild(cvs);
    const c2d = cvs.getContext("2d", { willReadFrequently: true });
    let running = true;

    function drawBoom() {
      if (!running) return;
      if (vid.readyState >= 2) {
        c2d.drawImage(vid, 0, 0, 140, 140);
        const frame = c2d.getImageData(0, 0, 140, 140);
        const d = frame.data;
        for (let p = 0; p < d.length; p += 4) {
          if (d[p + 1] > 110 && d[p + 1] > d[p] * 1.35 && d[p + 1] > d[p + 2] * 1.35) {
            d[p + 3] = 0;
          }
        }
        c2d.putImageData(frame, 0, 0);
      }
      requestAnimationFrame(drawBoom);
    }

    function stopBoom() {
      running = false;
      if (cvs.parentNode) cvs.remove();
    }

    vid.onended = stopBoom;
    vid.onerror = stopBoom;
    vid.play().then(drawBoom).catch(stopBoom);
  }

  setLevelKeyHandlers(
    function(e) {
      const k = e.key.toLowerCase();
      if (k === "a" || e.key === "ArrowLeft") leftHeld = true;
      if (k === "d" || e.key === "ArrowRight") rightHeld = true;
    },
    function(e) {
      const k = e.key.toLowerCase();
      if (k === "a" || e.key === "ArrowLeft") leftHeld = false;
      if (k === "d" || e.key === "ArrowRight") rightHeld = false;
    }
  );

  const foodPool = [
    { kind: "food", src: ART_L.burger },
    { kind: "food", src: ART_L.pizza },
    { kind: "food", src: ART_L.donut },
    { kind: "food", src: ART_L.fries }
  ];

  const nonBombHazards = [
    { kind: "veggie", src: ART_L.broccoli },
    { kind: "veggie", src: ART_L.carrot },
    { kind: "battery", src: ART_L.battery },
    { kind: "amogus", src: ART_L.amogus }
  ];

  function findNonOverlappingX(size) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const candidateX = 44 + Math.random() * (W - 88);
      let overlaps = false;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (Math.abs(it.x - candidateX) < (size + it.size) * 0.72 && it.y < 150) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) return candidateX;
    }
    return 44 + Math.random() * (W - 88);
  }

  function spawnFallingItem(forceBomb) {
    if (items.length >= 8) return;

    let chosen;
    if (forceBomb) {
      chosen = { kind: "bomb", src: ART_L.bomb };
    } else {
      const isBad = Math.random() < 0.34;
      if (isBad) {
        chosen = nonBombHazards[Math.floor(Math.random() * nonBombHazards.length)];
      } else {
        chosen = foodPool[Math.floor(Math.random() * foodPool.length)];
      }
    }

    const size = chosen.kind === "bomb" ? 54 : 50;
    const x = findNonOverlappingX(size);
    const startY = -36;
    const travelDist = (H - 65) - startY;
    const framesToReach = chosen.kind === "bomb" ? 240 : 360;
    const vy = travelDist / framesToReach;

    const el = document.createElement("img");
    el.src = chosen.src;
    el.style.cssText = "position:absolute;width:" + size + "px;height:" + size + "px;object-fit:contain;left:" + x + "px;top:" + startY + "px;transform:translate(-50%,-50%);";
    itemsLayer.appendChild(el);

    items.push({
      el: el,
      x: x,
      y: startY,
      vy: vy,
      size: size,
      kind: chosen.kind
    });

    if (chosen.kind === "bomb") updateBombFuseLoop();
  }

  function triggerWinSequence() {
    finished = true;
    stopActiveLoop();
    stopBombFuse();
    setLevelKeyHandlers(null, null);
    bubbleImg.style.display = "none";
    itemsLayer.innerHTML = "";

    bobbyEl.src = ART_L.bobbyWin;
    const jumpStart = performance.now();
    function jumpAnim(now) {
      const elapsed = now - jumpStart;
      if (elapsed < 2000) {
        const bounce = Math.abs(Math.sin(elapsed * 0.012)) * 42;
        bobbyEl.style.bottom = (8 + bounce) + "px";
        requestAnimationFrame(jumpAnim);
      } else {
        bobbyEl.style.bottom = "8px";
        showLevel1ClearedScreen();
      }
    }
    requestAnimationFrame(jumpAnim);
  }

  function showLevel1ClearedScreen() {
    clearLevelView();
    scr.style.backgroundImage = "url('" + ART_L.l1Bg + "')";

    const box = document.createElement("div");
    box.style.cssText = "width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:20px;";

    const winPic = document.createElement("img");
    winPic.src = ART_L.bobbyWin;
    winPic.style.cssText = "width:130px;height:160px;object-fit:contain;margin-bottom:10px;";
    box.appendChild(winPic);

    const h = document.createElement("h1");
    h.style.cssText = "color:#00aa00;margin:6px 0;text-shadow:2px 2px 0 #fff;";
    h.innerText = "LEVEL 1 CLEARED! 🎉";
    box.appendChild(h);

    const p = document.createElement("p");
    p.style.cssText = "font-size:20px;font-weight:bold;color:#000;text-shadow:1px 1px 0 #fff;";
    p.innerText = "Bobby is full! Ready for Level 2 whenever you are!";
    box.appendChild(p);

    const b = document.createElement("button");
    b.className = "paint-btn";
    b.innerText = "BACK TO MENU";
    b.onclick = function() {
      if (typeof popSound === "function") popSound();
      clearLevelView();
      showMenu(false);
    };
    box.appendChild(b);

    scr.appendChild(box);
  }

  function gameLoop(now) {
    if (finished) return;

    if (leftHeld) bobbyX -= moveSpeed;
    if (rightHeld) bobbyX += moveSpeed;
    if (bobbyX < 48) bobbyX = 48;
    if (bobbyX > W - 48) bobbyX = W - 48;
    bobbyEl.style.left = bobbyX + "px";

    if (now - lastBombTime >= 5000) {
      lastBombTime = now;
      spawnFallingItem(true);
    }

    if (now - lastFoodSpawn >= nextFoodDelay) {
      lastFoodSpawn = now;
      nextFoodDelay = 750 + Math.random() * 650;
      spawnFallingItem(false);
    }

    let foodCloseToMouth = false;

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy;
      it.el.style.top = it.y + "px";

      const dx = Math.abs(it.x - bobbyX);
      const dy = Math.abs(it.y - bobbyY);

      if (it.kind === "food" && dx < 95 && dy < 145) {
        foodCloseToMouth = true;
      }

      if (dx < 42 && dy < 46) {
        const wasBomb = it.kind === "bomb";
        it.el.remove();
        items.splice(i, 1);
        if (wasBomb) updateBombFuseLoop();

        if (it.kind === "food") {
          fedCount++;
          lastFedTime = now;
          if (activeBubbleType === "hungry") {
            bubbleImg.style.display = "none";
            activeBubbleType = "";
          }
          counterHud.innerText = fedCount + " / 15";
          if (fedCount >= 15) {
            triggerWinSequence();
            return;
          }
        } else {
          grossUntil = now + 1500;
          lives--;

          if (it.kind === "bomb") {
            playBombExplosionOnBobby();
          } else if (it.kind === "battery") {
            triggerBubble(ART_L.bubbleBattery, 1600, "hazard");
          } else if (it.kind === "veggie") {
            triggerBubble(ART_L.bubbleVeggie, 1600, "hazard");
          } else if (it.kind === "amogus") {
            triggerBubble(ART_L.bubbleSus, 1600, "hazard");
          }

          if (lives <= 0) {
            finished = true;
            setTimeout(function() {
              showGameOver();
            }, wasBomb ? 550 : 250);
            return;
          } else {
            new Audio(ART_L.vineBoomSfx).play().catch(function() {});
            animateLifeDrop(lives);
          }
        }
        continue;
      }

      if (it.y > H + 40) {
        const wasBomb = it.kind === "bomb";
        it.el.remove();
        items.splice(i, 1);
        if (wasBomb) updateBombFuseLoop();
      }
    }

    const isHungry = (now - lastFedTime >= 5000);
    if (isHungry && now >= grossUntil && activeBubbleType !== "hungry") {
      triggerBubble(ART_L.bubbleHungry, 999999, "hungry");
    }

    if (now < grossUntil) {
      bobbyEl.src = ART_L.bobbyGross;
    } else if (foodCloseToMouth) {
      bobbyEl.src = ART_L.bobbyOpen;
    } else if (isHungry) {
      bobbyEl.src = ART_L.bobbyDrool;
    } else {
      bobbyEl.src = ART_L.bobbyNormal;
    }

    if (bubbleImg.style.display === "block") {
      if (now > bubbleUntil && activeBubbleType !== "hungry") {
        bubbleImg.style.display = "none";
        activeBubbleType = "";
      } else {
        bubbleImg.style.bottom = "64px";
        if (bobbyX > W * 0.62) {
          bubbleImg.style.left = (bobbyX - 210) + "px";
        } else {
          bubbleImg.style.left = (bobbyX + 42) + "px";
        }
      }
    }

    activeLoopId = requestAnimationFrame(gameLoop);
  }

  activeLoopId = requestAnimationFrame(gameLoop);
}
