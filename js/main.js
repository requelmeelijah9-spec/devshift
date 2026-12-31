import { getSession, signOut } from "./lib/auth.js";
import { createSyncClient, loadLocalState, saveLocalState } from "./lib/store.js";
import { initCostLab } from "./ui/costLab.js";
import { initFirstWin } from "./ui/firstWin.js";
import { initHero } from "./ui/hero.js";
import { initPalette } from "./ui/palette.js";
import { initPatterns } from "./ui/patterns.js";
import { createRoadmapUI } from "./ui/roadmap.js";

const session = getSession();
const userId = session?.userId || null;

let state = loadLocalState(userId);

const authSlot = document.getElementById("auth-slot");
function renderAuthSlot() {
  if (!authSlot) return;
  authSlot.innerHTML = "";
  if (session) {
    const pill = document.createElement("span");
    pill.className = "user-pill";
    pill.title = session.email;
    pill.textContent = session.name;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ghost-btn";
    btn.textContent = "Sign out";
    btn.addEventListener("click", () => {
      signOut();
      window.location.href = "auth.html";
    });

    authSlot.append(pill, btn);
  } else {
    const link = document.createElement("a");
    link.href = "auth.html";
    link.className = "header-cta";
    link.textContent = "Sign in";
    authSlot.append(link);
  }
}

const syncBadge = document.getElementById("sync-status");
const sync = createSyncClient(
  (online) => {
    if (!syncBadge) return;
    syncBadge.textContent = online ? "Synced" : "Local";
    syncBadge.classList.toggle("online", online);
    syncBadge.title = online
      ? "Synced with FastAPI/SQLite backend"
      : "Offline-first localStorage mode (FastAPI/SQLite-ready)";
  },
  { userId },
);

function persist(nextState) {
  state = nextState;
  saveLocalState(state, userId);
  sync.push(state);
}

const roadmap = createRoadmapUI(() => state, persist);
const firstWin = initFirstWin(() => state, persist);
const palette = initPalette((id) => roadmap.jump(id));

document.getElementById("search").addEventListener("click", () => palette.open());

document.getElementById("start-roadmap")?.addEventListener("click", () => {
  roadmap.jump("1.1");
});

document.getElementById("focus-demo")?.addEventListener("click", () => {
  const card = document.getElementById("first-win");
  card?.scrollIntoView({ block: "center" });
  document.getElementById("fw-code")?.focus({ preventScroll: true });
});

document.getElementById("theme").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  persist(state);
  roadmap.render();
});

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-lang]");
  if (!btn) return;
  state.lang = btn.dataset.lang;
  persist(state);
  roadmap.render();
});

let armed = false;
document.getElementById("reset").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  if (!armed) {
    armed = true;
    btn.textContent = "Press again to reset to 0%";
    setTimeout(() => {
      armed = false;
      btn.textContent = "Reset progress";
    }, 4000);
    return;
  }
  armed = false;
  btn.textContent = "Reset progress";
  state.done = [];
  state.firstWin = false;
  state.onboardingDraft = null;
  persist(state);
  firstWin.render();
  roadmap.render();
});

renderAuthSlot();
initHero();
initPatterns();
initCostLab();
roadmap.render();

// Optional: connect FastAPI/SQLite backend by passing { apiBaseUrl } to createSyncClient.
sync.pull(state).then((merged) => {
  if (merged !== state) {
    state = merged;
    firstWin.render();
    roadmap.render();
  }
});
