(() => {
  const canvas = document.querySelector("#game-canvas");
  const context = canvas?.getContext("2d");
  const tideStatus = document.querySelector("#tide-status");
  const shardCounter = document.querySelector("#shard-count");
  const timeCounter = document.querySelector("#game-time");
  const menu = document.querySelector("#main-menu");
  const startButton = document.querySelector("#start-button");
  const menuButton = document.querySelector("#menu-button");
  const instructionsButton = document.querySelector("#instructions-button");
  const instructionsDialog = document.querySelector("#instructions-dialog");
  const dialogStartButton = document.querySelector("#dialog-start-button");
  const rhythmToggle = document.querySelector("#rhythm-toggle");
  const rhythmLights = document.querySelector("#rhythm-lights");
  const rhythmCount = document.querySelector("#rhythm-count");
  const rhythmStatus = document.querySelector("#rhythm-status");
  const relayGuidance = document.querySelector("#relay-guidance");
  const predatorPressureMeter = document.querySelector("#predator-pressure");
  const predatorPressureCount = document.querySelector("#predator-pressure-count");
  const predatorPressureFill = document.querySelector("#predator-pressure-fill");
  const timingFeedback = document.querySelector("#timing-feedback");
  const timingWord = document.querySelector("#timing-word");
  const timingDetail = document.querySelector("#timing-detail");
  const victoryDialog = document.querySelector("#victory-dialog");
  const defeatDialog = document.querySelector("#defeat-dialog");
  const victoryTime = document.querySelector("#victory-time");
  const victoryShards = document.querySelector("#victory-shards");
  const replayButton = document.querySelector("#victory-replay");
  const victoryMenuButton = document.querySelector("#victory-menu");
  const defeatTime = document.querySelector("#defeat-time");
  const defeatRelays = document.querySelector("#defeat-relays");
  const defeatPressure = document.querySelector("#defeat-pressure");
  const defeatRetryButton = document.querySelector("#defeat-retry");
  const defeatMenuButton = document.querySelector("#defeat-menu");

  if (!canvas || !context || !tideStatus || !shardCounter || !timeCounter || !menu || !startButton || !menuButton || !instructionsButton || !instructionsDialog || !dialogStartButton || !rhythmToggle || !rhythmLights || !rhythmCount || !rhythmStatus || !relayGuidance || !predatorPressureMeter || !predatorPressureCount || !predatorPressureFill || !timingFeedback || !timingWord || !timingDetail || !victoryDialog || !defeatDialog || !victoryTime || !victoryShards || !replayButton || !victoryMenuButton || !defeatTime || !defeatRelays || !defeatPressure || !defeatRetryButton || !defeatMenuButton) {
    throw new Error("The game canvas or HUD could not be initialized.");
  }

  const keys = new Set();
  const pigments = {
    canopy: {
      bodyStart: "#a9df6c",
      bodyMid: "#86c85c",
      bodyEnd: "#62a94d",
      body: "#87c95f",
      belly: "#a8db71",
      eye: "#c9ec83",
      tail: "#8bc763",
      limb: "#6eaf53",
      foot: "#8bc763",
      mark: "rgba(46, 103, 55, 0.55)",
    },
    bloom: {
      bodyStart: "#ffd1e1",
      bodyMid: "#ed8db6",
      bodyEnd: "#b84f86",
      body: "#e58ab3",
      belly: "#ffc7da",
      eye: "#ffe0eb",
      tail: "#ef9abd",
      limb: "#c86b98",
      foot: "#f3a5c5",
      mark: "rgba(111, 43, 76, 0.55)",
    },
    orchid: {
      bodyStart: "#e6d7ff",
      bodyMid: "#ad91ec",
      bodyEnd: "#7054af",
      body: "#9e7de2",
      belly: "#d1baff",
      eye: "#eee5ff",
      tail: "#b09be7",
      limb: "#8066bd",
      foot: "#b49cea",
      mark: "rgba(69, 48, 113, 0.55)",
    },
  };
  const player = { x: 0, y: 0, vx: 0, vy: 0, facing: 1, speed: 245, pigment: pigments.canopy };
  const shards = [];
  const particles = [];
  const relays = [
    { id: "bloom", x: 0.17, y: 0.48, travelX: 0.045, travelY: 0.04, color: "#ff9bc4", glow: "255, 155, 196", pigment: pigments.bloom, intervalBeats: 2, offsetBeat: 0, requiredTide: "EBB", requiredHits: 3, hitCount: 0, phase: 0.3 },
    { id: "orchid", x: 0.83, y: 0.48, travelX: 0.045, travelY: 0.04, color: "#c4a0ff", glow: "196, 160, 255", pigment: pigments.orchid, intervalBeats: 3, offsetBeat: 2, requiredTide: "FLOOD", requiredHits: 3, hitCount: 0, phase: 3.2 },
  ];
  const relaySequence = ["bloom", "orchid", "bloom", "orchid", "bloom", "orchid"];
  const relayLinks = [[0, 1]];
  const glowPlants = [
    { x: 0.08, y: 0.8, color: "#ff9bc4", glow: "255, 155, 196", phase: 0.2 },
    { x: 0.16, y: 0.68, color: "#a6f1c0", glow: "166, 241, 192", phase: 0.9 },
    { x: 0.29, y: 0.88, color: "#75f0d4", glow: "117, 240, 212", phase: 1.4 },
    { x: 0.52, y: 0.79, color: "#c4a0ff", glow: "196, 160, 255", phase: 2.7 },
    { x: 0.46, y: 0.9, color: "#ffbd72", glow: "255, 189, 114", phase: 3.4 },
    { x: 0.74, y: 0.88, color: "#e2f583", glow: "226, 245, 131", phase: 3.8 },
    { x: 0.88, y: 0.69, color: "#8ad8ff", glow: "138, 216, 255", phase: 4.5 },
    { x: 0.94, y: 0.79, color: "#ffb78d", glow: "255, 183, 141", phase: 5.1 },
  ];
  const levels = {
    canopy: {
      sky: ["#173d3a", "#39704f", "#173e32"],
      sunlight: "211, 237, 136",
      trees: "15, 48, 43",
      ridge: "23, 67, 47",
      floor: ["70, 111, 58", "17, 54, 41"],
      leaves: ["#245b3e", "#367449", "#4a8750"],
    },
    ruins: {
      sky: ["#3c4032", "#8d7950", "#354338"],
      sunlight: "247, 205, 119",
      trees: "39, 43, 34",
      ridge: "69, 73, 43",
      floor: ["133, 111, 64", "42, 55, 40"],
      leaves: ["#58613b", "#777449", "#9a8950"],
    },
    moonlit: {
      sky: ["#152f45", "#315767", "#172e3b"],
      sunlight: "164, 221, 218",
      trees: "12, 31, 44",
      ridge: "22, 57, 65",
      floor: ["46, 99, 94", "12, 37, 49"],
      leaves: ["#285b61", "#34747a", "#518b82"],
    },
    chroma: {
      sky: ["#102d3a", "#376f67", "#172f36"],
      sunlight: "151, 236, 202",
      trees: "8, 34, 41",
      ridge: "20, 65, 58",
      floor: ["61, 108, 76", "14, 40, 44"],
      leaves: ["#236256", "#3e826d", "#74a679"],
    },
    prism: {
      sky: ["#282744", "#66547f", "#232f45"],
      sunlight: "212, 169, 255",
      trees: "26, 22, 47",
      ridge: "54, 50, 78",
      floor: ["101, 65, 110", "34, 33, 57"],
      leaves: ["#4c4a78", "#795e9c", "#9f84b7"],
    },
  };
  const biomePairs = {
    canopy: { east: "moonlit", names: ["VERDANT CANOPY", "MOONLIT GROVE"] },
    ruins: { east: "canopy", names: ["SUNKEN RUINS", "VERDANT CANOPY"] },
    moonlit: { east: "ruins", names: ["MOONLIT GROVE", "SUNKEN RUINS"] },
    chroma: { east: "prism", names: ["CHROMA CANOPY", "PRISM TIDEBREAK"] },
  };
  let width = 0;
  let height = 0;
  let collected = 0;
  let elapsed = 0;
  let lastFrame = 0;
  let gameState = "menu";
  let selectedLevel = "canopy";
  let moveTarget = null;
  const tempo = 120;
  const beatDuration = 60000 / tempo;
  const activationWindow = 180;
  const perfectWindow = 55;
  const tideInterval = 12;
  const predatorPressureLimit = 5;
  const waterCurrentSpeed = 34;
  const beatLamps = Array.from(rhythmLights.querySelectorAll(".rhythm-light"));
  let rhythmActive = false;
  let soundEnabled = true;
  let rhythmOrigin = 0;
  let nextAudioBeat = 0;
  let audioContext = null;
  let audioScheduler = null;
  let targetRelayId = null;
  let relaySequenceIndex = 0;
  let predatorPressure = 0;
  let relayFeedbackUntil = 0;
  let timingFeedbackTimer = null;

  function getTide(time) {
    const ebb = Math.floor(time / tideInterval) % 2 === 0;
    return {
      name: ebb ? "EBB" : "FLOOD",
      direction: ebb ? 1 : -1,
      heading: ebb ? "→ EAST" : "← WEST",
      progress: (time % tideInterval) / tideInterval,
    };
  }

  function updateTideStatus(time) {
    const tide = getTide(time);
    const label = `${tide.name} TIDE · ${tide.heading}`;
    if (tideStatus.textContent !== label) {
      tideStatus.textContent = label;
      tideStatus.dataset.direction = tide.name.toLowerCase();
    }
  }

  function updateSoundButton() {
    rhythmToggle.setAttribute("aria-pressed", String(soundEnabled));
    rhythmToggle.textContent = soundEnabled ? "♫ SOUND ON" : "♫ SOUND OFF";
  }

  function playBeat(time, accented) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(accented ? 170 : 125, time);
    oscillator.frequency.exponentialRampToValueAtTime(accented ? 62 : 76, time + 0.13);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(accented ? 0.16 : 0.09, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.16);
  }

  function scheduleAudioBeats() {
    if (!rhythmActive || !soundEnabled || !audioContext || audioContext.state !== "running") return;
    const now = performance.now();
    while (rhythmOrigin + nextAudioBeat * beatDuration <= now + 100) {
      const beatAt = rhythmOrigin + nextAudioBeat * beatDuration;
      const audioTime = audioContext.currentTime + Math.max(0, (beatAt - now) / 1000);
      playBeat(audioTime, nextAudioBeat % 4 === 0);
      nextAudioBeat += 1;
    }
  }

  function startAudio() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      soundEnabled = false;
      rhythmToggle.disabled = true;
      rhythmStatus.textContent = "AUDIO UNAVAILABLE — VISUAL BEATS CONTINUE";
      updateSoundButton();
      return;
    }

    try {
      if (!audioContext) audioContext = new AudioContextConstructor();
    } catch (error) {
      soundEnabled = false;
      rhythmStatus.textContent = "AUDIO UNAVAILABLE — VISUAL BEATS CONTINUE";
      updateSoundButton();
      console.error("Could not initialize the jungle rhythm audio.", error);
      return;
    }

    audioContext.resume().then(() => {
      if (!rhythmActive || !soundEnabled) return;
      nextAudioBeat = Math.max(nextAudioBeat, Math.ceil((performance.now() - rhythmOrigin) / beatDuration));
      scheduleAudioBeats();
      if (audioScheduler === null) audioScheduler = window.setInterval(scheduleAudioBeats, 25);
      rhythmStatus.textContent = "";
    }).catch((error) => {
      soundEnabled = false;
      rhythmStatus.textContent = "AUDIO BLOCKED — VISUAL BEATS CONTINUE";
      updateSoundButton();
      console.error("Could not resume the jungle rhythm audio.", error);
    });
  }

  function startRhythm() {
    if (audioScheduler !== null) {
      window.clearInterval(audioScheduler);
      audioScheduler = null;
    }
    rhythmActive = true;
    rhythmOrigin = performance.now() + 80;
    nextAudioBeat = 0;
    rhythmStatus.textContent = "";
    if (soundEnabled) startAudio();
  }

  function stopRhythm() {
    rhythmActive = false;
    if (audioScheduler !== null) {
      window.clearInterval(audioScheduler);
      audioScheduler = null;
    }
    beatLamps.forEach((lamp) => lamp.classList.remove("is-lit", "is-downbeat"));
    rhythmLights.setAttribute("aria-label", "Rhythm paused");
    rhythmCount.textContent = "READY";
  }

  function getRelayBeatPhase(relay, timestamp) {
    if (!rhythmActive) return null;
    const elapsedRhythm = timestamp - rhythmOrigin;
    if (elapsedRhythm < 0) return null;
    const beatNumber = Math.floor(elapsedRhythm / beatDuration);
    const beatPhase = elapsedRhythm - beatNumber * beatDuration;
    if (isRelayActivationBeat(relay, beatNumber) && beatPhase <= activationWindow) return beatPhase;
    if (isFinalMasterSync() && isRelayActivationBeat(relay, beatNumber + 1)) {
      const timeToNextBeat = beatDuration - beatPhase;
      if (timeToNextBeat <= perfectWindow) return -timeToNextBeat;
    }
    return null;
  }

  function isRelayActivationBeat(relay, beatNumber) {
    return beatNumber >= relay.offsetBeat && (beatNumber - relay.offsetBeat) % relay.intervalBeats === 0;
  }

  function relayIntervalLabel(relay) {
    return `EVERY ${relay.intervalBeats} BEATS`;
  }

  function getRelayPosition(relay, time = elapsed) {
    const phase = time * 0.48 + relay.phase;
    return {
      x: (relay.x + Math.cos(phase) * relay.travelX) * width,
      y: (relay.y + Math.sin(phase) * relay.travelY) * height,
    };
  }

  function isRelaySynced(relay) {
    return relay.hitCount >= relay.requiredHits && relay.syncedTide === relay.requiredTide;
  }

  function isFinalMasterSync() {
    return selectedLevel === "chroma";
  }

  function getRelayStepPrefix() {
    return isFinalMasterSync() ? "MASTER SYNC" : "STEP";
  }

  function getRelayStepGuidance(step, relay) {
    return `${getRelayStepPrefix()} ${step}/6 · ${relay.id.toUpperCase()} ${relay.hitCount + 1}/3 · ${relay.requiredTide}`;
  }

  function getNextRelay() {
    const nextRelayId = relaySequence[relaySequenceIndex];
    return relays.find((relay) => relay.id === nextRelayId) || null;
  }

  function allRelaysSyncedWithTides() {
    return relaySequenceIndex === relaySequence.length && relays.every(isRelaySynced);
  }

  function updateRhythmVisuals(timestamp) {
    if (!rhythmActive || timestamp < rhythmOrigin) return;
    const beatNumber = Math.floor((timestamp - rhythmOrigin) / beatDuration);
    const currentBeat = beatNumber % beatLamps.length;
    const phase = ((timestamp - rhythmOrigin) % beatDuration) / beatDuration;
    const phaseMs = phase * beatDuration;
    const tideName = getTide(elapsed).name;
    const nextRelay = getNextRelay();
    const activeWindow = isFinalMasterSync() ? perfectWindow : activationWindow;
    const currentBeatWindow = nextRelay
      && nextRelay.requiredTide === tideName
      && isRelayActivationBeat(nextRelay, beatNumber)
      && phaseMs <= activeWindow;
    const nextBeatWindow = isFinalMasterSync()
      && nextRelay
      && nextRelay.requiredTide === tideName
      && isRelayActivationBeat(nextRelay, beatNumber + 1)
      && beatDuration - phaseMs <= perfectWindow;
    const windowOpen = Boolean(currentBeatWindow || nextBeatWindow);
    const targetBeat = nextBeatWindow ? (currentBeat + 1) % beatLamps.length : currentBeat;
    beatLamps.forEach((lamp, index) => {
      const active = index === currentBeat;
      lamp.classList.toggle("is-lit", active);
      lamp.classList.toggle("is-downbeat", index === targetBeat && windowOpen);
    });
    rhythmCount.textContent = `BEAT ${String(currentBeat + 1).padStart(2, "0")} / 04`;
    const activationTargets = windowOpen && nextRelay ? nextRelay.id.toUpperCase() : "";
    const windowDescription = isFinalMasterSync()
      ? `, perfect master-beat window for ${activationTargets}${nextBeatWindow ? ` on beat ${targetBeat + 1}` : ""}`
      : `, activation window for ${activationTargets}`;
    rhythmLights.setAttribute("aria-label", `Beat ${currentBeat + 1} of 4${windowOpen ? windowDescription : ""}`);
    rhythmLights.style.setProperty("--beat-intensity", String(1 - phase * 0.65));
  }

  function setRelayGuidance(message, state = "", holdMs = 0) {
    if (relayGuidance.textContent !== message) relayGuidance.textContent = message;
    relayGuidance.classList.toggle("is-ready", state === "ready");
    relayGuidance.classList.toggle("is-success", state === "success");
    relayFeedbackUntil = holdMs > 0 ? performance.now() + holdMs : 0;
  }

  function showTimingFeedback(grade, detail) {
    timingWord.textContent = `${grade.toUpperCase()}!`;
    timingDetail.textContent = detail;
    timingFeedback.classList.remove("perfect", "good", "missed", "is-visible");
    void timingFeedback.offsetWidth;
    timingFeedback.classList.add(grade, "is-visible");
    if (timingFeedbackTimer !== null) window.clearTimeout(timingFeedbackTimer);
    timingFeedbackTimer = window.setTimeout(() => {
      timingFeedback.classList.remove("is-visible");
      timingFeedbackTimer = null;
    }, 1050);
  }

  function updatePredatorPressure() {
    predatorPressureCount.textContent = `${predatorPressure}/${predatorPressureLimit}`;
    predatorPressureFill.style.width = `${(predatorPressure / predatorPressureLimit) * 100}%`;
    predatorPressureMeter.setAttribute("aria-valuenow", String(predatorPressure));
    predatorPressureMeter.setAttribute(
      "aria-valuetext",
      `${predatorPressure} of ${predatorPressureLimit} missed activations`,
    );
    predatorPressureMeter.dataset.level = predatorPressure >= 4
      ? "critical"
      : predatorPressure >= 3
        ? "high"
        : predatorPressure > 0
          ? "rising"
          : "calm";
  }

  function registerMiss(detail, guidance, holdMs = 0) {
    predatorPressure = Math.min(predatorPressure + 1, predatorPressureLimit);
    updatePredatorPressure();
    const reachedLimit = predatorPressure >= predatorPressureLimit;
    const feedback = reachedLimit
      ? `PREDATOR CAUGHT UP · ${detail}`
      : `${detail} · PRESSURE ${predatorPressure}/${predatorPressureLimit}`;
    showTimingFeedback("missed", feedback);
    setRelayGuidance(guidance, "", holdMs);
    if (reachedLimit) showLevelDefeat();
  }

  function attemptRelayActivation(timestamp = performance.now()) {
    if (gameState !== "playing") return;
    const relay = relays.find((entry) => entry.id === targetRelayId);
    if (!relay) {
      registerMiss("SELECT A RELAY TO BEGIN", "CLICK A RELAY TO SET A TARGET", 900);
      return;
    }

    const expectedRelay = getNextRelay();
    if (!expectedRelay) return;
    if (relay !== expectedRelay) {
      registerMiss(
        `${expectedRelay.id.toUpperCase()} MUST GO NEXT`,
        `${getRelayStepPrefix()} ${relaySequenceIndex + 1}/6 · ${expectedRelay.id.toUpperCase()} NEXT`,
        1100,
      );
      return;
    }

    const relayPosition = getRelayPosition(relay);
    const distance = Math.hypot(player.x - relayPosition.x, player.y - relayPosition.y);
    if (distance > 42) {
      registerMiss("MOVE CLOSER TO THE TARGET RELAY", `APPROACH ${relay.id.toUpperCase()} RELAY`, 900);
      return;
    }
    if (isRelaySynced(relay)) {
      registerMiss(`${relay.id.toUpperCase()} RELAY ALREADY SYNCED`, `${relay.id.toUpperCase()} RELAY IS ALREADY SYNCED`, 1100);
      return;
    }

    const tideName = getTide(elapsed).name;
    if (tideName !== relay.requiredTide) {
      registerMiss(
        `${relay.id.toUpperCase()} · ${relay.requiredTide} TIDE REQUIRED`,
        `${relay.id.toUpperCase()} REQUIRES ${relay.requiredTide} TIDE`,
        1100,
      );
      return;
    }

    const beatPhase = getRelayBeatPhase(relay, timestamp);
    if (beatPhase === null) {
      registerMiss(
        isFinalMasterSync()
          ? `${relay.id.toUpperCase()} · MASTER BEAT WINDOW MISSED`
          : `${relay.id.toUpperCase()} RELAY · ${relay.intervalBeats}-BEAT CYCLE`,
        isFinalMasterSync()
          ? getRelayStepGuidance(relaySequenceIndex + 1, relay)
          : `${relay.id.toUpperCase()} · ${relay.requiredTide} · ${relayIntervalLabel(relay)}`,
        900,
      );
      return;
    }

    const grade = Math.abs(beatPhase) <= perfectWindow ? "perfect" : "good";
    if (isFinalMasterSync() && grade !== "perfect") {
      registerMiss(
        "MASTER BEAT MISSED · PERFECT HIT REQUIRED",
        getRelayStepGuidance(relaySequenceIndex + 1, relay),
        900,
      );
      return;
    }

    showTimingFeedback(grade, `${relay.id.toUpperCase()} ${relay.hitCount + 1}/3 · ${relay.requiredTide}`);
    relay.hitCount += 1;
    relay.syncedTide = tideName;
    player.pigment = relay.pigment;
    targetRelayId = null;
    moveTarget = null;
    burst(relayPosition.x, relayPosition.y, relay.color);
    relaySequenceIndex += 1;
    if (allRelaysSyncedWithTides()) {
      setRelayGuidance(
        isFinalMasterSync() ? "MASTER SYNC COMPLETE · 6/6" : "STAGGERED SEQUENCE COMPLETE · 6/6",
        "success",
        2400,
      );
      showLevelVictory();
      return;
    }

    const nextRelay = getNextRelay();
    setRelayGuidance(getRelayStepGuidance(relaySequenceIndex + 1, nextRelay), "success", 1500);
  }

  function updateRelayTarget() {
    const expectedRelay = getNextRelay();
    if (!expectedRelay) {
      targetRelayId = null;
      if (performance.now() >= relayFeedbackUntil) {
        setRelayGuidance(
          isFinalMasterSync() ? "MASTER SYNC COMPLETE · 6/6" : "STAGGERED SEQUENCE COMPLETE · 6/6",
          "success",
        );
      }
      return;
    }

    let target = relays.find((relay) => relay.id === targetRelayId);
    if (target && isRelaySynced(target)) {
      targetRelayId = null;
      target = null;
    }

    if (!target) {
      const position = getRelayPosition(expectedRelay);
      if (Math.hypot(player.x - position.x, player.y - position.y) <= 42) target = expectedRelay;
    }
    if (target && targetRelayId === null) {
      targetRelayId = target.id;
    }

    if (performance.now() < relayFeedbackUntil) return;
    if (!target) {
      setRelayGuidance(getRelayStepGuidance(relaySequenceIndex + 1, expectedRelay));
      return;
    }

    if (target !== expectedRelay) {
      setRelayGuidance(`${getRelayStepPrefix()} ${relaySequenceIndex + 1}/6 · ${expectedRelay.id.toUpperCase()} MUST GO NEXT`);
      return;
    }

    const position = getRelayPosition(target);
    const distance = Math.hypot(player.x - position.x, player.y - position.y);
    if (distance <= 42) {
      if (getTide(elapsed).name !== target.requiredTide) {
        setRelayGuidance(`${target.id.toUpperCase()} · WAIT FOR ${target.requiredTide} TIDE`);
        return;
      }
      setRelayGuidance(
        `${target.id.toUpperCase()} ${target.hitCount + 1}/3 · ${target.requiredTide} · ${target.intervalBeats}B`,
        "ready",
      );
    } else {
      setRelayGuidance(`APPROACH ${target.id.toUpperCase()} · ${target.requiredTide}`);
    }
  }

  const leafClusters = [
    { x: 0.02, y: 0.36, scale: 1.1, flip: 1 },
    { x: 0.12, y: 0.18, scale: 0.72, flip: -1 },
    { x: 0.21, y: 0.08, scale: 0.68, flip: 1 },
    { x: 0.26, y: 0.31, scale: 0.65, flip: 1 },
    { x: 0.34, y: 0.12, scale: 0.62, flip: -1 },
    { x: 0.44, y: 0.22, scale: 0.58, flip: -1 },
    { x: 0.55, y: 0.11, scale: 0.76, flip: 1 },
    { x: 0.62, y: 0.3, scale: 0.74, flip: 1 },
    { x: 0.72, y: 0.1, scale: 0.64, flip: -1 },
    { x: 0.83, y: 0.18, scale: 0.86, flip: -1 },
    { x: 0.98, y: 0.35, scale: 1.12, flip: -1 },
    { x: 0.9, y: 0.55, scale: 0.68, flip: 1 },
    { x: 0.18, y: 0.78, scale: 0.72, flip: 1 },
    { x: 0.42, y: 0.87, scale: 0.65, flip: -1 },
    { x: 0.76, y: 0.82, scale: 0.82, flip: 1 },
  ];

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (player.x === 0 && player.y === 0) {
      player.x = width * 0.5;
      player.y = height * 0.62;
      for (let index = 0; index < 3; index += 1) {
        shards.push(createShard());
      }
    } else {
      player.x = Math.min(Math.max(player.x, 44), width - 44);
      player.y = Math.min(Math.max(player.y, 30), height - 34);
    }
  }

  function createShard() {
    return {
      x: width * (0.17 + Math.random() * 0.66),
      y: height * (0.32 + Math.random() * 0.49),
      phase: Math.random() * Math.PI * 2,
    };
  }

  function drawLeaf(x, y, scale, flip, color, angle) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(flip * scale, scale);
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(22, -30, 66, -4);
    context.quadraticCurveTo(42, 18, 0, 0);
    context.fill();
    context.strokeStyle = "rgba(199, 224, 142, 0.14)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(4, -1);
    context.quadraticCurveTo(29, -5, 58, -5);
    context.stroke();
    context.restore();
  }

  function drawGlowPlants(time) {
    for (const plant of glowPlants) {
      const x = plant.x * width;
      const y = plant.y * height;
      const sway = Math.sin(time * 0.9 + plant.phase) * 3;
      const glowRadius = 21 + (Math.sin(time * 2 + plant.phase) + 1) * 4;
      const glow = context.createRadialGradient(x + sway, y - 5, 1, x + sway, y - 5, glowRadius);
      glow.addColorStop(0, `rgba(${plant.glow}, 0.34)`);
      glow.addColorStop(1, `rgba(${plant.glow}, 0)`);
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x + sway, y - 5, glowRadius, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = "rgba(120, 177, 115, 0.8)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x, y + 20);
      context.bezierCurveTo(x - 3, y + 9, x + sway, y + 5, x + sway, y - 5);
      context.stroke();
      drawLeaf(x - 1, y + 12, 0.2, -1, plant.color, -0.5 + sway * 0.01);
      drawLeaf(x + 1, y + 8, 0.18, 1, "#7ddc9d", 0.3 + sway * 0.01);

      context.save();
      context.translate(x + sway, y - 5);
      context.rotate(Math.sin(time * 0.7 + plant.phase) * 0.08);
      context.shadowColor = plant.color;
      context.shadowBlur = 12;
      context.fillStyle = plant.color;
      for (let petal = 0; petal < 5; petal += 1) {
        context.save();
        context.rotate((Math.PI * 2 * petal) / 5);
        context.beginPath();
        context.ellipse(0, -5, 2.8, 5, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }
      context.shadowBlur = 0;
      context.fillStyle = "#fff4bd";
      context.beginPath();
      context.arc(0, 0, 2.2, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function drawRelayNetwork(time) {
    for (const relay of relays) {
      const centerX = relay.x * width;
      const centerY = relay.y * height;
      const hue = (time * 24 + relay.phase * 20) % 360;
      context.save();
      context.beginPath();
      context.ellipse(centerX, centerY, relay.travelX * width, relay.travelY * height, 0, 0, Math.PI * 2);
      context.strokeStyle = "rgba(10, 34, 31, 0.72)";
      context.lineWidth = 5;
      context.stroke();
      context.strokeStyle = `hsla(${hue}, 72%, 66%, 0.44)`;
      context.lineWidth = 1.8;
      context.shadowColor = `hsl(${hue}, 78%, 70%)`;
      context.shadowBlur = 7;
      context.stroke();
      context.restore();
    }

    for (const [fromIndex, toIndex] of relayLinks) {
      const from = relays[fromIndex];
      const to = relays[toIndex];
      const fromPosition = getRelayPosition(from, time);
      const toPosition = getRelayPosition(to, time);
      const startX = fromPosition.x;
      const startY = fromPosition.y;
      const endX = toPosition.x;
      const endY = toPosition.y;
      const dx = endX - startX;
      const dy = endY - startY;
      const bend = Math.sin(time * 0.8 + from.phase) * 9;
      const control1X = startX + dx * 0.32 - dy * 0.12 + bend;
      const control1Y = startY + dy * 0.32 + dx * 0.12;
      const control2X = startX + dx * 0.68 + dy * 0.1 - bend;
      const control2Y = startY + dy * 0.68 - dx * 0.1;

      context.save();
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(startX, startY);
      context.bezierCurveTo(control1X, control1Y, control2X, control2Y, endX, endY);
      context.strokeStyle = "rgba(13, 46, 36, 0.82)";
      context.lineWidth = 9;
      context.stroke();
      const vineGradient = context.createLinearGradient(startX, startY, endX, endY);
      const hue = (time * 24 + from.phase * 20) % 360;
      vineGradient.addColorStop(0, from.color);
      vineGradient.addColorStop(0.32, `hsl(${hue}, 82%, 72%)`);
      vineGradient.addColorStop(0.68, `hsl(${(hue + 82) % 360}, 76%, 66%)`);
      vineGradient.addColorStop(1, to.color);
      context.strokeStyle = vineGradient;
      context.globalAlpha = 0.88;
      context.lineWidth = 3.5;
      context.shadowColor = `hsl(${hue}, 82%, 72%)`;
      context.shadowBlur = 8;
      context.stroke();
      context.restore();

      for (const t of [0.28, 0.72]) {
        const x = startX * (1 - t) + endX * t;
        const y = startY * (1 - t) + endY * t;
        const sway = Math.sin(time * 1.4 + from.phase + t) * 0.12;
        drawLeaf(x, y, 0.31, t < 0.5 ? 1 : -1, t < 0.5 ? from.color : to.color, sway - 0.55);
      }
    }

    for (const relay of relays) {
      const position = getRelayPosition(relay, time);
      const x = position.x;
      const y = position.y;
      const activated = isRelaySynced(relay);
      const targeted = relay.id === targetRelayId;
      const available = !activated;
      const pulse = 1 + (Math.sin(time * 3 + relay.phase) + 1) * 0.12;
      const radius = 13 * pulse;
      const glowRadius = (activated ? 54 : targeted ? 48 : 44) * pulse;
      const glow = context.createRadialGradient(x, y, 2, x, y, glowRadius);
      glow.addColorStop(0, `rgba(${relay.glow}, ${activated || targeted ? 0.62 : 0.44})`);
      glow.addColorStop(1, `rgba(${relay.glow}, 0)`);
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x, y, glowRadius, 0, Math.PI * 2);
      context.fill();

      context.save();
      context.shadowColor = relay.color;
      context.shadowBlur = 18;
      context.fillStyle = "rgba(12, 39, 34, 0.92)";
      context.strokeStyle = relay.color;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      if (targeted) {
        context.strokeStyle = "rgba(255, 255, 235, 0.85)";
        context.lineWidth = 1;
        context.beginPath();
        context.arc(x, y, radius + 6, 0, Math.PI * 2);
        context.stroke();
      }
      if (available) {
        context.strokeStyle = "rgba(255, 255, 235, 0.65)";
        context.lineWidth = 1;
        context.setLineDash([3, 4]);
        context.beginPath();
        context.arc(x, y, radius + 10, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
      }
      context.shadowBlur = 0;
      for (let hit = 0; hit < relay.requiredHits; hit += 1) {
        context.fillStyle = hit < relay.hitCount ? "#fff6cb" : "rgba(255, 255, 235, 0.32)";
        context.beginPath();
        context.arc(x + (hit - 1) * 7, y - radius - 11, 1.8, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;
      context.fillStyle = activated ? "#fff6cb" : relay.color;
      context.beginPath();
      context.arc(x, y, 5.2 * pulse, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(255, 255, 235, 0.9)";
      context.beginPath();
      context.arc(x - 1.5, y - 2, 1.8, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.font = '8px "DM Mono", monospace';
      context.textAlign = "center";
      context.fillStyle = available ? "#fff5d5" : "rgba(239, 244, 224, 0.78)";
      context.fillText(`${String.fromCharCode(65 + relays.indexOf(relay))} ${relay.id.toUpperCase()} ${relay.hitCount}/${relay.requiredHits} · ${relay.requiredTide} · ${relay.intervalBeats}-BEAT`, x, y + radius + 17);
      context.restore();
    }
  }

  function traceBiomeSplit() {
    context.beginPath();
    context.moveTo(width * 0.54, 0);
    context.bezierCurveTo(width * 0.47, height * 0.22, width * 0.58, height * 0.36, width * 0.52, height * 0.53);
    context.bezierCurveTo(width * 0.47, height * 0.72, width * 0.57, height * 0.88, width * 0.52, height);
  }

  function clipEastBiome() {
    traceBiomeSplit();
    context.lineTo(width, height);
    context.lineTo(width, 0);
    context.closePath();
    context.clip();
  }

  function drawJungle(time) {
    const palette = levels[selectedLevel];
    const biomePair = biomePairs[selectedLevel];
    const eastPalette = levels[biomePair.east];
    const tide = getTide(time);
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, palette.sky[0]);
    sky.addColorStop(0.55, palette.sky[1]);
    sky.addColorStop(1, palette.sky[2]);
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    const light = context.createRadialGradient(width * 0.3, height * 0.16, 5, width * 0.3, height * 0.2, height * 0.78);
    light.addColorStop(0, `rgba(${palette.sunlight}, 0.2)`);
    light.addColorStop(1, `rgba(${palette.sunlight}, 0)`);
    context.fillStyle = light;
    context.fillRect(0, 0, width, height);

    context.save();
    clipEastBiome();
    const eastSky = context.createLinearGradient(0, 0, 0, height);
    eastSky.addColorStop(0, eastPalette.sky[0]);
    eastSky.addColorStop(0.55, eastPalette.sky[1]);
    eastSky.addColorStop(1, eastPalette.sky[2]);
    context.fillStyle = eastSky;
    context.fillRect(0, 0, width, height);
    const eastLight = context.createRadialGradient(width * 0.78, height * 0.25, 4, width * 0.78, height * 0.33, height * 0.65);
    eastLight.addColorStop(0, `rgba(${eastPalette.sunlight}, 0.24)`);
    eastLight.addColorStop(1, `rgba(${eastPalette.sunlight}, 0)`);
    context.fillStyle = eastLight;
    context.fillRect(0, 0, width, height);
    context.restore();

    for (let index = 0; index < 9; index += 1) {
      const x = (index / 8) * width;
      const treePalette = x >= width * 0.53 ? eastPalette : palette;
      const trunkWidth = width * 0.03;
      context.fillStyle = `rgba(${treePalette.trees}, 0.52)`;
      context.fillRect(x - trunkWidth / 2, height * 0.12, trunkWidth, height * 0.73);
      context.beginPath();
      context.ellipse(x, height * 0.16, width * 0.085, height * 0.11, 0, 0, Math.PI * 2);
      context.fill();
    }

    function drawRidgeAndFloor(zonePalette) {
      context.fillStyle = `rgba(${zonePalette.ridge}, 0.77)`;
      context.beginPath();
      context.moveTo(0, height * 0.66);
      context.quadraticCurveTo(width * 0.2, height * 0.47, width * 0.38, height * 0.68);
      context.quadraticCurveTo(width * 0.63, height * 0.45, width, height * 0.68);
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();
      context.fill();

      const floor = context.createLinearGradient(0, height * 0.65, 0, height);
      floor.addColorStop(0, `rgba(${zonePalette.floor[0]}, 0.52)`);
      floor.addColorStop(1, `rgba(${zonePalette.floor[1]}, 0.94)`);
      context.fillStyle = floor;
      context.fillRect(0, height * 0.65, width, height * 0.35);
    }

    drawRidgeAndFloor(palette);
    context.save();
    clipEastBiome();
    drawRidgeAndFloor(eastPalette);

    context.strokeStyle = `rgba(${eastPalette.sunlight}, 0.18)`;
    context.lineWidth = 2;
    for (let index = 0; index < 4; index += 1) {
      const y = height * (0.72 + index * 0.055);
      context.beginPath();
      context.moveTo(width * 0.62, y);
      context.bezierCurveTo(width * 0.74, y - 10, width * 0.86, y + 8, width, y - 5);
      context.stroke();

      const progress = tide.direction > 0 ? tide.progress : 1 - tide.progress;
      const flowX = width * (0.64 + progress * 0.32);
      const flowY = y + Math.sin(time * 1.4 + index) * 2;
      context.beginPath();
      context.moveTo(flowX - tide.direction * 5, flowY - 3);
      context.lineTo(flowX, flowY);
      context.lineTo(flowX - tide.direction * 5, flowY + 3);
      context.strokeStyle = `rgba(${eastPalette.sunlight}, 0.82)`;
      context.shadowColor = `rgb(${eastPalette.sunlight})`;
      context.shadowBlur = 7;
      context.lineWidth = 2;
      context.stroke();
      context.shadowBlur = 0;
      context.strokeStyle = `rgba(${eastPalette.sunlight}, 0.18)`;
      context.lineWidth = 2;
    }
    context.restore();

    context.save();
    context.globalAlpha = 0.14;
    for (let index = 0; index < 5; index += 1) {
      const x = width * (0.1 + index * 0.2);
      const rayPalette = x >= width * 0.53 ? eastPalette : palette;
      context.strokeStyle = `rgba(${rayPalette.sunlight}, 0.6)`;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x + Math.sin(time * 0.2 + index) * 32, height * 0.73);
      context.stroke();
    }
    context.restore();

    for (const leaf of leafClusters) {
      const sway = Math.sin(time * 0.75 + leaf.x * 11) * 0.035;
      const x = leaf.x * width;
      const y = leaf.y * height;
      const leafPalette = leaf.x >= 0.53 ? eastPalette : palette;
      drawLeaf(x, y, leaf.scale, leaf.flip, leafPalette.leaves[0], sway - 0.18);
      drawLeaf(x + 14 * leaf.flip, y + 10, leaf.scale * 0.75, -leaf.flip, leafPalette.leaves[1], sway + 0.15);
      drawLeaf(x + 5, y + 23, leaf.scale * 0.63, leaf.flip, leafPalette.leaves[2], sway + 0.42);
    }

    for (let index = 0; index < 4; index += 1) {
      const startX = width * (0.09 + index * 0.27);
      const vinePalette = startX >= width * 0.53 ? eastPalette : palette;
      context.strokeStyle = `rgba(${vinePalette.sunlight}, 0.3)`;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(startX, 0);
      context.bezierCurveTo(startX + 30, height * 0.18, startX - 18, height * 0.25, startX + 8, height * 0.39);
      context.stroke();
      context.beginPath();
      context.ellipse(startX + 5, height * 0.35, 7, 3, 0.3, 0, Math.PI * 2);
      context.stroke();
    }

    for (let index = 0; index < 18; index += 1) {
      const x = (index * 127 + 41) % width;
      const y = (index * 83 + 70) % (height * 0.78);
      const fireflyPalette = x >= width * 0.53 ? eastPalette : palette;
      const drift = Math.sin(time * 0.6 + index) * 3;
      context.globalAlpha = 0.35 + (Math.sin(time + index * 2) + 1) * 0.2;
      context.fillStyle = `rgba(${fireflyPalette.sunlight}, 0.78)`;
      context.beginPath();
      context.arc(x + drift, y, index % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    traceBiomeSplit();
    context.save();
    context.lineCap = "round";
    context.strokeStyle = "rgba(10, 39, 39, 0.58)";
    context.lineWidth = 13;
    context.stroke();
    context.strokeStyle = `rgba(${eastPalette.sunlight}, 0.32)`;
    context.lineWidth = 5;
    context.shadowColor = `rgb(${eastPalette.sunlight})`;
    context.shadowBlur = 13;
    context.stroke();
    context.restore();

    const vignette = context.createRadialGradient(width * 0.5, height * 0.42, height * 0.14, width * 0.5, height * 0.42, width * 0.76);
    vignette.addColorStop(0, "rgba(2, 10, 13, 0)");
    vignette.addColorStop(1, "rgba(2, 10, 13, 0.42)");
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);

    context.save();
    context.font = '8px "DM Mono", monospace';
    context.textAlign = "center";
    context.shadowColor = "rgba(9, 29, 26, 0.8)";
    context.shadowBlur = 8;
    context.fillStyle = `rgba(${palette.sunlight}, 0.8)`;
    context.fillText(`A · ${biomePair.names[0]}`, width * 0.25, height * 0.23);
    context.fillStyle = `rgba(${eastPalette.sunlight}, 0.86)`;
    context.fillText(`B · ${biomePair.names[1]}`, width * 0.77, height * 0.23);
    context.restore();
  }

  function getCubicPoint(progress, points) {
    const [start, control1, control2, end] = points;
    const inverse = 1 - progress;
    const startWeight = inverse ** 3;
    const control1Weight = 3 * inverse ** 2 * progress;
    const control2Weight = 3 * inverse * progress ** 2;
    const endWeight = progress ** 3;
    return {
      x: start.x * startWeight + control1.x * control1Weight + control2.x * control2Weight + end.x * endWeight,
      y: start.y * startWeight + control1.y * control1Weight + control2.y * control2Weight + end.y * endWeight,
    };
  }

  function drawFinalStageVines(time) {
    if (selectedLevel !== "chroma") return;
    const tide = getTide(time);
    const flowProgress = tide.direction > 0 ? tide.progress : 1 - tide.progress;
    const lanes = [
      {
        color: "#ff9bc4",
        phase: 0.4,
        points: [[0.04, 0.61], [0.15, 0.42], [0.34, 0.73], [0.49, 0.48]],
      },
      {
        color: "#c4a0ff",
        phase: 2.5,
        points: [[0.55, 0.48], [0.69, 0.24], [0.82, 0.71], [0.97, 0.58]],
      },
    ];

    context.save();
    for (const lane of lanes) {
      const points = lane.points.map(([x, y]) => ({ x: x * width, y: y * height }));
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      context.bezierCurveTo(points[1].x, points[1].y, points[2].x, points[2].y, points[3].x, points[3].y);
      context.lineCap = "round";
      context.strokeStyle = "rgba(8, 24, 30, 0.78)";
      context.lineWidth = 9;
      context.stroke();
      context.strokeStyle = lane.color;
      context.globalAlpha = 0.38 + tide.progress * 0.24;
      context.shadowColor = lane.color;
      context.shadowBlur = 9 + tide.progress * 5;
      context.lineWidth = 2.5;
      context.setLineDash([5, 9]);
      context.lineDashOffset = -time * 18 * tide.direction;
      context.stroke();
      context.setLineDash([]);
      context.shadowBlur = 0;
      context.globalAlpha = 0.72;

      for (const leafProgress of [0.28, 0.72]) {
        const leaf = getCubicPoint(leafProgress, points);
        drawLeaf(leaf.x, leaf.y, 0.34, leafProgress < 0.5 ? 1 : -1, lane.color, Math.sin(time + lane.phase) * 0.08);
      }

      const flow = getCubicPoint(flowProgress, points);
      context.globalAlpha = 0.9;
      context.fillStyle = lane.color;
      context.shadowColor = lane.color;
      context.shadowBlur = 14;
      context.beginPath();
      context.arc(flow.x, flow.y, 3.2, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    }
    context.restore();
  }

  function drawCamouflagedPredators(time) {
    if (selectedLevel !== "chroma") return;
    const tide = getTide(time);
    const pressure = predatorPressure / predatorPressureLimit;
    const tideReveal = (Math.sin(tide.progress * Math.PI * 2 + time * 0.12) + 1) * 0.5;
    const predators = [
      { x: 0.29, y: 0.3, phase: 0.8, zone: "chroma", eyes: "#d8ffc5", scale: 1 },
      { x: 0.73, y: 0.32, phase: 3.2, zone: "prism", eyes: "#ecd4ff", scale: 0.92 },
    ];

    for (const predator of predators) {
      const palette = levels[predator.zone];
      const x = (predator.x + Math.sin(time * 0.22 + predator.phase) * 0.012) * width;
      const y = (predator.y + Math.cos(time * 0.27 + predator.phase) * 0.009) * height;
      const silhouetteAlpha = 0.1 + pressure * 0.19 + tideReveal * 0.045;
      context.save();
      context.translate(x, y);
      context.scale(predator.scale, predator.scale);
      context.globalAlpha = silhouetteAlpha;
      context.fillStyle = `rgb(${palette.trees})`;
      context.beginPath();
      context.moveTo(-26, 10);
      context.quadraticCurveTo(-35, 1, -25, -8);
      context.lineTo(-16, -6);
      context.quadraticCurveTo(-11, -18, 0, -12);
      context.quadraticCurveTo(11, -18, 16, -6);
      context.lineTo(25, -8);
      context.quadraticCurveTo(35, 1, 26, 10);
      context.quadraticCurveTo(2, 18, -26, 10);
      context.fill();

      context.globalAlpha = silhouetteAlpha * 0.65;
      context.fillStyle = palette.leaves[1];
      for (const patch of [[-17, 5, 7], [0, 9, 8], [17, 4, 6]]) {
        context.beginPath();
        context.ellipse(patch[0], patch[1], patch[2], 3, patch[0] * 0.025, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = 0.08 + pressure * 0.48 + tideReveal * 0.08;
      context.fillStyle = predator.eyes;
      context.shadowColor = predator.eyes;
      context.shadowBlur = 4 + pressure * 9;
      for (const eyeOffset of [-8, 8]) {
        context.beginPath();
        context.ellipse(eyeOffset, -2, 2.1, 1.1, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
  }

  function drawPredatorEyes(time) {
    const eyes = [
      { x: 0.065, y: 0.46, spacing: 8, color: "#ffc46f", phase: 0.4 },
      { x: 0.94, y: 0.39, spacing: 10, color: "#8df2d1", phase: 2.3 },
      { x: 0.65, y: 0.29, spacing: 9, color: "#d0a6ff", phase: 4.7 },
    ];

    for (const pair of eyes) {
      const x = pair.x * width;
      const y = pair.y * height;
      const shimmer = (Math.sin(time * 0.7 + pair.phase) + 1) * 0.5;
      const blinking = Math.sin(time * 1.7 + pair.phase) > 0.96;
      const eyeHeight = blinking ? 0.45 : 1.25 + shimmer * 1.1;
      const pressureRatio = predatorPressure / predatorPressureLimit;
      context.save();
      context.globalAlpha = 0.24 + shimmer * 0.3 + pressureRatio * 0.25;
      context.shadowColor = pair.color;
      context.shadowBlur = 5 + shimmer * 8 + pressureRatio * 14;
      for (const side of [-1, 1]) {
        const eyeX = x + side * pair.spacing;
        context.fillStyle = "rgba(2, 8, 10, 0.92)";
        context.beginPath();
        context.ellipse(eyeX, y, 4.8, eyeHeight + 1.6, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = pair.color;
        context.beginPath();
        context.ellipse(eyeX, y, 2.7, eyeHeight, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
  }

  function drawForegroundFoliage(time) {
    const shades = ["#0b211f", "#102a25", "#15342a"];
    context.save();
    for (let index = 0; index < 18; index += 1) {
      const x = width * (index / 17);
      const y = height * (index % 2 === 0 ? 0.01 : 0.055);
      const scale = 0.48 + ((index * 7) % 5) * 0.09;
      const sway = Math.sin(time * 0.32 + index) * 0.07;
      const color = shades[index % shades.length];
      drawLeaf(x, y, scale, index % 2 === 0 ? 1 : -1, color, sway - 0.18);
      drawLeaf(x + 12 * (index % 2 === 0 ? 1 : -1), y + 9, scale * 0.66, index % 2 === 0 ? -1 : 1, color, sway + 0.24);
    }

    for (let side = 0; side < 2; side += 1) {
      const x = side === 0 ? 4 : width - 4;
      const flip = side === 0 ? 1 : -1;
      for (let index = 0; index < 5; index += 1) {
        const y = height * (0.18 + index * 0.16);
        drawLeaf(x, y, 0.68 + (index % 2) * 0.13, flip, shades[(index + side) % shades.length], Math.sin(time * 0.28 + index) * 0.09);
      }
    }
    context.restore();
  }

  function drawShard(shard, time) {
    const bob = Math.sin(time * 2.4 + shard.phase) * 5;
    const x = shard.x;
    const y = shard.y + bob;
    context.save();
    context.translate(x, y);
    context.rotate(time * 0.65 + shard.phase);
    context.shadowColor = "#eaff9b";
    context.shadowBlur = 20;
    context.fillStyle = "#eaff9b";
    context.beginPath();
    context.moveTo(0, -11);
    context.lineTo(8, 0);
    context.lineTo(0, 11);
    context.lineTo(-8, 0);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "rgba(255, 255, 226, 0.85)";
    context.beginPath();
    context.moveTo(0, -6);
    context.lineTo(3, 0);
    context.lineTo(0, 6);
    context.lineTo(-3, 0);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawMoveTarget(time) {
    if (!moveTarget) return;
    const pulse = 8 + Math.sin(time * 6) * 2;
    context.save();
    context.globalAlpha = 0.8;
    context.strokeStyle = "#eaff9b";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(moveTarget.x, moveTarget.y, pulse, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 0.45;
    context.beginPath();
    context.arc(moveTarget.x, moveTarget.y, pulse + 5, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(moveTarget.x - 3, moveTarget.y);
    context.lineTo(moveTarget.x + 3, moveTarget.y);
    context.moveTo(moveTarget.x, moveTarget.y - 3);
    context.lineTo(moveTarget.x, moveTarget.y + 3);
    context.stroke();
    context.restore();
  }

  function drawChameleon(time) {
    const movement = Math.hypot(player.vx, player.vy);
    const pigment = player.pigment;
    const moving = movement > 12;
    const gait = moving ? Math.sin(time * 13) : Math.sin(time * 2.4) * 0.12;
    const bob = moving ? Math.abs(Math.sin(time * 13)) * 2.2 : Math.sin(time * 2.4) * 0.8;
    const blink = Math.sin(time * 0.8 + 1) > 0.985;

    context.save();
    context.globalAlpha = 0.22;
    context.fillStyle = "#102a27";
    context.beginPath();
    context.ellipse(player.x, player.y + 23, 31, 7, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.save();
    context.translate(player.x, player.y - bob);
    context.rotate(Math.max(-0.13, Math.min(0.13, player.vy / player.speed * 0.13)));
    context.scale(player.facing, 1);

    context.strokeStyle = pigment.tail;
    context.lineWidth = 8.5;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-19, 2);
    context.bezierCurveTo(-35, -8 + gait * 0.45, -48, 17 + gait * 0.35, -29, 17);
    context.bezierCurveTo(-13, 17, -23, 3, -33, 8);
    context.stroke();

    for (const [legX, phase] of [[-14, 0], [12, Math.PI]]) {
      const step = moving ? Math.sin(time * 13 + phase) * 4.5 : 0;
      context.strokeStyle = pigment.limb;
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(legX, 9);
      context.quadraticCurveTo(legX + step * 0.5, 14, legX + step, 17);
      context.stroke();
      context.fillStyle = pigment.foot;
      context.beginPath();
      context.ellipse(legX + step, 18, 5, 3, 0, 0, Math.PI * 2);
      context.fill();
    }

    const body = context.createLinearGradient(-17, -13, 20, 20);
    body.addColorStop(0, pigment.bodyStart);
    body.addColorStop(0.48, pigment.bodyMid);
    body.addColorStop(1, pigment.bodyEnd);
    context.fillStyle = body;
    context.beginPath();
    context.ellipse(0, 3, 27, 17, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = pigment.belly;
    context.beginPath();
    context.ellipse(2, 10, 17, 8, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = pigment.body;
    context.beginPath();
    context.ellipse(18, -9, 15, 13, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = pigment.body;
    context.beginPath();
    context.ellipse(29, -6, 9, 6, 0.08, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = pigment.eye;
    context.beginPath();
    context.ellipse(22, -16, 8, blink ? 1.5 : 8, 0, 0, Math.PI * 2);
    context.fill();
    if (!blink) {
      const look = Math.max(-1.5, Math.min(1.5, player.vx * player.facing / player.speed * 1.5));
      context.fillStyle = "#213b2d";
      context.beginPath();
      context.arc(23 + look, -16, 3.2, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#f3f4dc";
      context.beginPath();
      context.arc(24 + look, -17, 1.1, 0, Math.PI * 2);
      context.fill();
    }

    context.fillStyle = pigment.mark;
    for (const spot of [[-10, -1], [1, -7], [5, 4], [-3, 7]]) {
      context.beginPath();
      context.arc(spot[0], spot[1], 2.1, 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = "rgba(39, 82, 45, 0.7)";
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(31, -3);
    context.quadraticCurveTo(35, 0, 31, 1);
    context.stroke();
    context.restore();
  }

  function burst(x, y, color = "#eaff9b") {
    for (let index = 0; index < 10; index += 1) {
      const angle = (Math.PI * 2 * index) / 10;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * (35 + Math.random() * 45),
        vy: Math.sin(angle) * (35 + Math.random() * 45),
        life: 0.55,
        color,
      });
    }
  }

  function drawParticles(delta) {
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }
      context.globalAlpha = Math.min(particle.life * 2, 1);
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, 2.2, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function getWaterCurrentStrength(x, y) {
    const eastward = Math.min(1, Math.max(0, (x - width * 0.58) / (width * 0.08)));
    const enteringWater = Math.min(1, Math.max(0, (y - height * 0.67) / (height * 0.08)));
    const leavingWater = Math.min(1, Math.max(0, (height * 0.97 - y) / (height * 0.08)));
    return eastward * enteringWater * leavingWater;
  }

  function update(delta) {
    if (moveTarget?.relayId) {
      const targetRelay = relays.find((relay) => relay.id === moveTarget.relayId);
      if (!targetRelay || isRelaySynced(targetRelay)) {
        moveTarget = null;
      } else {
        const targetPosition = getRelayPosition(targetRelay);
        moveTarget.x = targetPosition.x;
        moveTarget.y = targetPosition.y;
      }
    }

    let horizontal = 0;
    let vertical = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) horizontal -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) horizontal += 1;
    if (keys.has("ArrowUp") || keys.has("w")) vertical -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) vertical += 1;

    if (horizontal !== 0 || vertical !== 0) {
      moveTarget = null;
      const magnitude = Math.hypot(horizontal, vertical);
      horizontal /= magnitude;
      vertical /= magnitude;
      if (horizontal !== 0) player.facing = Math.sign(horizontal);
    } else if (moveTarget) {
      const targetX = moveTarget.x - player.x;
      const targetY = moveTarget.y - player.y;
      const distance = Math.hypot(targetX, targetY);
      if (distance <= 8) {
        if (!moveTarget.relayId) moveTarget = null;
      } else {
        const targetSpeed = Math.min(player.speed, distance * 3.2);
        horizontal = (targetX / distance) * targetSpeed / player.speed;
        vertical = (targetY / distance) * targetSpeed / player.speed;
        if (Math.abs(horizontal) > 0.01) player.facing = Math.sign(horizontal);
      }
    }

    const easing = 1 - Math.exp(-13 * delta);
    const tide = getTide(elapsed);
    const currentDrift = getWaterCurrentStrength(player.x, player.y) * tide.direction * waterCurrentSpeed;
    player.vx += (horizontal * player.speed + currentDrift - player.vx) * easing;
    player.vy += (vertical * player.speed - player.vy) * easing;
    if (horizontal === 0 && Math.abs(player.vx) < 1) player.vx = 0;
    if (vertical === 0 && Math.abs(player.vy) < 1) player.vy = 0;

    player.x += player.vx * delta;
    player.y += player.vy * delta;
    if (player.x < 44 || player.x > width - 44) {
      player.x = Math.min(Math.max(player.x, 44), width - 44);
      player.vx = 0;
    }
    if (player.y < 30 || player.y > height - 34) {
      player.y = Math.min(Math.max(player.y, 30), height - 34);
      player.vy = 0;
    }

    updateRelayTarget();

    for (let index = shards.length - 1; index >= 0; index -= 1) {
      const shard = shards[index];
      if (Math.hypot(player.x - shard.x, player.y - shard.y) < 34) {
        burst(shard.x, shard.y);
        shards.splice(index, 1, createShard());
        collected += 1;
        shardCounter.textContent = String(collected).padStart(2, "0");
      }
    }
    elapsed += delta;
    const totalSeconds = Math.floor(elapsed);
    timeCounter.textContent = `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
  }

  function frame(timestamp) {
    const delta = Math.min((timestamp - (lastFrame || timestamp)) / 1000, 0.04);
    lastFrame = timestamp;
    if (gameState === "playing") update(delta);
    updateRhythmVisuals(timestamp);
    updateTideStatus(elapsed);
    drawJungle(elapsed);
    drawFinalStageVines(elapsed);
    drawCamouflagedPredators(elapsed);
    drawPredatorEyes(elapsed);
    drawForegroundFoliage(elapsed);
    drawGlowPlants(elapsed);
    drawRelayNetwork(elapsed);
    for (const shard of shards) drawShard(shard, elapsed);
    drawMoveTarget(elapsed);
    drawChameleon(elapsed);
    drawParticles(delta);
    window.requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const isInteractiveTarget = event.target instanceof Element
      && event.target.closest("button, a, input, select, textarea");
    if (isInteractiveTarget) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(key)) {
      event.preventDefault();
    }
    if (gameState === "playing" && (key === " " || key === "e")) {
      if (!event.repeat) attemptRelayActivation(performance.now());
      return;
    }
    keys.add(key);
  });

  window.addEventListener("keyup", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
  });

  window.addEventListener("blur", () => keys.clear());
  canvas.addEventListener("pointerdown", (event) => {
    if (gameState !== "playing" || event.button !== 0) return;
    const bounds = canvas.getBoundingClientRect();
    const targetX = ((event.clientX - bounds.left) / bounds.width) * width;
    const targetY = ((event.clientY - bounds.top) / bounds.height) * height;
    const clickedRelay = relays.find((relay) => {
      const position = getRelayPosition(relay);
      return Math.hypot(position.x - targetX, position.y - targetY) < 27;
    });
    if (clickedRelay) {
      keys.clear();
      if (isRelaySynced(clickedRelay)) {
        targetRelayId = null;
        moveTarget = null;
        setRelayGuidance(`${clickedRelay.id.toUpperCase()} RELAY IS ALREADY SYNCED`, "success", 1100);
        return;
      }

      targetRelayId = clickedRelay.id;
      const position = getRelayPosition(clickedRelay);
      const distance = Math.hypot(player.x - position.x, player.y - position.y);
      if (distance <= 42) {
        moveTarget = null;
        attemptRelayActivation(performance.now());
      } else {
        moveTarget = { relayId: clickedRelay.id, x: position.x, y: position.y };
        setRelayGuidance(`APPROACH ${clickedRelay.id.toUpperCase()} RELAY`);
      }
      return;
    }

    const clickedShard = shards.find((shard) => Math.hypot(shard.x - targetX, shard.y - targetY) < 25);
    targetRelayId = null;
    moveTarget = {
      x: Math.min(Math.max(clickedShard ? clickedShard.x : targetX, 44), width - 44),
      y: Math.min(Math.max(clickedShard ? clickedShard.y : targetY, 30), height - 34),
    };
    keys.clear();
    setRelayGuidance("CLICK A RELAY TO SET A TARGET");
  });

  document.querySelectorAll("[data-direction]").forEach((button) => {
    const directionKeys = {
      up: "ArrowUp",
      down: "ArrowDown",
      left: "ArrowLeft",
      right: "ArrowRight",
    };
    const key = directionKeys[button.dataset.direction];
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      moveTarget = null;
      keys.add(key);
    });
    const release = () => keys.delete(key);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  function startGame() {
    if (victoryDialog.open) victoryDialog.close();
    if (defeatDialog.open) defeatDialog.close();
    instructionsDialog.close();
    menu.hidden = true;
    document.body.classList.add("is-playing");
    gameState = "playing";
    keys.clear();
    collected = 0;
    elapsed = 0;
    updateTideStatus(elapsed);
    player.x = width * 0.5;
    player.y = height * 0.62;
    player.vx = 0;
    player.vy = 0;
    player.pigment = pigments.canopy;
    targetRelayId = null;
    relaySequenceIndex = 0;
    predatorPressure = 0;
    updatePredatorPressure();
    relayFeedbackUntil = 0;
    moveTarget = null;
    for (const relay of relays) {
      relay.hitCount = 0;
      relay.syncedTide = null;
    }
    shards.length = 0;
    particles.length = 0;
    for (let index = 0; index < 3; index += 1) shards.push(createShard());
    shardCounter.textContent = "00";
    timeCounter.textContent = "00:00";
    setRelayGuidance(getRelayStepGuidance(1, getNextRelay()));
    startRhythm();
    canvas.focus();
  }

  function showLevelVictory() {
    gameState = "complete";
    stopRhythm();
    keys.clear();
    targetRelayId = null;
    moveTarget = null;
    victoryTime.textContent = timeCounter.textContent;
    victoryShards.textContent = shardCounter.textContent;
    victoryDialog.showModal();
    victoryMenuButton.focus();
  }

  function showLevelDefeat() {
    gameState = "caught";
    stopRhythm();
    keys.clear();
    targetRelayId = null;
    moveTarget = null;
    defeatTime.textContent = timeCounter.textContent;
    defeatRelays.textContent = `${relaySequenceIndex}/6`;
    defeatPressure.textContent = `${predatorPressure}/${predatorPressureLimit}`;
    defeatDialog.showModal();
    defeatRetryButton.focus();
  }

  function showMenu() {
    gameState = "menu";
    if (victoryDialog.open) victoryDialog.close();
    if (defeatDialog.open) defeatDialog.close();
    stopRhythm();
    keys.clear();
    targetRelayId = null;
    moveTarget = null;
    menu.hidden = false;
    document.body.classList.remove("is-playing");
  }

  startButton.addEventListener("click", startGame);
  dialogStartButton.addEventListener("click", startGame);
  menuButton.addEventListener("click", showMenu);
  replayButton.addEventListener("click", startGame);
  victoryMenuButton.addEventListener("click", showMenu);
  defeatRetryButton.addEventListener("click", startGame);
  defeatMenuButton.addEventListener("click", showMenu);
  instructionsButton.addEventListener("click", () => instructionsDialog.showModal());
  rhythmToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundButton();
    rhythmStatus.textContent = "";
    if (soundEnabled && rhythmActive) {
      startAudio();
    } else if (audioScheduler !== null) {
      window.clearInterval(audioScheduler);
      audioScheduler = null;
    }
  });

  document.querySelectorAll("[data-level]").forEach((option) => {
    option.addEventListener("click", () => {
      selectedLevel = option.dataset.level;
      document.querySelectorAll("[data-level]").forEach((levelOption) => {
        const isSelected = levelOption === option;
        levelOption.classList.toggle("is-selected", isSelected);
        levelOption.setAttribute("aria-checked", String(isSelected));
      });
    });
  });

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  window.requestAnimationFrame(frame);
})();