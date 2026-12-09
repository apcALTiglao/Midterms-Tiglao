// Vue 3 (loaded via CDN in index.html)
Vue.createApp({}).mount("#app");

// HERO: logo and buttons fade out while scrolling
const fadeEls = document.querySelectorAll(".hero-img, .hero-nav");
window.addEventListener("scroll", () => {
    const o = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.5));
    fadeEls.forEach(el => el.style.opacity = o);
});

// SCENES: Skills -> Life -> Education (top to bottom).
// Each has its own scroll + stage (ground + characters).
const clamp01 = (v) => Math.min(1, Math.max(0, v));

const scenes = ["skills", "life", "edu"].map(name => ({
    name,
    section: document.querySelector(".scene-" + name),
    scroll: document.querySelector(".scene-" + name + " .scroll"),
    stage: document.querySelector(".stage-" + name)
}));

function updateScenes() {
    const vh = window.innerHeight;
    scenes.forEach(s => {
        const top = s.scroll.getBoundingClientRect().top;

        // unrolls as it comes up: closed at 70% of the screen, open at 5%
        const enter = clamp01((vh * 0.7 - top) / (vh * 0.65));

        // fades out once you scroll past it toward the next scene
        const leave = clamp01(1 - (vh * 0.05 - top) / (vh * 0.65));

        s.scroll.style.setProperty("--open", enter);
        s.stage.style.setProperty("--chars", Math.min(enter, leave));
    });
}

// Measures how tall each scroll's content really is, then sizes the
// scroll and its scene to fit (so it works on any monitor)
function sizeScenes() {
    const vh = window.innerHeight;
    scenes.forEach((s, i) => {
        const body = s.scroll.querySelector(".scroll-body");
        const last = body.lastElementChild;
        const marginBottom = parseFloat(getComputedStyle(last).marginBottom) || 0;

        // content height = bottom of last element - top of the scroll body
        const full = Math.ceil(
            last.getBoundingClientRect().bottom - body.getBoundingClientRect().top + marginBottom
        );

        s.scroll.style.setProperty("--full", full + "px");

        // scene height = top roll + body + bottom roll (88px) + gap before next scene
        const gap = (i === scenes.length - 1) ? vh * 0.05 : vh * 0.18;
        const needed = full + 88 + gap;
// the last scene needs at least 95% of a screen so it can finish opening
s.section.style.height = (i === scenes.length - 1 ? Math.max(needed, vh * 0.95) : needed) + "px";
    });
    updateScenes();
}

window.addEventListener("scroll", updateScenes);
window.addEventListener("resize", sizeScenes);
window.addEventListener("load", sizeScenes);   // re-measure after images/fonts load
sizeScenes();

// BUTTONS: scroll down exactly to their scene (data-scene="life" / "skills" / "edu")
document.querySelectorAll(".hero-btn[data-scene]").forEach(btn => {
    btn.addEventListener("click", () => {
        const s = scenes.find(sc => sc.name === btn.dataset.scene);
        const top = s.section.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.05;
        window.scrollTo({ top, behavior: "smooth" });
    });
});
