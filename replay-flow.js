"use strict";

(() => {
  const root = document.querySelector("#replay-flow");
  if (!root) return;
  root.classList.add("replay-flow-root");
  root.innerHTML = `
    <div class="rf-toolbar">
      <span class="rf-live"><i></i><span>Replay in motion</span></span>
      <div class="rf-add-controls">
        <button type="button" data-add="collector"><span aria-hidden="true">＋</span> Add collector</button>
        <button type="button" data-add="learner"><span aria-hidden="true">＋</span> Add learner</button>
      </div>
    </div>
    <div class="rf-diagram">
      <svg class="rf-connections" aria-hidden="true"><defs>
        <marker id="rf-arrow-data" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#91cf26"/></marker>
        <marker id="rf-arrow-control" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#e4b46a"/></marker>
      </defs><g class="rf-paths"></g></svg>
      <div class="rf-column rf-collectors"><div class="rf-column-title">Collectors <span data-count="collector">02</span></div><div class="rf-participants"></div></div>
      <div class="rf-center">
        <div class="rf-manager"><span class="rf-manager-icon" aria-hidden="true">⊞</span><div><strong>Slot manager</strong><span>Claims &amp; read leases</span></div><i class="rf-manager-light"></i></div>
        <div class="rf-buffer"><div class="rf-buffer-title"><strong>Shared buffer</strong><span>GPU memory</span></div><div class="rf-shards"></div></div>
      </div>
      <div class="rf-column rf-learners"><div class="rf-column-title">Learners <span data-count="learner">01</span></div><div class="rf-participants"></div></div>
    </div>
    <div class="rf-footer">
      <div class="rf-legend" aria-label="Slot states"><span><i data-state="free"></i>Free</span><span><i data-state="writing"></i>Writing</span><span><i data-state="ready"></i>Ready</span><span><i data-state="reading"></i>Read lease</span></div>
      <div class="rf-playback"><button type="button" data-action="pause" aria-pressed="false">Pause</button><button type="button" data-action="step">Step</button><button type="button" data-action="reset">Reset ↺</button></div>
    </div>
    <p class="rf-announcement" role="status" aria-live="polite"></p>`;

  const collectorsHost = root.querySelector(".rf-collectors .rf-participants");
  const learnersHost = root.querySelector(".rf-learners .rf-participants");
  const shardsHost = root.querySelector(".rf-shards");
  const pathsHost = root.querySelector(".rf-paths");
  const manager = root.querySelector(".rf-manager");
  const pauseButton = root.querySelector('[data-action="pause"]');
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const slotsPerShard = 6;
  let collectors = [], learners = [], shards = [];
  let tick = 0, claimCursor = 0, timer = null, inView = false, localPaused = false;

  function participant(kind, id, attaching) {
    const element = document.createElement("div");
    element.className = `rf-participant rf-${kind}`;
    element.innerHTML = `<span class="rf-device" aria-hidden="true"><i></i><i></i><i></i></span><div class="rf-participant-copy"><strong>${kind === "collector" ? "Collector" : "Learner"} ${id}</strong><span class="rf-participant-status"></span></div><span class="rf-activity" aria-hidden="true"></span>`;
    (kind === "collector" ? collectorsHost : learnersHost).append(element);
    return { id, element, phase: attaching ? "attaching" : "idle", remaining: attaching ? 2 : id, slot: null };
  }

  function addShard(learner) {
    const element = document.createElement("div");
    element.className = "rf-shard";
    element.innerHTML = `<div class="rf-shard-title"><span>Shard ${learner.id}</span><span>L${learner.id} owns</span></div><div class="rf-slots"></div>`;
    const shard = { id: learner.id, element, slots: [] };
    for (let index = 0; index < slotsPerShard; index++) {
      const slotElement = document.createElement("div");
      slotElement.className = "rf-slot";
      slotElement.innerHTML = `<span class="rf-slot-number">${String(index + 1).padStart(2, "0")}</span><div class="rf-slot-payload" aria-hidden="true"><i></i><i></i><i></i></div><span class="rf-slot-state"></span><i class="rf-slot-lease" aria-hidden="true"></i>`;
      element.querySelector(".rf-slots").append(slotElement);
      shard.slots.push({ shard: learner.id, index, element: slotElement, phase: "free", readyAt: 0, reads: 0, progress: 0 });
    }
    shards.push(shard);
    shardsHost.append(element);
    learner.shard = shard;
  }

  function addParticipant(kind, initial = false) {
    const group = kind === "collector" ? collectors : learners;
    if (group.length === 4) return;
    const person = participant(kind, group.length + 1, !initial);
    group.push(person);
    if (kind === "learner" && initial) addShard(person);
    root.querySelector(`[data-add="${kind}"]`).disabled = group.length === 4;
    root.querySelector(`[data-count="${kind}"]`).textContent = String(group.length).padStart(2, "0");
    if (!initial) root.querySelector(".rf-announcement").textContent = `${kind === "collector" ? "Collector" : "Learner"} ${person.id} is joining. ${kind === "learner" ? "Its new shard joins between reads." : "Existing collection continues."}`;
    render();
  }

  function claimSlot() {
    const slots = shards.flatMap((shard) => shard.slots);
    // Reuse only completed, previously read rows after their lease has ended.
    for (const phase of ["free", "ready"]) {
      for (let offset = 0; offset < slots.length; offset++) {
        const index = (claimCursor + offset) % slots.length;
        const slot = slots[index];
        if (slot.phase !== phase) continue;
        if (phase === "ready" && (!slot.reads || tick - slot.readyAt < 3)) continue;
        claimCursor = (index + 1) % slots.length;
        return slot;
      }
    }
    return null;
  }

  function advance() {
    tick++;
    for (const learner of learners) {
      if (learner.phase !== "reading") continue;
      if (--learner.remaining > 0) continue;
      learner.slot.phase = "ready";
      learner.slot.reads++;
      learner.slot.readyAt = tick;
      learner.slot = null;
      learner.phase = "idle";
    }
    for (const learner of learners) {
      if (learner.phase !== "attaching") continue;
      learner.remaining--;
      // Membership changes occur between the synchronized readers' batches.
      if (learner.remaining <= 0 && !learners.some((item) => item.phase === "reading")) {
        learner.phase = "idle";
        addShard(learner);
      }
    }
    for (const collector of collectors) {
      if (collector.phase === "attaching") {
        if (--collector.remaining <= 0) collector.phase = "idle";
        continue;
      }
      if (collector.phase === "claimed") {
        collector.phase = "writing";
        collector.remaining = 3;
        collector.slot.phase = "writing";
        collector.slot.progress = 1 / 3;
        continue;
      }
      if (collector.phase === "writing") {
        collector.remaining--;
        collector.slot.progress = (4 - collector.remaining) / 3;
        if (collector.remaining > 0) continue;
        collector.slot.phase = "ready";
        collector.slot.readyAt = tick;
        collector.slot = null;
        collector.phase = "idle";
        collector.remaining = 1;
        continue;
      }
      if (--collector.remaining > 0) continue;
      const slot = claimSlot();
      if (!slot) continue;
      collector.slot = slot;
      collector.phase = "claimed";
      slot.phase = "claimed";
      slot.reads = 0;
      slot.progress = 0;
    }
    const active = learners.filter((learner) => learner.phase !== "attaching");
    if (active.length && active.every((learner) => learner.phase === "idle")) {
      const batch = active.map((learner) => learner.shard.slots
        .filter((slot) => slot.phase === "ready" && slot.readyAt < tick)
        .sort((a, b) => a.reads - b.reads || a.readyAt - b.readyAt)[0]);
      if (batch.every(Boolean)) {
        active.forEach((learner, index) => {
          learner.phase = "reading";
          learner.remaining = 3;
          learner.slot = batch[index];
          learner.slot.phase = "reading";
        });
      }
    }
    render();
  }

  function render() {
    const status = { attaching: "Connecting…", idle: "Collecting", claimed: "Slot claimed", writing: "Writing", reading: "Reading · leased" };
    for (const collector of collectors) {
      collector.element.dataset.phase = collector.phase;
      collector.element.querySelector(".rf-participant-status").textContent = collector.slot
        ? `${status[collector.phase]} · S${collector.slot.shard}` : status[collector.phase];
    }
    for (const learner of learners) {
      learner.element.dataset.phase = learner.phase;
      const label = learner.phase === "attaching" ? "Joining at boundary…" : learner.phase === "reading" ? "Reading · leased" : `Owns shard ${learner.id}`;
      learner.element.querySelector(".rf-participant-status").textContent = label;
    }
    for (const shard of shards) {
      for (const slot of shard.slots) {
        slot.element.dataset.state = slot.phase;
        slot.element.style.setProperty("--fill", Math.min(1, slot.progress));
        const label = { free: "free", claimed: "claimed", writing: "writing", ready: "ready", reading: "reading" }[slot.phase];
        slot.element.querySelector(".rf-slot-state").textContent = label;
        slot.element.title = `Shard ${slot.shard}, slot ${slot.index + 1}: ${label}${slot.phase === "reading" ? ", protected by a read lease" : ""}`;
      }
    }
    manager.dataset.active = String(collectors.some((collector) => collector.phase === "claimed"));
    drawConnections();
  }

  function drawConnections() {
    const bounds = root.querySelector(".rf-diagram").getBoundingClientRect();
    const vertical = window.innerWidth <= 720;
    function point(element, end) {
      const rect = element.getBoundingClientRect();
      return vertical
        ? { x: rect.left + rect.width / 2 - bounds.left, y: (end ? rect.top : rect.bottom) - bounds.top }
        : { x: (end ? rect.left : rect.right) - bounds.left, y: rect.top + rect.height / 2 - bounds.top };
    }
    function connect(from, to, control) {
      const a = point(from, false), b = point(to, true);
      const bend = vertical ? Math.max(18, Math.abs(b.y - a.y) / 2) : Math.max(24, Math.abs(b.x - a.x) / 2);
      const curve = vertical
        ? `M${a.x},${a.y} C${a.x},${a.y + bend} ${b.x},${b.y - bend} ${b.x},${b.y}`
        : `M${a.x},${a.y} C${a.x + bend},${a.y} ${b.x - bend},${b.y} ${b.x},${b.y}`;
      return `<path class="rf-link ${control ? "rf-link-control" : "rf-link-data"}" d="${curve}" marker-end="url(#rf-arrow-${control ? "control" : "data"})"/>`;
    }
    let paths = "";
    for (const collector of collectors) {
      if (collector.phase === "claimed" || collector.phase === "attaching") paths += connect(collector.element, manager, true);
      if (collector.phase === "writing") paths += connect(collector.element, collector.slot.element, false);
    }
    for (const learner of learners) {
      if (learner.phase === "reading") paths += connect(learner.slot.element, learner.element, false);
      if (learner.phase === "attaching") paths += connect(manager, learner.element, true);
    }
    pathsHost.innerHTML = paths;
  }

  function updatePlayback() {
    const globalPaused = document.body.classList.contains("motion-paused") ||
      (!document.querySelector(".motion-toggle") && reducedMotion.matches);
    const paused = localPaused || globalPaused;
    const playing = !paused && inView && !document.hidden && !document.body.classList.contains("modal-open");
    root.classList.toggle("rf-playing", playing);
    root.classList.toggle("rf-paused", paused);
    root.querySelector(".rf-live span").textContent = paused ? "Replay paused" : "Replay in motion";
    pauseButton.textContent = localPaused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(localPaused));
    pauseButton.disabled = globalPaused;
    pauseButton.title = globalPaused ? "Resume with the page motion control, or use Step" : "";
    if (!playing && timer !== null) { clearInterval(timer); timer = null; }
    if (playing && timer === null) timer = setInterval(advance, 850);
  }

  function reset() {
    collectorsHost.replaceChildren(); learnersHost.replaceChildren(); shardsHost.replaceChildren();
    collectors = []; learners = []; shards = []; tick = 0; claimCursor = 0;
    addParticipant("learner", true);
    addParticipant("collector", true);
    addParticipant("collector", true);
    root.querySelector(".rf-announcement").textContent = "Two collectors and one learner. Six free slots.";
    updatePlayback();
  }

  root.querySelectorAll("[data-add]").forEach((button) => button.addEventListener("click", () => addParticipant(button.dataset.add)));
  pauseButton.addEventListener("click", () => { localPaused = !localPaused; updatePlayback(); });
  root.querySelector('[data-action="step"]').addEventListener("click", () => { localPaused = true; updatePlayback(); advance(); });
  root.querySelector('[data-action="reset"]').addEventListener("click", reset);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updatePlayback(); }, { threshold: 0.08 }).observe(root);
  new ResizeObserver(drawConnections).observe(root);
  new MutationObserver(updatePlayback).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", updatePlayback);
  reducedMotion.addEventListener("change", updatePlayback);
  reset();
})();
