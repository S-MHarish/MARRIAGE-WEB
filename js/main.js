const video = document.getElementById("hero-video");
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
const groomEnEl = document.getElementById("groom-en");
const brideEnEl = document.getElementById("bride-en");
const groomTaEl = document.getElementById("groom-ta");
const brideTaEl = document.getElementById("bride-ta");
const dividerRow = document.getElementById("divider-row");

// Keep Tamil names as whole strings so vowel signs and conjuncts stay attached
groomTaEl.textContent = GROOM_TA;
brideTaEl.textContent = BRIDE_TA;

function populateEnglishLetters(container, text) {
  container.innerHTML = "";
  return Array.from(text).map((ch) => {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = ch === " " ? "\u00A0" : ch;
    container.appendChild(span);
    return span;
  });
}

const groomEnChars = populateEnglishLetters(groomEnEl, GROOM_EN);
const brideEnChars = populateEnglishLetters(brideEnEl, BRIDE_EN);
const allEnChars = [...groomEnChars, ...brideEnChars];

let w = window.innerWidth;
let h = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

function resizeCanvas() {
  w = window.innerWidth;
  h = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function createTamilIntroParticles(fontSize) {
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d");

  octx.fillStyle = "#f8f3e6";
  octx.textAlign = "center";
  octx.textBaseline = "middle";
  octx.font = `600 ${fontSize}px "Noto Sans Tamil"`;
  octx.fillText(WEDDING_TEXT, w / 2, h / 2);

  const data = octx.getImageData(0, 0, w, h).data;
  const step = Math.max(3, Math.round(Math.min(w, h) / 210));
  const particles = [];

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 110) {
        particles.push({
          x,
          y,
          delay: Math.random() * 480,
          vx: (Math.random() - 0.5) * 44,
          vy: -(70 + Math.random() * 145),
          sway: (Math.random() - 0.5) * 26,
          size: 1.15 + Math.random() * 1.85,
          alpha: 0.7 + Math.random() * 0.3
        });
      }
    }
  }

  return particles;
}

let started = false;

async function startSequence() {
  if (started) return;
  started = true;

  resizeCanvas();
  video.classList.add("fade-out");

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const tamilFontSize = Math.min(Math.max(w * 0.08, 32), 80);
  const introParticles = createTamilIntroParticles(tamilFontSize);

  const ZOOM_START = 350;
  const ZOOM_DUR = 2000;
  const HOLD_DUR = 1500;
  const DISSOLVE_START = ZOOM_START + ZOOM_DUR + HOLD_DUR;
  const PARTICLE_DUR = 1350;

  const SCENE2_START = DISSOLVE_START + 800;
  const EN_STEP = 85;
  const SCENE2_LAND_TIME = SCENE2_START + (allEnChars.length - 1) * EN_STEP + 780;

  const SCENE3_START = SCENE2_LAND_TIME + 1500;
  const END_TIME = SCENE3_START + 1600;

  let scene2Triggered = false;
  let scene3Triggered = false;

  const t0 = performance.now();

  function frame(now) {
    const elapsed = now - t0;
    ctx.clearRect(0, 0, w, h);

    // Scene 1: Whole Tamil text zoom-in (60% -> 100%) + hold (1.5s) + dissolve
    if (elapsed >= ZOOM_START && elapsed <= DISSOLVE_START + 420) {
      let scale = 1;
      let alpha = 1;
      if (elapsed < ZOOM_START + ZOOM_DUR) {
        const p = (elapsed - ZOOM_START) / ZOOM_DUR;
        scale = 0.6 + 0.4 * easeOutCubic(p);
        alpha = Math.min(1, p * 2.2);
      } else if (elapsed > DISSOLVE_START) {
        alpha = Math.max(0, 1 - (elapsed - DISSOLVE_START) / 400);
      }

      if (alpha > 0) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#f8f3e6";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `600 ${tamilFontSize}px "Noto Sans Tamil"`;
        ctx.shadowColor = "rgba(220, 230, 226, 0.72)";
        ctx.shadowBlur = 22;
        ctx.fillText(WEDDING_TEXT, 0, 0);
        ctx.restore();
      }
    }

    // Scene 1 rising silver particle dissolve
    if (elapsed >= DISSOLVE_START && elapsed <= DISSOLVE_START + PARTICLE_DUR + 550) {
      for (let i = 0; i < introParticles.length; i++) {
        const p = introParticles[i];
        const local = (elapsed - DISSOLVE_START - p.delay) / PARTICLE_DUR;
        if (local <= 0 || local >= 1) continue;

        const ease = easeOutCubic(local);
        const px = p.x + p.vx * ease + Math.sin(ease * Math.PI * 2) * p.sway * 0.4;
        const py = p.y + p.vy * ease;
        const a = p.alpha * (1 - ease) * Math.min(1, local * 6);

        ctx.fillStyle = `rgba(226, 234, 231, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (1 - ease * 0.3), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Scene 2: Drop English capital letters one by one with small bounce
    if (!scene2Triggered && elapsed >= SCENE2_START) {
      scene2Triggered = true;
      dividerRow.classList.add("visible");
      allEnChars.forEach((span, idx) => {
        span.style.setProperty("--delay", `${idx * EN_STEP}ms`);
        span.classList.add("drop-in");
      });
    }

    // Scene 3: Fade/scale out whole English names while whole Tamil names
    // fade/scale in from the bottom-left corner with ink-spread blending
    if (!scene3Triggered && elapsed >= SCENE3_START) {
      scene3Triggered = true;
      groomEnEl.classList.add("morph-out");
      brideEnEl.classList.add("morph-out");
      groomTaEl.classList.add("ink-in");
      brideTaEl.classList.add("ink-in");
    }

    if (elapsed < END_TIME) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  }

  requestAnimationFrame(frame);
}

video.addEventListener("ended", startSequence);

// Poem section line-by-line fade-in
const poemSection = document.getElementById("poem-section");
const poemLinesEl = document.getElementById("poem-lines");
const poemLineEls = [];
POEM_LINES.forEach((text) => {
  if (text === "") {
    const gap = document.createElement("div");
    gap.className = "poem-stanza-gap";
    poemLinesEl.appendChild(gap);
    return;
  }
  const p = document.createElement("p");
  p.className = "poem-line";
  p.textContent = text;
  poemLinesEl.appendChild(p);
  poemLineEls.push(p);
});

let poemPlayed = false;
const poemObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !poemPlayed) {
        poemPlayed = true;
        poemLineEls.forEach((el, idx) => {
          setTimeout(() => el.classList.add("visible"), idx * 800);
        });
      }
    });
  },
  { threshold: 0.2 }
);
poemObserver.observe(poemSection);

// Our Story timeline
const timelineEl = document.getElementById("timeline");
const progressEl = document.getElementById("timeline-progress");

MILESTONES.forEach((item, index) => {
  const side = index % 2 === 0 ? "left" : "right";
  const el = document.createElement("article");
  el.className = `milestone ${side}`;

  const dot = document.createElement("span");
  dot.className = "milestone-dot";

  const card = document.createElement("div");
  card.className = "milestone-card";

  const year = document.createElement("div");
  year.className = "milestone-year";
  year.textContent = item.year;

  const title = document.createElement("h3");
  title.className = "milestone-title";
  title.textContent = item.title;

  const desc = document.createElement("p");
  desc.className = "milestone-desc";
  desc.textContent = item.description;

  const photoWrap = document.createElement("div");
  photoWrap.className = "milestone-photo";

  const img = document.createElement("img");
  img.src = item.photo;
  img.loading = "lazy";
  img.alt = item.title;
  img.addEventListener("error", () => {
    img.style.display = "none";
  });

  photoWrap.appendChild(img);
  card.appendChild(year);
  card.appendChild(title);
  card.appendChild(desc);
  card.appendChild(photoWrap);
  el.appendChild(dot);
  el.appendChild(card);
  timelineEl.appendChild(el);
});

const milestoneEls = document.querySelectorAll(".milestone");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  },
  { threshold: 0.18 }
);
milestoneEls.forEach((el) => observer.observe(el));

function updateTimelineLine() {
  const rect = timelineEl.getBoundingClientRect();
  const triggerY = window.innerHeight * 0.72;
  const raw = (triggerY - rect.top) / rect.height;
  const progress = Math.max(0, Math.min(1, raw));
  progressEl.style.transform = `scaleY(${progress.toFixed(4)})`;
}

window.addEventListener("scroll", updateTimelineLine, { passive: true });
window.addEventListener("resize", updateTimelineLine);
updateTimelineLine();

// Blessings from Family line-by-line fade-in
const blessingsSection = document.getElementById("blessings");
const blessingsListEl = document.getElementById("blessings-list");
const blessingsCaptionEl = document.getElementById("blessings-caption");
blessingsCaptionEl.textContent = BLESSINGS_CAPTION;

const blessingItemEls = BLESSINGS.map((entry) => {
  const wrap = document.createElement("div");
  wrap.className = "blessing-item";
  const ta = document.createElement("p");
  ta.className = "blessing-ta";
  ta.textContent = entry.ta;
  const en = document.createElement("p");
  en.className = "blessing-en";
  en.textContent = entry.en;
  wrap.appendChild(ta);
  wrap.appendChild(en);
  blessingsListEl.appendChild(wrap);
  return wrap;
});

let blessingsPlayed = false;
const blessingsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !blessingsPlayed) {
        blessingsPlayed = true;
        blessingItemEls.forEach((el, idx) => {
          setTimeout(() => el.classList.add("visible"), idx * 800);
        });
        setTimeout(() => {
          blessingsCaptionEl.classList.add("visible");
        }, blessingItemEls.length * 800 + 250);
      }
    });
  },
  { threshold: 0.25 }
);
blessingsObserver.observe(blessingsSection);

// Merged Walking Together & Ring of Promise reveal (plays once)
const duoSection = document.getElementById("walking-and-ring");
document.getElementById("walking-ta").textContent = WALKING_TA;
document.getElementById("walking-en").textContent = WALKING_EN;
document.getElementById("ring-ta").textContent = RING_TA;
document.getElementById("ring-en").textContent = RING_EN;

const duoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        duoSection.classList.add("open");
        duoObserver.unobserve(duoSection);
      }
    });
  },
  { threshold: 0.25 }
);
duoObserver.observe(duoSection);

// =========================================================================
// PAGE A: Our Dua (Dua Scroll)
// =========================================================================
const ourDuaSection = document.getElementById("our-dua");
document.getElementById("our-dua-title").textContent = OUR_DUA_TITLE;
document.getElementById("dua-ar").textContent = DUA_AR;
document.getElementById("dua-ta").textContent = DUA_TA;
document.getElementById("dua-source").textContent = DUA_SOURCE;

const duaScrollEl = document.getElementById("dua-scroll");
const scrollSheetEl = document.getElementById("scroll-sheet");
const scrollInnerEl = scrollSheetEl.querySelector(".scroll-inner");
let duaScrollActive = false;

function updateDuaScrollUnroll() {
  if (!scrollSheetEl || !scrollInnerEl) return;
  const fullHeight = scrollInnerEl.scrollHeight;
  const rect = duaScrollEl.getBoundingClientRect();
  const vh = window.innerHeight;
  const start = vh * 0.88;
  const end = vh * 0.25;
  const progress = duaScrollActive
    ? Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, start - end)))
    : 0;

  scrollSheetEl.style.height = `${(fullHeight * progress).toFixed(1)}px`;
  duaScrollEl.classList.toggle("unrolling", progress > 0.02 && progress < 0.99);
}

const duaObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        duaScrollActive = true;
        updateDuaScrollUnroll();
      }
    });
  },
  { threshold: 0.05 }
);
duaObserver.observe(ourDuaSection);
window.addEventListener("scroll", updateDuaScrollUnroll, { passive: true });
window.addEventListener("resize", updateDuaScrollUnroll);

// =========================================================================
// GRATITUDE: Stardust Path + Tree of Gratitude
// =========================================================================
const gratitudeSection = document.getElementById("gratitude");

const SVG_NS = "http://www.w3.org/2000/svg";

// 1. Stardust Path (scroll-driven trail + star dots + final larger star)
const stardustWrap = document.getElementById("stardust-wrap");
const stardustPath = document.getElementById("stardust-trail-path");
const stardustStarsGroup = document.getElementById("stardust-stars");
const stardustFinalStar = document.getElementById("stardust-final-star");

function makeStarPath(cx, cy, outerR, innerR) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

const stardustLen = stardustPath ? stardustPath.getTotalLength() : 0;
const stardustStars = [];

if (stardustPath && stardustLen > 0) {
  stardustPath.style.strokeDasharray = `${stardustLen}`;
  stardustPath.style.strokeDashoffset = `${stardustLen}`;

  const STAR_COUNT = 26;
  for (let i = 0; i < STAR_COUNT; i++) {
    const t = i / (STAR_COUNT - 1);
    const pt = stardustPath.getPointAtLength(stardustLen * t);
    const outerR = i === STAR_COUNT - 1 ? 0 : 4.2 + (i % 3) * 1.1;
    if (outerR > 0) {
      const star = document.createElementNS(SVG_NS, "path");
      star.setAttribute("class", "stardust-star");
      star.setAttribute("d", makeStarPath(pt.x, pt.y, outerR, outerR * 0.36));
      stardustStarsGroup.appendChild(star);
      stardustStars.push({ el: star, threshold: t });
    }
  }

  const endPt = stardustPath.getPointAtLength(stardustLen);
  stardustFinalStar.setAttribute("d", makeStarPath(endPt.x, endPt.y, 13.5, 4.6));
}

let stardustActive = false;

function updateStardustPath() {
  if (!stardustPath || !stardustLen) return;
  const rect = stardustWrap.getBoundingClientRect();
  const vh = window.innerHeight;
  const start = vh * 0.9;
  const end = vh * 0.35;
  const progress = stardustActive
    ? Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, start - end)))
    : 0;

  stardustPath.style.strokeDashoffset = `${(stardustLen * (1 - progress)).toFixed(2)}`;
  for (let i = 0; i < stardustStars.length; i++) {
    const s = stardustStars[i];
    s.el.classList.toggle("lit", progress >= s.threshold);
  }
  stardustFinalStar.classList.toggle("lit", progress >= 0.96);
}

const stardustObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        stardustActive = true;
        updateStardustPath();
      }
    });
  },
  { threshold: 0.05 }
);
stardustObserver.observe(gratitudeSection);
window.addEventListener("scroll", updateStardustPath, { passive: true });
window.addEventListener("resize", updateStardustPath);

// 2. Full-screen Tree of Gratitude image + clickable pulsing silver dots
const treeWrap = document.getElementById("gratitude-tree-wrap");
const treeFrame = document.getElementById("gratitude-tree-frame");
const treeImgStage = document.getElementById("gratitude-img-stage");
const spotsLayer = document.getElementById("gratitude-spots");
const gratitudeSelectedEl = document.getElementById("gratitude-selected");
const gratitudeLineTaEl = document.getElementById("gratitude-line-ta");
const gratitudeLineEnEl = document.getElementById("gratitude-line-en");

const gratitudeDotEls = [];
let activeGratitudeIndex = -1;

function hideGratitudeBox() {
  activeGratitudeIndex = -1;
  gratitudeDotEls.forEach((el) => el.classList.remove("selected"));
  gratitudeSelectedEl.classList.remove("has-text");
  gratitudeSelectedEl.hidden = true;
}

function positionGratitudeBox(index) {
  const spot = GRATITUDE_SPOTS[index];
  if (!spot) return;

  const frameRect = treeFrame.getBoundingClientRect();
  const stageRect = treeImgStage.getBoundingClientRect();
  const frameW = frameRect.width;
  const frameH = frameRect.height;

  // Dot position relative to the exact image stage, mapped into full-screen frame
  const dotX = (stageRect.left - frameRect.left) + (spot.x / 100) * stageRect.width;
  const dotY = (stageRect.top - frameRect.top) + (spot.y / 100) * stageRect.height;
  const isMobile = window.innerWidth <= 768;
  const dotRadius = isMobile ? 9 : 11;
  const gap = 16;
  const pad = 12;

  const boxRect = gratitudeSelectedEl.getBoundingClientRect();
  const boxW = boxRect.width || Math.min(260, frameW - pad * 2);
  const boxH = boxRect.height || 88;

  let left = dotX + dotRadius + gap;
  let top = dotY - boxH / 2;

  // On mobile or when right edge overflows, place directly below the dot
  if (left + boxW > frameW - pad) {
    left = Math.max(pad, Math.min(frameW - boxW - pad, dotX - boxW / 2));
    top = dotY + dotRadius + gap;
    if (top + boxH > frameH - pad) {
      top = Math.max(pad, dotY - dotRadius - gap - boxH);
    }
  }

  left = Math.max(pad, Math.min(frameW - boxW - pad, left));
  top = Math.max(pad, Math.min(frameH - boxH - pad, top));

  gratitudeSelectedEl.style.left = `${left.toFixed(1)}px`;
  gratitudeSelectedEl.style.top = `${top.toFixed(1)}px`;
}

function toggleGratitudeLine(index) {
  if (activeGratitudeIndex === index) {
    hideGratitudeBox();
    return;
  }

  const entry = GRATITUDE_LINES[index];
  if (!entry) return;

  activeGratitudeIndex = index;
  gratitudeDotEls.forEach((el, idx) => {
    el.classList.toggle("selected", idx === index);
  });

  gratitudeLineTaEl.textContent = entry.ta;
  gratitudeLineEnEl.textContent = entry.en;
  gratitudeSelectedEl.hidden = false;
  positionGratitudeBox(index);
  requestAnimationFrame(() => gratitudeSelectedEl.classList.add("has-text"));
}

GRATITUDE_SPOTS.forEach((spot, idx) => {
  const entry = GRATITUDE_LINES[idx];
  if (!entry) return;
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "gratitude-dot";
  dot.style.left = `${spot.x}%`;
  dot.style.top = `${spot.y}%`;
  dot.setAttribute("aria-label", entry.en);
  dot.addEventListener("click", () => toggleGratitudeLine(idx));
  gratitudeDotEls.push(dot);
  spotsLayer.appendChild(dot);
});

window.addEventListener("resize", () => {
  if (activeGratitudeIndex >= 0) positionGratitudeBox(activeGratitudeIndex);
});

let treePlayed = false;
const treeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !treePlayed) {
        treePlayed = true;
        treeFrame.classList.add("visible");
        treeObserver.unobserve(treeWrap);

        // Reveal dots smoothly with no auto-shown text
        gratitudeDotEls.forEach((dot, idx) => {
          setTimeout(() => dot.classList.add("visible"), 220 + idx * 140);
        });
      }
    });
  },
  { threshold: 0.15 }
);
treeObserver.observe(treeWrap);

// Thank You page & Candle Closing dim
const thankYouPage = document.getElementById("thank-you");
const thankYouLinesEl = document.getElementById("thank-you-lines");
document.getElementById("closing-bottom-line").textContent = CLOSING_LINE;

const tyLineEls = THANK_YOU_LINES.map((entry) => {
  const wrap = document.createElement("div");
  wrap.className = "ty-line";
  const ta = document.createElement("p");
  ta.className = "ty-ta";
  ta.textContent = entry.ta;
  const en = document.createElement("p");
  en.className = "ty-en";
  en.textContent = entry.en;
  wrap.appendChild(ta);
  wrap.appendChild(en);
  thankYouLinesEl.appendChild(wrap);
  return wrap;
});

let tyPlayed = false;
const tyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !tyPlayed) {
        tyPlayed = true;
        tyLineEls.forEach((el, idx) => {
          setTimeout(() => el.classList.add("visible"), idx * 800);
        });
        setTimeout(() => {
          thankYouPage.classList.add("dimmed");
        }, tyLineEls.length * 800 + 600);
      }
    });
  },
  { threshold: 0.25 }
);
tyObserver.observe(thankYouPage);
