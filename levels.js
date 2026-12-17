const LEVEL_ART = {
  instructionsBg: "Untitled18_20261217212054.png"
};

let instructionsEnabled = false;
let activeKeyHandler = null;

function setLevelKeyHandler(fn) {
  if (activeKeyHandler) {
    document.removeEventListener("keydown", activeKeyHandler);
    activeKeyHandler = null;
  }
  if (fn) {
    activeKeyHandler = function(e) {
      if (typeof locked !== "undefined" && locked) return;
      fn(e);
    };
    document.addEventListener("keydown", activeKeyHandler);
  }
}

function removeInstBackBtn() {
  const oldBtn = document.getElementById("inst-back-btn");
  if (oldBtn) oldBtn.remove();
}

function clearLevelView() {
  setLevelKeyHandler(null);
  removeInstBackBtn();
  if (typeof clearView === "function") {
    clearView();
  } else {
    scr.innerHTML = "";
  }
}

playScreen = function() {
  showInstructionsPrompt();
};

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

  scr.style.backgroundImage = "url('" + LEVEL_ART.instructionsBg + "')";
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

  // Bigger BACK TO MENU button moved cleanly away from the corner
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

  setLevelKeyHandler(function(e) {
    const k = e.key.toLowerCase();
    if (k === "y") {
      if (typeof popSound === "function") popSound();
      onYes();
    } else if (k === "n") {
      if (typeof popSound === "function") popSound();
      onNo();
    }
  });
}

function startLevel1() {
  clearLevelView();
  scr.style.backgroundImage = "none";

  if (instructionsEnabled) {
    const h = document.createElement("h1");
    h.innerText = "LEVEL 1 INSTRUCTIONS";
    const p = document.createElement("p");
    p.style.cssText = "font-size:20px;font-weight:bold;";
    p.innerText = "Instructions Mode is ON! Tell me what Level 1's instructions and gameplay should be!";
    const back = document.createElement("button");
    back.className = "paint-btn";
    back.innerText = "BACK TO MENU";
    back.onclick = function() { clearLevelView(); showMenu(false); };
    scr.appendChild(h);
    scr.appendChild(p);
    scr.appendChild(back);
  } else {
    const h = document.createElement("h1");
    h.innerText = "LEVEL 1 (NO INSTRUCTIONS)";
    const p = document.createElement("p");
    p.style.cssText = "font-size:20px;font-weight:bold;";
    p.innerText = "Skipped instructions straight into Level 1! Tell me what to build for Level 1!";
    const back = document.createElement("button");
    back.className = "paint-btn";
    back.innerText = "BACK TO MENU";
    back.onclick = function() { clearLevelView(); showMenu(false); };
    scr.appendChild(h);
    scr.appendChild(p);
    scr.appendChild(back);
  }
}
