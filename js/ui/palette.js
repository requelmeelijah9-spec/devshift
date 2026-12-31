import { MODULES } from "../data/roadmap.js";
import { esc } from "../lib/highlight.js";

export function initPalette(onJump) {
  const pal = document.getElementById("pal");
  const q = document.getElementById("q");
  const results = document.getElementById("results");
  let hits = [];
  let sel = 0;

  function renderList() {
    const term = q.value.toLowerCase();
    hits = MODULES.filter((m) =>
      `${m.id} ${m.t} ${m.phase}`.toLowerCase().includes(term),
    );
    results.innerHTML =
      hits
        .map(
          (m, i) =>
            `<button type="button" class="${i === sel ? "sel" : ""}" data-go="${esc(m.id)}">${esc(m.id)} ${esc(m.t)}</button>`,
        )
        .join("") || "<p>No module matches. Try a shorter word.</p>";
    results.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
  }

  function open() {
    if (pal.open) return;
    q.value = "";
    sel = 0;
    pal.showModal();
    renderList();
  }

  function choose(id) {
    pal.close();
    onJump(id);
  }

  q.addEventListener("input", () => {
    sel = 0;
    renderList();
  });

  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (hits.length) {
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length;
        renderList();
      }
    }
    if (e.key === "Enter" && hits[sel]) {
      e.preventDefault();
      choose(hits[sel].id);
    }
  });

  results.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-go]");
    if (btn) choose(btn.dataset.go);
  });

  pal.addEventListener("click", (e) => {
    if (e.target === pal) pal.close();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      open();
    }
  });

  return { open };
}
