"use strict";

const overviewVersion = "8d19d4dd6f";

const skillDoFs = {
  "standup-mass": 29,
  "backflip-rooftop": 29,
  "carry-kitting": 73,
  "rough-forest": 18,
  "stairs-factory": 18,
  "h2-factory": 18,
  "g1-factory": 18,
  "reach-kitchen": 32,
  "grasp-kitchen": 32,
  "lift-kitchen": 32,
  "flower": 32,
  "repose-kitchen": 30,
  "fmb-assembly": 30,
  "barbox-gym": 29,
  "rizon-physx-v4": 29,
};

const media = {
  "monkey-bars": ["Monkey-Bar Traversal", "Recorded H2 traversal in simulation · modeled grip support"],
  "fmb-assembly": ["Peg Insertion", "Recorded H2 insertion policy in simulation"],
  "barbox-gym": ["Feet Box Lift", "Recorded bar-hanging and box-lifting policy in simulation"],
  film: [
    "DexScale: A Disaggregated, Live-Editable Framework for Continual Robot Learning at Scale",
    "Overview Video · 3:36 · captions available",
  ],
  "live-edit": [
    "One live-edit example: Box Carry reward refinement",
    "Box Carry workflow · the later policy is shown after further training",
  ],
  "carry-before": ["Box Carry — before refinement", "Recorded H2 policy"],
  "carry-kitting": ["Box Carry", "Recorded H2 policy in a kitting hall simulation"],
  "carry-after": [
    "Box Carry — after further training",
    "A later recorded H2 policy; separate recordings do not isolate the effect of one reward edit",
  ],
  "backflip-before": ["Backflip — before refinement", "Recorded H2 policy"],
  "backflip-after": ["Backflip", "Recorded H2 policy"],
  "backflip-rooftop": ["Backflip", "Recorded H2 policy · 0.25× speed"],
  flower: ["Flower Pick-Up", "Fine-tuned from an earlier H2 policy in simulation"],
  "lift-kitchen": ["Lift", "Recorded H2 apple-lift policy in kitchen simulation"],
  "reach-kitchen": ["Reach", "Recorded H2 policy in kitchen simulation"],
  "grasp-kitchen": ["Grasp", "Recorded H2 policy in kitchen simulation"],
  "repose-kitchen": ["Repose", "Recorded H2 policy in kitchen simulation"],
  reach: ["Reach", "Reach, Grasp and Repose use one shared H2 policy"],
  grasp: ["Grasp", "Reach, Grasp and Repose use one shared H2 policy"],
  reorient: ["Repose", "Reach, Grasp and Repose use one shared H2 policy"],
  "stairs-factory": ["Stair Climbing", "Recorded H2 policy in factory simulation"],
  "standup-mass": ["Stand Up", "Recorded H2 recovery policy · 0.25× speed"],
  "h2-factory": ["H2 Flat-Terrain Walking", "Recorded H2 locomotion in factory simulation"],
  "g1-factory": ["G1 Flat-Terrain Walking", "Recorded G1 locomotion in factory simulation"],
  "rough-forest": ["Rough-Terrain Walking", "Recorded H2 policy in forest rubble simulation"],
  "rizon-physx-v4": ["Rizon–Sharpa Lift", "Recorded Rizon–Sharpa policy in PhysX simulation"],
  "rizon-newton": ["Rizon–Sharpa Lift — Newton", "Recorded Rizon–Sharpa lifting teacher"],
  "rizon-rtx": ["RTX rendering", "Rizon–Sharpa student stereo observations · left and right cameras"],
  "rizon-warp": ["Warp rendering", "Rizon–Sharpa student stereo observations · left and right cameras"],
  dashboard: ["Inside the DexScale fleet", ""],
};

const skillControlLabels = Object.fromEntries(
  Object.entries(skillDoFs).map(([key, dof]) => [key, `${dof} controlled DoF`]),
);
skillControlLabels["monkey-bars"] = "29 body DoF + 2 grip controls";
Object.entries(skillControlLabels).forEach(([key, label]) => {
  media[key][1] += ` · ${label}`;
});
media["rizon-physx-v4"][1] += " through a geometric fabric";

const sourceGroups = {
  tasks: {
    clips: [
      ["reach-kitchen", "Reach"],
      ["grasp-kitchen", "Grasp"],
      ["repose-kitchen", "Repose"],
    ],
    policy: "Shared Policy",
    caption:
      "Reach, Grasp and Repose contribute experience to the same policy.",
  },
  physics: {
    clips: [
      ["rizon-physx-v4", "PhysX"],
      ["rizon-newton", "Newton"],
    ],
    policy: "Shared Policy",
    caption:
      "Rizon–Sharpa Lift recordings show different objects in PhysX and Newton.",
  },
  renderers: {
    clips: [
      ["rizon-rtx", "RTX · left camera", "rizon-rtx-left"],
      ["rizon-warp", "Warp · left camera", "rizon-warp-left"],
    ],
    policy: "Shared Policy",
    caption:
      "Left-camera observations from RTX and Newton Warp recordings. Expand either view to see both stereo cameras.",
  },
};

const panels = document.querySelector("#source-panels");
Object.entries(sourceGroups).forEach(([name, group]) => {
  const panel = document.createElement("div");
  panel.id = `panel-${name}`;
  panel.className = "source-panel";
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", `tab-${name}`);
  panel.hidden = name !== "tasks";
  panel.innerHTML = `<div class="source-clips ${group.clips.length === 2 ? "two-clips" : ""}">${group.clips.map(([key, label, preview = key]) => `<div class="source-card"><video class="ambient-video" data-src="media/${preview}.mp4?v=20261130-grasp" data-poster="media/${preview}.webp?v=20261130-grasp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><span class="source-label"><span class="signal-dot"></span>${label}</span><button class="video-expand" data-video="${key}" type="button" aria-label="Watch ${label}">↗</button></div>`).join("")}</div><div class="source-connection" aria-hidden="true"></div><div class="shared-policy">${group.policy}</div><p class="source-caption">${group.caption}</p>`;
  panels.append(panel);
});

const skills = [
  ["monkey-bars", "Monkey-Bar Traversal", ""],
  ["rizon-physx-v4", "Rizon–Sharpa Lift", ""],
  ["fmb-assembly", "Peg Insertion", ""],
  ["barbox-gym", "Feet Box Lift", ""],
  ["flower", "Flower Pick-Up", ""],
  ["lift-kitchen", "Lift", ""],
  ["reach-kitchen", "Reach", ""],
  ["grasp-kitchen", "Grasp", ""],
  ["repose-kitchen", "Repose", ""],
  ["g1-factory", "G1 Flat-Terrain Walking", ""],
  ["backflip-rooftop", "Backflip", "0.25× speed"],
  ["carry-kitting", "Box Carry", ""],
  ["stairs-factory", "Stair Climbing", ""],
  ["h2-factory", "H2 Flat-Terrain Walking", ""],
  ["rough-forest", "Rough-Terrain Walking", ""],
  ["standup-mass", "Stand Up", "0.25× speed"],
];
const speedLabelVersions = {"grasp-kitchen": "725c230d51", "fmb-assembly": "ed7fcc708e", "barbox-gym": "474201f607", "standup-mass": "66ca847130", "backflip-rooftop": "876c9f8e1f"};
const skillsGrid = document.querySelector("#skills-grid");
skills.forEach(([key, title, speed]) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "skill-card";
  card.dataset.video = key;
  card.setAttribute("aria-label", `Watch ${title}`);
  card.innerHTML = `<video data-hover-video data-src="media/${key}.mp4${speedLabelVersions[key] ? `?v=${speedLabelVersions[key]}` : ""}" data-poster="media/${key}.webp${speedLabelVersions[key] ? `?v=${speedLabelVersions[key]}` : ""}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><span class="skill-caption"><span><strong>${title}</strong><small>${skillControlLabels[key]}${speed ? ` · ${speed}` : ""}</small></span><span class="skill-play" aria-hidden="true">▶</span></span>`;
  skillsGrid.append(card);
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let motionPaused = reducedMotion.matches;
let videoDialogOpen = false;
const visibleVideos = new Set();
const ambientVideos = [...document.querySelectorAll(".ambient-video")];
const previewVideos = [...document.querySelectorAll("[data-hover-video]")];
const backgroundVideos = [...ambientVideos, ...previewVideos];
const motionButton = document.querySelector(".motion-toggle");

const posterObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.poster = entry.target.dataset.poster;
      posterObserver.unobserve(entry.target);
    }
  },
  { rootMargin: "500px" },
);
document
  .querySelectorAll("video[data-poster]")
  .forEach((video) => posterObserver.observe(video));

const releaseTimers = new WeakMap();
const resumePositions = new WeakMap();
function cancelRelease(video) {
  clearTimeout(releaseTimers.get(video));
  releaseTimers.delete(video);
}
function releaseOffscreenVideo(video) {
  if (releaseTimers.has(video) || !video.getAttribute("src")) return;
  releaseTimers.set(video, setTimeout(() => {
    releaseTimers.delete(video);
    if (visibleVideos.has(video) && !document.hidden && !video.closest("[hidden]")) return;
    resumePositions.set(video, video.currentTime);
    video.pause();
    video.removeAttribute("src");
    video.load();
  }, 1200));
}
function loadVideo(video) {
  cancelRelease(video);
  if (!video.getAttribute("src")) {
    const position = resumePositions.get(video);
    if (position > 0) {
      video.addEventListener("loadedmetadata", () => {
        if (position < video.duration) video.currentTime = position;
      }, { once: true });
      resumePositions.delete(video);
    }
    video.src = video.dataset.src;
    video.load();
  }
}

function playVideo(video) {
  if (
    motionPaused ||
    videoDialogOpen ||
    document.hidden ||
    !visibleVideos.has(video) ||
    video.closest("[hidden]")
  )
    return;
  loadVideo(video);
  video.play().catch(() => {
    /* A browser may require an explicit gesture; the poster remains available. */
  });
}

function updatePlayback() {
  backgroundVideos.forEach((video) => {
    const requested =
      !video.hasAttribute("data-hover-video") ||
      video.closest(".skill-card").matches(":focus") ||
      video.dataset.hoverReady === "true";
    if (
      requested &&
      visibleVideos.has(video) &&
      !motionPaused &&
      !videoDialogOpen &&
      !document.hidden &&
      !video.closest("[hidden]")
    )
      playVideo(video);
    else {
      video.pause();
      if (!visibleVideos.has(video) || document.hidden || video.closest("[hidden]"))
        releaseOffscreenVideo(video);
      else cancelRelease(video);
    }
  });
}

function setMotionPaused(paused) {
  motionPaused = paused;
  document.body.classList.toggle("motion-paused", paused);
  motionButton.setAttribute("aria-pressed", String(paused));
  motionButton.setAttribute(
    "aria-label",
    paused ? "Play background motion" : "Pause background motion",
  );
  if (paused)
    document
      .querySelectorAll("[data-hover-video]")
      .forEach((video) => video.pause());
  updatePlayback();
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleVideos.add(entry.target);
      else visibleVideos.delete(entry.target);
    });
    updatePlayback();
  },
  { threshold: 0.12 },
);
backgroundVideos.forEach((video) => observer.observe(video));
motionButton.addEventListener("click", () => setMotionPaused(!motionPaused));
reducedMotion.addEventListener("change", (event) =>
  setMotionPaused(event.matches),
);
document.addEventListener("visibilitychange", () => {
  updatePlayback();
  if (document.hidden)
    document
      .querySelectorAll("[data-hover-video]")
      .forEach((video) => video.pause());
});
setMotionPaused(motionPaused);

document.querySelectorAll(".skill-card").forEach((card) => {
  const video = card.querySelector("video");
  let hoverTimer;
  card.addEventListener("mouseenter", () => {
    hoverTimer = setTimeout(() => {
      video.dataset.hoverReady = "true";
      updatePlayback();
    }, 180);
  });
  card.addEventListener("mouseleave", () => {
    clearTimeout(hoverTimer);
    delete video.dataset.hoverReady;
    updatePlayback();
  });
  ["focus", "blur"].forEach((event) => card.addEventListener(event, updatePlayback));
});

const dialog = document.querySelector("#video-dialog");
const dialogVideo = document.querySelector("#dialog-video");
let previousFocus;
function openVideo(key) {
  const [title, description] = media[key];
  const version = key === "film" || key === "live-edit" ? `?v=${overviewVersion}` : speedLabelVersions[key] ? `?v=${speedLabelVersions[key]}` : "";
  previousFocus = document.activeElement;
  videoDialogOpen = true;
  updatePlayback();
  document
    .querySelectorAll("[data-hover-video]")
    .forEach((video) => video.pause());
  document.querySelector("#video-title").textContent = title;
  document.querySelector("#video-description").textContent = description;
  document.querySelector("#video-music-credit").hidden = key !== "film";
  document.querySelector(".video-error").hidden = true;
  document.querySelector("#video-download").href = `media/${key}.mp4${version}`;
  dialogVideo.querySelectorAll("track").forEach((track) => track.remove());
  if (key === "film") {
    const track = document.createElement("track");
    track.kind = "captions";
    track.label = "English";
    track.srclang = "en";
    track.src = `media/film.vtt${version}`;
    dialogVideo.append(track);
  }
  dialogVideo.poster = `media/${key}.webp${version}`;
  dialogVideo.src = `media/${key}.mp4${version}`;
  dialog.showModal();
  document.body.classList.add("modal-open");
  dialogVideo.play().catch(() => {
    /* Native controls allow playback when autoplay is restricted. */
  });
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-video]");
  if (trigger) openVideo(trigger.dataset.video);
});
dialog
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("close", () => {
  dialogVideo.pause();
  dialogVideo.removeAttribute("src");
  dialogVideo.load();
  videoDialogOpen = false;
  document.body.classList.remove("modal-open");
  updatePlayback();
  previousFocus?.focus();
});
dialogVideo.addEventListener("error", () => {
  if (dialogVideo.getAttribute("src"))
    document.querySelector(".video-error").hidden = false;
});

const tabs = [...document.querySelectorAll("[data-source]")];
function selectTab(selected) {
  tabs.forEach((tab) => {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.querySelector(`#panel-${tab.dataset.source}`).hidden = !active;
  });
  updatePlayback();
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    let next;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft")
      next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});

const editButton = document.querySelector("#apply-edit");
const workspace = document.querySelector("#edit-workspace");
const carryVideo = document.querySelector("#carry-video");
const carryButtons = [...document.querySelectorAll("[data-carry]")];

function selectCarryRecording(version) {
  carryVideo.pause();
  carryVideo.removeAttribute("src");
  carryVideo.dataset.src = `media/carry-${version}.mp4`;
  carryVideo.poster = `media/carry-${version}.webp`;
  carryVideo.load();
  carryButtons.forEach((button) =>
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.carry === version),
    ),
  );
  document.querySelector("#carry-label").textContent =
    version === "before" ? "Before refinement" : "After further training";
  document.querySelector("#carry-note").hidden = version !== "after";
  updatePlayback();
}

carryButtons.forEach((button) =>
  button.addEventListener("click", () =>
    selectCarryRecording(button.dataset.carry),
  ),
);
document.querySelector("#compare-carry").addEventListener("click", () => {
  selectCarryRecording("after");
  carryButtons[1].focus({ preventScroll: true });
});

let editTimers = [];
function setEditPhase(phase, status) {
  workspace.dataset.phase = phase;
  document.querySelector("#edit-status").textContent = status;
  const reward = document.querySelector("#collector-reward");
  const state = document.querySelector("#collector-state");
  if (phase === "ready" || phase === "editing") {
    reward.textContent = "Reward v1";
    state.textContent = "Collecting";
  }
  if (phase === "swapping") {
    reward.textContent = "Reward v2";
    state.textContent = "Applying edit";
  }
  if (phase === "complete") {
    reward.textContent = "Reward v2";
    state.textContent = "Collecting";
  }
}
editButton.addEventListener("click", () => {
  editTimers.forEach(clearTimeout);
  selectCarryRecording("before");
  if (workspace.dataset.phase === "complete") {
    setEditPhase("ready", "Preparing another edit.");
    // Commit the reset before animating the next revision.
    workspace.getBoundingClientRect();
  }
  editButton.disabled = true;
  editButton.textContent = "Applying live edit…";
  setEditPhase(
    "editing",
    "Reward v2 prepared. The learner stays in the same run.",
  );
  editTimers = [
    setTimeout(
      () =>
        setEditPhase(
          "swapping",
          "Submitting the reward edit. Simulation, replay and learners stay live.",
        ),
      1300,
    ),
    setTimeout(() => {
      setEditPhase("complete", "New experience now uses the revised reward.");
      editButton.disabled = false;
      editButton.innerHTML =
        'Replay the edit <span aria-hidden="true">↺</span>';
    }, 3700),
  ];
});

const rack = document.querySelector("#rack-grid");
const collectorRange = document.querySelector("#collector-gpus");
const learnerRange = document.querySelector("#learner-gpus");
function updateFleet() {
  const collectors = Number(collectorRange.value);
  // Four separate GPU roles per node: keep a local collector and learner on
  // every active node. This explorer does not imply cross-node replay.
  learnerRange.min = Math.ceil(collectors / 3);
  learnerRange.value = Math.max(
    Number(learnerRange.value),
    Number(learnerRange.min),
  );
  const learners = Number(learnerRange.value);
  const total = collectors + learners;
  const nodes = Math.ceil(total / 4);
  document.querySelector("#collector-value").value = collectors;
  document.querySelector("#learner-value").value = learners;
  document.querySelector("#node-count").textContent = nodes;
  document.querySelector("#available-slots").textContent =
    `${total} / 36 slots allocated`;
  const allocations = Array.from({ length: nodes }, () => [
    "collector",
    "learner",
  ]);
  let c = collectors - nodes,
    l = learners - nodes;
  for (const allocation of allocations) {
    while (allocation.length < 4 && (c || l)) {
      if (c) {
        allocation.push("collector");
        c--;
      } else {
        allocation.push("learner");
        l--;
      }
    }
  }
  rack.innerHTML = Array.from({ length: 9 }, (_, node) => {
    const active = node < nodes;
    const gpuSlots = Array.from({ length: 4 }, (_, slot) => {
      const role = allocations[node]?.[slot];
      return `<span class="gpu ${role || ""}" aria-label="${role || "Unallocated"} GPU">${role === "collector" ? "C" : role === "learner" ? "L" : "·"}</span>`;
    }).join("");
    return `<div class="rack-node ${active ? "active" : ""}"><div class="node-label"><span>NODE ${String(node + 1).padStart(2, "0")}</span><i aria-hidden="true"></i></div><div class="node-gpus">${gpuSlots}</div></div>`;
  }).join("");
}
collectorRange.addEventListener("input", updateFleet);
learnerRange.addEventListener("input", updateFleet);
updateFleet();

const menuButton = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  mobileNav.hidden = !open;
});
mobileNav.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    mobileNav.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }),
);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileNav.hidden) {
    mobileNav.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    menuButton.focus();
  }
});
const highlightSkills = [
  [3, "Flower Pick-Up"],
  [6.75, "Monkey-Bar Traversal"],
  [9.75, "G1 Flat-Terrain Walking"],
  [12.75, "H2 Flat-Terrain Walking"],
  [15.75, "Box Carry"],
  [18.75, "Backflip"],
  [21.75, "Stair Climbing"],
  [30.75, "Feet Box Lift"],
  [Infinity, "Peg Insertion"],
];
document
  .querySelector("#hero-video")
  .addEventListener("timeupdate", (event) => {
    const [, label] = highlightSkills.find(([end]) => event.target.currentTime < end);
    document.querySelector("#hero-skill").textContent = label;
  });

const sectionObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      document
        .querySelectorAll(".desktop-nav a, .mobile-nav a")
        .forEach((link) => {
          if (link.hash === `#${entry.target.id}`)
            link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
    }
  },
  { rootMargin: "-25% 0px -55% 0px" },
);
document
  .querySelectorAll("main > section")
  .forEach((section) => sectionObserver.observe(section));
