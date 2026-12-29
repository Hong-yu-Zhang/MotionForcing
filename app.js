"use strict";

const media = "assets/media/";
const byId = id => document.getElementById(id);

// Each button group controls one independent comparison.
function connectChoices(attribute, update) {
  const buttons = [...document.querySelectorAll("[data-" + attribute + "]")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
      update(button.getAttribute("data-" + attribute));
    });
  }
}

function playbackIcon(button, playing, title) {
  button.firstElementChild.className = playing ? "pause-icon" : "play-icon";
  button.setAttribute("aria-label", (playing ? "Pause " : "Play ") + title);
}

let hero = byId("hero-video");
const heroPanels = hero.parentElement;
const heroButton = byId("hero-toggle");
const teaserFocus = byId("teaser-focus");
const chapterButtons = [...document.querySelectorAll("[data-teaser]")];
const filmDialog = byId("film-dialog");
const fullFilm = byId("foreground-film");
const filmLink = byId("open-film");
const demoVideo = byId("demo-video");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const teasers = {
  motionforcing: {
    title: "One grasp, three prediction targets",
    asset: "cosmos-targets",
    labels: ["Pixel-based future", "Semantic future", "MotionForcing"],
    caption: "The gripper reaches for the peach. The coral track shows when the peach begins to move with the gripper.",
    alt: "One peach grasp shown as recorded RGB, a color projection of frozen V-JEPA 2 features, and motion-selected tracks.",
    link: "#method", action: "How we select tracks"
  },
  paradigms: {
    title: "Future prediction objectives",
    asset: "cosmos-objectives",
    labels: [],
    caption: "The prediction target changes across policies. VAE uses appearance, V-JEPA and DINO use visual features, and MotionForcing uses point displacements.",
    alt: "Four animated policy diagrams trace the VAE, V-JEPA, DINO and MotionForcing supervision branches.",
    link: "assets/teaser/training-objectives.pdf?v=c3e59b47", action: "View diagram"
  },
  grounded: {
    title: "Selecting tracks by motion",
    asset: "cosmos-tracks",
    labels: ["First frame", "16 × 16 query grid", "Selected trajectories"],
    caption: "The decoder receives all 256 points. Only 34 tracks in this clip meet the motion threshold and contribute to the loss.",
    alt: "A robot reaching for a peach, the full grid and 34 measured trajectories retained for training.",
    link: "#method", action: "How we select tracks"
  },
  attention: {
    title: "Pick up the bowl on the cookie box",
    asset: "bowl-before-grasp",
    labels: ["Observation", "VAE features", "MotionForcing"],
    caption: "Before the grasp, MotionForcing highlights the bowl outlined in coral. The VAE hotspot starts on the tabletop beside the silver dish.",
    alt: "The same grasp in three panels. MotionForcing highlights the bowl on the cookie box while the VAE hotspot starts beside a different dish.",
    link: "assets/teaser/bowl-before-grasp-full.mp4", action: "Watch the full replay",
    replayDetail: "Both probes see the same recorded grasp. In the four observations featured on the homepage, the bowl receives 1.75% of head-camera attention with VAE and 16.13% with the full-image MotionForcing probe."
  }
};
let teaserMode = "motionforcing";
const teaserPlayers = new Map([[teaserMode, hero]]);
let repeatTeaser = false;
let heroWantsPlayback = !reducedMotion.matches && !navigator.connection?.saveData;
let heroVisible = false;

const teaserVersions = {
  "cosmos-targets": "76202afa69e008d7",
  "cosmos-objectives": "007490cac5f1c60c",
  "cosmos-tracks": "ccfa8b3df22076a9"
};
function teaserUrl(key, ext) {
  const asset = teasers[key].asset || key;
  const token = teaserVersions[asset];
  return "assets/teaser/" + asset + "." + ext + (token ? "?v=" + token : "");
}

// One player per tab keeps the short clips buffered across switches.
function teaserPlayer(key) {
  if (!teaserPlayers.has(key)) {
    const video = document.createElement("video");
    video.hidden = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "none";
    video.setAttribute("aria-label", teasers[key].alt);
    heroPanels.append(video);
    teaserPlayers.set(key, video);
  }
  return teaserPlayers.get(key);
}

// A buffered first frame is enough. Only fetch a separate poster for a cold
// selection or when autoplay is off.
function showTeaserPoster(key) {
  const video = teaserPlayer(key);
  if (!video.hasAttribute("poster") && video.readyState < video.HAVE_CURRENT_DATA) {
    video.poster = teaserUrl(key, "webp");
  }
}

function loadTeaser(key) {
  const video = teaserPlayer(key);
  if (video.hasAttribute("src") && !video.error) return;
  video.preload = "auto";
  video.src = teaserUrl(key, "mp4");
}

function warmTeaser(key) {
  if (document.hidden || navigator.connection?.saveData) return;
  if (heroWantsPlayback) loadTeaser(key);
  else showTeaserPoster(key);
}

function updateHero() {
  if (!heroVisible || document.hidden || filmDialog.open || byId("rollout-dialog")?.open || !demoVideo.paused) {
    hero.pause();
    return;
  }
  if (heroWantsPlayback) {
    loadTeaser(teaserMode);
    hero.play().catch(() => {});
  } else {
    hero.pause();
  }
}

function enterHero() {
  updateHero();
  if (!heroVisible || ["slow-2g", "2g"].includes(navigator.connection?.effectiveType)) return;
  for (const key of Object.keys(teasers)) {
    if (key !== teaserMode) warmTeaser(key);
  }
}

function focusTeaser() {
  const selected = teaserFocus.value;
  const canvas = byId("teaser-canvas");
  canvas.classList.toggle("focused", selected !== "all");
  if (selected !== "all") canvas.style.setProperty("--shift", (-100 * Number(selected) / 3) + "%");
  [...byId("teaser-labels").children].forEach((label, index) => {
    label.hidden = selected !== "all" && Number(selected) !== index;
  });
}

function selectTeaser(key) {
  const changed = teaserMode !== key;
  teaserMode = key;
  const item = teasers[key];
  chapterButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.teaser === key)));
  byId("teaser-title").textContent = item.title;
  byId("teaser-caption").textContent = item.caption;
  byId("teaser-track-legend").hidden = !["motionforcing", "grounded"].includes(key);
  byId("teaser-canvas").dataset.mode = key;
  const labels = byId("teaser-labels");
  labels.replaceChildren(...item.labels.map(name => {
    const label = document.createElement("span");
    label.textContent = name;
    return label;
  }));
  labels.hidden = item.labels.length === 0;
  byId("teaser-focus-control").hidden = item.labels.length !== 3;
  teaserFocus.replaceChildren(new Option("All panels", "all"), ...item.labels.map((label, i) => new Option(label, String(i))));
  focusTeaser();
  const link = byId("teaser-link");
  link.textContent = item.action;
  link.href = item.link;
  if (changed) {
    hero.pause();
    hero.hidden = true;
    hero.removeAttribute("id");
    if (hero.currentTime > 0) hero.currentTime = 0;
    hero = teaserPlayer(key);
    showTeaserPoster(key);
    hero.id = "hero-video";
    hero.hidden = false;
  }
  hero.loop = repeatTeaser;
  updateHero();
  playbackIcon(heroButton, !hero.paused, "teaser sequence");
}
teaserFocus.addEventListener("change", focusTeaser);
for (const button of chapterButtons) {
  const key = button.dataset.teaser;
  button.addEventListener("pointerenter", () => warmTeaser(key));
  button.addEventListener("focus", () => warmTeaser(key));
  button.addEventListener("click", () => {
    repeatTeaser = true;
    selectTeaser(key);
  });
}
// Ignore stale events from the previously selected player during rapid switches.
heroPanels.addEventListener("ended", event => {
  if (event.target !== hero || !heroWantsPlayback || repeatTeaser) return;
  const current = chapterButtons.findIndex(button => button.dataset.teaser === teaserMode);
  selectTeaser(chapterButtons[(current + 1) % chapterButtons.length].dataset.teaser);
}, true);
function openAttentionBookmark() {
  if (location.hash !== "#teaser-attention") return;
  heroWantsPlayback = false;
  repeatTeaser = true;
  selectTeaser("attention");
}
selectTeaser("motionforcing");
openAttentionBookmark();
window.addEventListener("hashchange", openAttentionBookmark);
heroButton.hidden = false;
heroButton.addEventListener("click", () => {
  heroWantsPlayback = hero.paused;
  updateHero();
});
for (const event of ["play", "pause"]) {
  heroPanels.addEventListener(event, e => {
    if (e.target === hero) playbackIcon(heroButton, !hero.paused, "teaser sequence");
  }, true);
}
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  enterHero();
}).observe(byId("teaser-canvas"));
document.addEventListener("visibilitychange", enterHero);
reducedMotion.addEventListener("change", () => {
  heroWantsPlayback = !reducedMotion.matches && !navigator.connection?.saveData;
  enterHero();
});

const demoPlay = byId("demo-play");
function playDemo() {
  demoVideo.focus({preventScroll:true});
  demoVideo.play().catch(() => { demoVideo.controls = true; });
}
// Leave native controls available without JS and reveal them on first play.
demoPlay.hidden = false;
demoVideo.controls = false;
demoVideo.addEventListener("click", () => {
  if (!demoVideo.controls) playDemo();
}, {once:true});
demoVideo.addEventListener("play", () => { demoVideo.controls = true; }, {once:true});
demoPlay.addEventListener("click", playDemo);
const filmChapters = [...document.querySelectorAll(".film-chapters [data-start]")];
for (const link of filmChapters) {
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    demoVideo.currentTime = Number(link.dataset.start);
    playDemo();
  });
}
demoVideo.addEventListener("timeupdate", () => {
  const seconds = demoVideo.currentTime;
  filmChapters.forEach((link, i) => {
    const next = filmChapters[i + 1];
    if (seconds >= Number(link.dataset.start) && (!next || seconds < Number(next.dataset.start))) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
});
byId("watch-demo").addEventListener("click", playDemo);
demoVideo.addEventListener("play", () => {
  demoPlay.hidden = true;
  for (const video of document.querySelectorAll("video")) {
    if (video !== demoVideo && !video.paused) video.pause();
  }
});
demoVideo.addEventListener("ended", () => { demoPlay.hidden = false; });
document.addEventListener("play", event => {
  if (event.target instanceof HTMLVideoElement && event.target !== demoVideo && !heroPanels.contains(event.target)) demoVideo.pause();
}, true);
demoVideo.addEventListener("pause", updateHero);

if (typeof filmDialog.showModal === "function") {
  function playInDialog(link, title, detail, poster) {
    byId("film-title").textContent = title;
    byId("film-detail").textContent = detail;
    fullFilm.setAttribute("aria-label", title);
    fullFilm.poster = poster;
    if (fullFilm.src !== link.href) fullFilm.src = link.href;
    fullFilm.currentTime = 0;
    hero.pause();
    filmDialog.showModal();
    fullFilm.play().catch(() => {});
  }
  filmLink?.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    playInDialog(filmLink, "Real-world trials", "Dual-arm Piper · recorded speed.", media + "cover-film.webp");
  });
  byId("teaser-link").addEventListener("click", event => {
    if (teaserMode !== "attention" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const item = teasers.attention;
    playInDialog(event.currentTarget, item.title, item.replayDetail, "assets/teaser/" + item.asset + "-full.webp");
  });
  filmDialog.addEventListener("close", () => {
    fullFilm.pause();
    updateHero();
  });
}

const trials = {
  tidy: {
    instruction: "Tidy up the crumpled papers and pens on the desk.",
    caption: "MotionForcing clears the desk. The other two policies leave markers behind.",
    label: "desk-tidying", successes: [10, 11, 15], seconds: 32
  },
  towel: {
    instruction: "Fold the towel.",
    caption: "MotionForcing completes the fold. The other two policies bunch up the towel.",
    label: "towel-folding", successes: [8, 10, 13], seconds: 17.9
  },
  cups: {
    instruction: "Stack the paper cups together.",
    caption: "MotionForcing stacks all three cups. π0.5 tips one over and V-JEPA misses the grasp.",
    label: "cup-stacking", successes: [10, 13, 17], seconds: 20.93
  },
  "libero-moka-pot": {
    instruction: "Turn on the stove and place the moka pot on it.",
    video: "assets/rollouts/libero-moka-pot.mp4", poster: "assets/rollouts/libero-moka-pot.webp", seconds: 5.9
  },
  "libero-milk-basket": {
    instruction: "Put the milk in the basket.",
    video: "assets/rollouts/libero-milk-basket.mp4", poster: "assets/rollouts/libero-milk-basket.webp", seconds: 3.5
  },
  "libero-dish-drawer": {
    instruction: "Open the top drawer and put the dish inside.",
    video: "assets/rollouts/libero-dish-drawer.mp4", poster: "assets/rollouts/libero-dish-drawer.webp", seconds: 4.2
  },
  "libero-two-mugs": {
    instruction: "Place the white mug on the left plate and the yellow-and-white mug on the right.",
    video: "assets/rollouts/libero-two-mugs.mp4", poster: "assets/rollouts/libero-two-mugs.webp", seconds: 6.0
  }
};
const trial = byId("trial");
const scrub = byId("scrub");
const trialPlay = byId("trial-play");
const policyView = byId("policy-view");
let taskKey = "tidy";

function timecode(seconds) {
  const whole = Math.floor(Math.max(0, seconds));
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}
function updateClock() {
  const duration = Number.isFinite(trial.duration) ? trial.duration : trials[taskKey].seconds;
  scrub.max = duration;
  scrub.value = trial.currentTime;
  byId("clock").textContent = timecode(trial.currentTime) + " / " + timecode(duration);
  scrub.setAttribute("aria-valuetext", timecode(trial.currentTime) + " of " + timecode(duration));
}
function updatePolicyView() {
  const frame = byId("video-window");
  const policy = policyView.value;
  const task = trials[taskKey];
  const comparison = Boolean(task.successes);
  frame.classList.toggle("solo", !comparison);
  frame.classList.toggle("focus", comparison && policy !== "all");
  if (comparison && policy !== "all") frame.style.setProperty("--focus-offset", (-100 * (Number(policy) + 0.5) / 3) + "%");
  trial.setAttribute("aria-label", comparison
    ? policyView.selectedOptions[0].textContent + ", " + task.label + ", 3× playback"
    : task.instruction + " Simulated rollout, 2× playback");
}
function loadTrial(key) {
  taskKey = key;
  const task = trials[key];
  trial.pause();
  trial.poster = task.poster || media + key + ".webp";
  trial.src = task.video || media + key + ".mp4";
  trial.load();
  const comparison = Boolean(task.successes);
  byId("task-instruction").textContent = task.instruction;
  byId("policy-control").hidden = !comparison;
  byId("trial-counts").hidden = !comparison;
  byId("trial-caption").hidden = !comparison;
  byId("trial-speed").textContent = comparison ? "3× playback" : "Simulation · 2×";
  byId("trial-caption").textContent = task.caption || "";
  if (comparison) {
    byId("trial-counts").querySelectorAll("strong").forEach((cell, i) => { cell.textContent = task.successes[i]; });
  }
  updateClock();
  updatePolicyView();
}
connectChoices("task", loadTrial);
policyView.value = window.matchMedia("(max-width: 740px)").matches ? "2" : "all";
updatePolicyView();
policyView.addEventListener("change", updatePolicyView);
byId("transport").hidden = false;
trial.controls = false;
trialPlay.addEventListener("click", () => {
  if (trial.paused) trial.play().catch(() => { trial.controls = true; });
  else trial.pause();
});
for (const event of ["play", "pause", "ended"]) {
  trial.addEventListener(event, () => playbackIcon(trialPlay, !trial.paused && !trial.ended, "trial"));
}
for (const event of ["loadedmetadata", "timeupdate", "durationchange", "seeked"]) trial.addEventListener(event, updateClock);
scrub.addEventListener("input", () => {
  const target = Number(scrub.value);
  if (trial.readyState >= 1) trial.currentTime = target;
  else {
    trial.addEventListener("loadedmetadata", () => { trial.currentTime = target; }, { once: true });
    trial.load();
  }
});
trial.addEventListener("error", () => {
  byId("trial-caption").hidden = false;
  byId("trial-caption").textContent = "This browser could not play the trial. Open the MP4 directly.";
  const link = document.createElement("a");
  link.href = trial.currentSrc || trial.src;
  link.textContent = " Open video";
  byId("trial-caption").append(link);
});

const stages = {
  observation: ["The robot sees the scene and the instruction.", "Current frame of a gripper above a peach and a basket"],
  queries: ["Grounded-SAM finds the arm and peach. We sample up to 128 points per mask.", "Teal query points on the arm and coral query points on the peach"],
  tracks: ["CoTracker3 follows each selected point through the video.", "Tracked point paths on the arm and peach"]
};
connectChoices("stage", key => {
  byId("stage-image").src = media + "method-" + key + ".webp";
  byId("stage-image").alt = stages[key][1];
  byId("stage-caption").textContent = stages[key][0];
  document.querySelector(".method-figure .legend").hidden = key === "observation";
});

const objectNames = { bowl: "bowl", cheese: "cream cheese", bottle: "wine bottle" };
connectChoices("prompt", key => {
  for (const [id, method] of [["vae", "VAE-feature policy"], ["ours", "MotionForcing"]]) {
    const image = byId("map-" + id);
    image.src = media + "attention-" + key + "-" + id + ".webp";
    image.alt = method + " attention when instructed to move the " + objectNames[key];
  }
});

// Each gallery loads one movie at a time. Picking a thumbnail starts that clip.
function populateMovieGallery(picker, video, items, describe) {
  const buttons = items.map((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = picker.id + "-" + item.id;
    button.setAttribute("aria-controls", video.id);
    button.setAttribute("aria-label", item.shortTitle);
    const img = document.createElement("img");
    img.src = item.thumb;
    img.alt = "";
    img.loading = "lazy";
    const title = document.createElement("span");
    title.textContent = item.shortTitle;
    button.append(img, title);
    button.addEventListener("click", () => select(index, true));
    return button;
  });
  function select(index, play) {
    const item = items[index];
    for (const [i, button] of buttons.entries()) {
      button.setAttribute("aria-pressed", String(i === index));
    }
    if (video.getAttribute("src") !== item.video) {
      video.pause();
      video.poster = item.poster;
      video.src = item.video;
    }
    video.setAttribute("aria-label", item.instruction || item.shortTitle);
    describe(item);
    if (play) video.play().catch(() => {});
  }
  picker.replaceChildren(...buttons);
  select(0, false);
}

populateMovieGallery(byId("track-choices"), byId("track-movie"), window.MOTION_TRACK_CASES, item => {
  byId("track-instruction").textContent = item.instruction;
});

const replays = window.MOTION_REPLAYS;
const replay = byId("replay-video");
populateMovieGallery(byId("case-rail"), replay, replays, item => {
  byId("replay-observation").textContent = item.observation;
  byId("replay-seeks").replaceChildren(...item.seeks.map(moment => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = moment.label;
    button.addEventListener("click", () => {
      if (moment.pause) replay.pause();
      const seek = () => {
        if (replay.getAttribute("src") === item.video) replay.currentTime = Math.min(moment.time, replay.duration);
      };
      if (replay.readyState >= 1) seek();
      else {
        replay.addEventListener("loadedmetadata", seek, {once:true});
        replay.preload = "metadata";
      }
    });
    return button;
  }));
});

const results = window.MOTION_BENCHMARKS;
const breakdown = byId("breakdown");
let activeBenchmark;

function selectBenchmark(key) {
  activeBenchmark = key;
  const result = results[key];
  breakdown.replaceChildren(...result.measures.map(label => new Option(label)));
  renderChart();
}

const chartToggle = byId("toggle-policies");
const chartLimit = 5;
function setChartLength(expanded) {
  const rows = byId("bars").children;
  const measure = results[activeBenchmark].measures[breakdown.selectedIndex];
  const shown = expanded || rows.length <= chartLimit ? "" : " · Top " + chartLimit + " of " + rows.length;
  byId("chart-unit").textContent = measure + " success rate (%)" + shown;
  chartToggle.hidden = rows.length <= chartLimit;
  chartToggle.setAttribute("aria-expanded", String(expanded));
  chartToggle.textContent = expanded ? "Show top " + chartLimit : "Show all " + rows.length + " policies";
  for (const [i, row] of Array.from(rows).entries()) row.hidden = !expanded && i >= chartLimit;
}
chartToggle.addEventListener("click", () => setChartLength(chartToggle.getAttribute("aria-expanded") !== "true"));
function renderChart(expanded = false) {
  const result = results[activeBenchmark];
  const measure = breakdown.selectedIndex;
  byId("chart-title").textContent = result.title;
  const rows = [...result.rows].sort((a,b) => b.rates[measure] - a.rates[measure]);
  let note = result.note;
  if (activeBenchmark === "libero" && measure > 0) {
    const ours = rows.find(row => row.name === "MotionForcing").rates[measure];
    const bestBaseline = rows.find(row => row.name !== "MotionForcing");
    const baseline = bestBaseline.rates[measure];
    const condition = result.measures[measure].toLowerCase();
    note = ours === baseline
      ? `MotionForcing and ${bestBaseline.name} both reach ${ours.toFixed(1)}% under changes in ${condition}.`
      : `Under changes in ${condition}, MotionForcing reaches ${ours.toFixed(1)}%, compared with ${baseline.toFixed(1)}% for ${bestBaseline.name}.`;
  }
  byId("chart-note").textContent = note;
  const bars = byId("bars");
  bars.replaceChildren();
  const table = byId("score-table");
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  for (const label of ["Policy", ...result.measures]) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = label;
    head.append(th);
  }
  const body = table.createTBody();
  for (const entry of rows) {
    const rate = entry.rates[measure];
    const ours = entry.name === "MotionForcing";
    const row = document.createElement("div");
    row.className = "chart-row" + (ours ? " ours" : "");
    const label = document.createElement("span");
    label.className = "chart-name";
    label.textContent = entry.name;
    const bar = document.createElement("span");
    bar.className = "chart-bar";
    bar.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.style.width = rate + "%";
    bar.append(fill);
    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = rate.toFixed(1);
    row.append(label, bar, value);
    bars.append(row);

    const tr = body.insertRow();
    if (ours) tr.className = "ours";
    const policy = document.createElement("th");
    policy.scope = "row";
    policy.textContent = entry.name;
    tr.append(policy);
    for (const value of entry.rates) tr.insertCell().textContent = value.toFixed(1);
  }
  setChartLength(expanded);
  renderRealworldTasks(result, rows, measure);
}

function renderRealworldTasks(result, rows, measure) {
  const isRealworld = activeBenchmark === "realworld";
  byId("real-task-results").hidden = !isRealworld;
  byId("score-details").hidden = isRealworld;
  if (!isRealworld) return;

  const table = byId("real-task-table");
  table.replaceChildren();
  table.createCaption().textContent = result.measures[measure] + " · successful trials out of 20 per task";
  const head = table.createTHead().insertRow();
  for (const label of ["Policy", ...result.tasks, "All tasks"]) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = label;
    head.append(th);
  }
  const body = table.createTBody();
  for (const entry of rows) {
    const row = body.insertRow();
    if (entry.name === "MotionForcing") row.className = "ours";
    const policy = document.createElement("th");
    policy.scope = "row";
    policy.textContent = entry.name;
    row.append(policy);
    const counts = entry.successes[measure];
    for (const count of counts) row.insertCell().textContent = count + "/" + result.trialsPerTask;
    const total = counts.reduce((sum, count) => sum + count, 0);
    row.insertCell().textContent = total + "/" + (result.tasks.length * result.trialsPerTask);
  }
}
connectChoices("result", selectBenchmark);
selectBenchmark("libero");

// Old attention-specific bookmarks retain their benchmark destination.
function resolveGalleryBookmark() {
  const redirects = {"#robotwin-attention":"#robotwin-rollouts", "#robotwin-difference":"#robotwin-rollouts", "#rollout-gallery":"#rollouts"};
  if (redirects[location.hash]) {
    const target = redirects[location.hash];
    history.replaceState(null, "", target);
    if (target === "#rollouts") byId("rollouts").scrollIntoView();
  }
  if (["#robotwin-rollouts", "#libero-rollouts"].includes(location.hash)) {
    document.querySelector(".simulation-examples").open = true;
    document.querySelector(location.hash).scrollIntoView();
  }
}
window.addEventListener("hashchange", resolveGalleryBookmark);
resolveGalleryBookmark();
breakdown.addEventListener("change", () => renderChart(chartToggle.getAttribute("aria-expanded") === "true"));

for (const link of document.querySelectorAll("[data-benchmark-link]")) {
  link.addEventListener("click", () => {
    const key = link.dataset.benchmarkLink;
    const tab = document.querySelector('[data-result="' + key + '"]');
    if (tab.getAttribute("aria-pressed") === "true") selectBenchmark(key);
    else tab.click();
  });
}

// Keep the active chapter visible in the sticky navigation as the reader scrolls.
const chapterLinks = [...document.querySelectorAll(".site-header nav a")];
const chapters = chapterLinks.map(link => document.querySelector(link.hash));
let navFramePending = false;
function markActiveChapter() {
  navFramePending = false;
  const threshold = document.querySelector(".site-header").getBoundingClientRect().bottom + 90;
  let activeIndex = 0;
  chapters.forEach((chapter, i) => {
    if (chapter.getBoundingClientRect().top <= threshold) activeIndex = i;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) activeIndex = chapters.length - 1;
  chapterLinks.forEach((link, i) => {
    if (i === activeIndex) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function queueChapterCheck() {
  if (navFramePending) return;
  navFramePending = true;
  window.requestAnimationFrame(markActiveChapter);
}
window.addEventListener("scroll", queueChapterCheck, {passive: true});
window.addEventListener("resize", queueChapterCheck);
markActiveChapter();

const copyButton = byId("copy-citation");
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  const code = byId("bibtex");
  const status = byId("copy-status");
  try {
    await navigator.clipboard.writeText(code.textContent);
  } catch {
    // Offline file previews can withhold the Clipboard API.
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    if (!document.execCommand("copy")) {
      status.classList.remove("sr");
      status.textContent = "Citation selected. Use your device’s Copy command.";
      return;
    }
    selection.removeAllRanges();
  }
  status.classList.add("sr");
  status.textContent = "BibTeX copied.";
  copyButton.textContent = "Copied";
  window.setTimeout(() => { copyButton.textContent = "Copy BibTeX"; }, 1800);
});

// Draw directly from the two accessible data tables so the values stay in sync.
(function pretrainingComparison() {
  const section = byId("data-scale");
  const metric = byId("scale-metric");
  const curve = byId("hours-curve");
  const overview = byId("scale-finding");
  const pair = byId("matched-finding");
  const [meanSummary, pairSummary] = [overview.textContent, pair.textContent];
  const series = [...section.querySelectorAll("tr[data-series]")].map(row => ({
    hours: Number(row.cells[1].textContent.replace(",", "")),
    scores: [...row.cells].slice(2).map(cell => Number(cell.textContent))
  }));
  const scale = series.slice(0, 4);
  const [actions, video] = series.slice(4);
  const fmt = num => num.toFixed(1) + "%";
  const hours = row => row.hours.toLocaleString("en-US");
  const mark = (name, text, x, y) => {
    const node = document.createElement("span");
    node.className = "hour-" + name;
    if (text) node.textContent = text;
    if (x !== null) node.style.left = x + "%";
    if (y !== null) node.style.top = y + "%";
    curve.appendChild(node);
    return node;
  };
  function render() {
    const key = Number(metric.value);
    const values = scale.map(row => row.scores[key]);
    const lo = Math.max(0, Math.floor((Math.min(...values) - 0.5) / 2) * 2);
    const hi = Math.min(100, Math.ceil((Math.max(...values) + 1) / 2) * 2);
    const y = v => 100 * (hi - v) / (hi - lo);
    const x = i => 100 * scale[i].hours / scale[3].hours;
    curve.replaceChildren();
    curve.setAttribute("aria-label", metric.selectedOptions[0].text + ". " +
      scale.map((row, i) => hours(row) + " hours, " + fmt(values[i])).join(". "));
    const step = hi - lo > 8 ? 4 : hi - lo <= 4 ? 1 : 2;
    for (let v = lo; v <= hi; v += step) {
      const tick = document.createElement("span");
      tick.textContent = v;
      mark("grid", "", null, y(v)).appendChild(tick);
    }
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "polyline");
    path.setAttribute("points", values.map((v,i) => x(i) + "," + y(v)).join(" "));
    path.setAttribute("stroke", "#587d27");
    path.setAttribute("stroke-width", "2.5");
    path.setAttribute("vector-effect", "non-scaling-stroke");
    path.setAttribute("fill", "none");
    svg.appendChild(path);
    curve.appendChild(svg);
    values.forEach((v,i) => {
      mark("point", "", x(i), y(v));
      mark("label", fmt(v), x(i), y(v));
      mark("tick", hours(scale[i]), x(i), null);
    });
    const delta = video.scores[key] - actions.scores[key];
    byId("sft-score").textContent = fmt(actions.scores[key]);
    byId("video-score").textContent = fmt(video.scores[key]);
    const condition = ["camera changes", "changes in the robot’s initial state", "rephrased instructions", "lighting changes", "background changes", "sensor noise", "layout changes"][key];
    overview.textContent = key === 7 ? meanSummary :
      "Under " + condition + ", success goes from " + fmt(values[0]) + " without video pretraining to " +
      fmt(values[3]) + " with 2,500 hours." + (values[3] < Math.max(...values) ? " Success peaks at " + fmt(Math.max(...values)) + " with " + hours(scale[values.indexOf(Math.max(...values))]) + " hours." : "");
    pair.textContent = key === 7 ? pairSummary :
      (delta > 0 ? "MotionForcing" : "Supervised fine-tuning") + " leads by " +
      Math.abs(delta).toFixed(1) + " percentage points under " + condition + ".";
  }
  render();
  curve.parentElement.hidden = metric.parentElement.hidden = false;
  metric.addEventListener("change", render);
})();
