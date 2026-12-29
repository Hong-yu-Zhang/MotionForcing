"use strict";

(() => {
  const galleries = window.MOTION_GALLERIES;
  const dialog = document.getElementById("rollout-dialog");
  const expanded = document.getElementById("expanded-rollout");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const previews = [];
  const enabled = new Map();
  const touched = new Set();
  let groupKey, selected = 0, origin, framePending = false;

  function updateToggle(key) {
    const button = document.querySelector('[data-previews="' + key + '"]');
    button.setAttribute("aria-pressed", String(enabled.get(key)));
    button.textContent = enabled.get(key) ? "Pause previews" : "Play previews";
  }
  function syncPreviews() {
    framePending = false;
    const foregroundPlaying = [...document.querySelectorAll("video:not(.trial-preview)")].some(v => {
      if (v.paused || v.ended) return false;
      const box = v.getBoundingClientRect();
      return v.id === "demo-video" || (box.width > 0 && box.bottom > 0 && box.top < innerHeight);
    });
    const blocked = document.hidden || dialog.open || document.querySelector("#film-dialog").open || foregroundPlaying;
    let running = 0;
    for (const item of previews) {
      const play = !blocked && item.ratio > .32 && enabled.get(item.key) && running < 10;
      if (play) {
        running++;
        if (!item.video.hasAttribute("src")) item.video.src = item.video.dataset.src;
        if (item.video.paused) item.video.play().catch(() => {});
      } else {
        item.video.pause();
      }
    }
  }
  function queuePreviews() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(syncPreviews);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const item = previews.find(item => item.video === entry.target);
      item.ratio = entry.intersectionRatio;
    }
    queuePreviews();
  }, {threshold:[0,.32,.6,1]});

  // preload="none" applies to video data only, not the 23 gallery posters.
  const posters = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.poster = target.dataset.poster;
      posters.unobserve(target);
    }
  }, {rootMargin:"600px 0px"});

  function showTrial(index) {
    const group = galleries[groupKey];
    dialog.dataset.benchmark = groupKey;
    selected = (index + group.cases.length) % group.cases.length;
    const clip = group.cases[selected];
    expanded.pause();
    expanded.poster = clip.poster;
    expanded.src = clip.video;
    expanded.playbackRate = 1;
    expanded.setAttribute("aria-label", clip.instruction || clip.title);
    document.getElementById("rollout-dialog-title").textContent = clip.title;
    document.getElementById("rollout-dialog-bench").textContent = group.title;
    document.getElementById("rollout-dialog-description").textContent = (clip.instruction || clip.description) + " · " + clip.rate + "× playback";
    document.getElementById("rollout-position").textContent = (selected+1) + " / " + group.cases.length;
    document.getElementById("rollout-original").href = clip.video;
    expanded.load();
    expanded.play().catch(() => {});
  }
  for (const [key, group] of Object.entries(galleries)) {
    const grid = document.getElementById(key+"-grid");
    enabled.set(key, !reduce.matches && !navigator.connection?.saveData);
    updateToggle(key);
    grid.replaceChildren(...group.cases.map((clip,index) => {
      const article = document.createElement("article");
      article.className = "trial-card";
      article.setAttribute("role", "listitem");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "trial-open";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", clip.title + ", play larger");
      const media = document.createElement("span");
      media.className = "trial-card-media";
      media.style.aspectRatio = clip.aspect || (key === "libero" ? "1 / 1" : key === "robotwin" ? "4 / 3" : "16 / 9");
      const video = document.createElement("video");
      video.className = "trial-preview";
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.dataset.poster = clip.poster;
      video.dataset.src = clip.preview || clip.video;
      video.tabIndex = -1;
      video.setAttribute("aria-hidden", "true");
      const expand = document.createElement("span");
      expand.className = "trial-expand";
      expand.setAttribute("aria-hidden", "true");
      expand.textContent = "↗";
      const speed = document.createElement("span");
      speed.className = "trial-rate";
      speed.textContent = clip.rate + "×";
      media.append(video, speed, expand);
      const title = document.createElement("span");
      title.className = "trial-card-title";
      title.textContent = clip.title;
      button.append(media, title);
      article.append(button);
      if (key === "realworld" && clip.description) {
        const detail = document.createElement("p");
        detail.textContent = clip.description;
        article.append(detail);
      }
      button.addEventListener("click", () => {
        if (typeof dialog.showModal !== "function") { window.open(clip.video,"_blank","noopener"); return; }
        origin = button;
        groupKey = key;
        for (const v of document.querySelectorAll("video")) v.pause();
        dialog.showModal();
        document.body.classList.add("rollout-open");
        showTrial(index);
      });
      previews.push({video,key,ratio:0});
      posters.observe(video);
      observer.observe(video);
      return article;
    }));
    document.querySelector('[data-previews="' + key + '"]').addEventListener("click", () => {
      touched.add(key);
      enabled.set(key, !enabled.get(key));
      if (enabled.get(key)) for (const v of document.querySelectorAll("video:not(.trial-preview)")) v.pause();
      updateToggle(key);
      queuePreviews();
    });
  }
  document.getElementById("previous-rollout").addEventListener("click", () => showTrial(selected-1));
  document.getElementById("next-rollout").addEventListener("click", () => showTrial(selected+1));
  dialog.addEventListener("keydown", event => {
    if (event.target === expanded) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showTrial(selected + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    expanded.pause();
    expanded.removeAttribute("src");
    expanded.load();
    document.body.classList.remove("rollout-open");
    origin?.focus({preventScroll:true});
    queuePreviews();
  });
  document.addEventListener("visibilitychange", queuePreviews);
  for (const name of ["play","pause","ended"]) document.addEventListener(name, event => {
    if (event.target instanceof HTMLVideoElement && !event.target.classList.contains("trial-preview")) queuePreviews();
  },true);
  document.querySelector(".real-comparison").addEventListener("toggle", event => {
    if (!event.currentTarget.open) document.getElementById("trial").pause();
  });
  const scientificPlayers = new IntersectionObserver(entries => {
    for (const entry of entries) if (!entry.isIntersecting) entry.target.pause();
  }, {threshold:0});
  for (const v of document.querySelectorAll("#track-movie,#replay-video,#trial")) scientificPlayers.observe(v);
  reduce.addEventListener("change", () => {
    for (const key of enabled.keys()) if (!touched.has(key)) { enabled.set(key, !reduce.matches && !navigator.connection?.saveData); updateToggle(key); }
    queuePreviews();
  });

  // Dataset counts from the supplementary pretraining-data breakdown.
  const sources = [["AgiBot World",165992],["RoboMIND",74694],["RoboCOIN",72173],["Galaxea",82632],["BridgeData V2",74994],["DROID",47425],["ActionNet",24164],["RDT",3546]];
  const total = sources.reduce((sum,source) => sum + source[1],0);
  const sourceBar = document.querySelector(".source-bar");
  const sourceChoices = document.querySelector(".source-choices");
  const segments = sources.map(([name,count],i) => {
    const el = document.createElement("span");
    el.style.flex = count;
    el.style.background = ["#557b3f","#73965d","#8ba777","#a2b68d","#b4c5a4","#c5d2b8","#d2ddc8","#dfe6d8"][i];
    sourceBar.append(el);
    return el;
  });
  for (const [i,source] of [[-1,["All sources",total]],...sources.map((source,i) => [i,source])]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = source[0];
    button.setAttribute("aria-pressed",String(i === -1));
    button.addEventListener("click", () => {
      for (const b of sourceChoices.children) b.setAttribute("aria-pressed",String(b === button));
      segments.forEach((el,j) => el.style.opacity = i === -1 || i === j ? "1" : ".2");
      document.getElementById("source-count").textContent = source[1].toLocaleString("en-US");
      document.getElementById("source-label").textContent = i === -1 ? "clips across eight datasets" : "clips from " + source[0] + " · " + (100*source[1]/total).toFixed(1) + "% of pretraining data";
    });
    sourceChoices.append(button);
  }

  // Stage selection preserves the representation while changing the active head.
  const explorer = document.querySelector(".stage-explorer");
  for (const button of explorer.querySelectorAll("[data-policy-stage]")) button.addEventListener("click", () => {
    const action = button.dataset.policyStage === "action";
    explorer.dataset.policyStage = button.dataset.policyStage;
    for (const other of explorer.querySelectorAll("button")) other.setAttribute("aria-pressed",String(other === button));
    document.getElementById("decoder-status").textContent = action ? "Decoder and connector removed" : "Pretraining only";
    document.getElementById("action-status").textContent = action ? "Policy fine-tuned" : "Frozen";
    document.getElementById("policy-stage-note").textContent = action
      ? "Robot demonstrations train the backbone and action expert. The policy can now act without the tracker or the decoder."
      : "The decoder uses image tokens and meta-query states to predict displacements at three future frames.";
  });

  // One small entrance per section; scientific media stays still and readable.
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      reveal.unobserve(entry.target);
    }
  }, {threshold:.08});
  if (!reduce.matches) for (const el of document.querySelectorAll(".chapter-head,.stage-explorer,.collection-heading,.target-gains,.pretraining-data")) {
    el.classList.add("reveal-once");
    reveal.observe(el);
  }
  let progressPending = false;
  function progress() {
    progressPending = false;
    const span = document.querySelector(".reading-progress span");
    const distance = document.documentElement.scrollHeight - innerHeight;
    span.style.transform = "scaleX(" + Math.min(1,Math.max(0,scrollY/Math.max(1,distance))) + ")";
  }
  addEventListener("scroll", () => { if (!progressPending) { progressPending=true; requestAnimationFrame(progress); } }, {passive:true});
  addEventListener("resize", progress);
  progress();
})();
