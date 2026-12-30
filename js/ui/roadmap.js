import { CODE } from "../data/codeSamples.js";
import { EXERCISES } from "../data/exercises.js";
import { MODULES } from "../data/roadmap.js";
import { esc, paint } from "../lib/highlight.js";
import { runExercise } from "../lib/runner.js";

export function createRoadmapUI(getState, persist) {
  const open = new Set();
  const res = {};
  let filter = "all";

  const el = (id) => document.getElementById(id);

  function practiceHtml(id, state) {
    const spec = EXERCISES[id];
    if (!spec) return "";
    const draft = state.drafts[id] ?? spec[1];
    const rows = (res[id] || [])
      .map(
        ([label, err]) =>
          `<div class="res${err ? " bad" : ""}">${err ? "Failed" : "Passed"}: ${label}${err ? ". " + esc(err) : ""}</div>`,
      )
      .join("");
    return `<p><b>Repair it (JavaScript):</b> ${spec[0]} Passing completes the module.</p><textarea data-src="${id}" data-key="s${id}" spellcheck="false" aria-label="Exercise code ${id}">${esc(draft)}</textarea><p><button type="button" class="main" data-run="${id}" data-key="r${id}">Run tests</button></p><div aria-live="polite">${rows}</div>`;
  }

  function render() {
    const state = getState();
    const focus = document.activeElement?.dataset?.key;
    const shown = MODULES.filter(
      (m) => filter === "all" || state.done.includes(m.id) === (filter === "done"),
    );

    let prev = "";
    el("map").innerHTML =
      shown
        .map((m) => {
          const isDone = state.done.includes(m.id);
          const isOpen = open.has(m.id);
          const code = CODE[m.id];
          const phaseMods = MODULES.filter((x) => x.phase === m.phase);
          const k = phaseMods.filter((x) => state.done.includes(x.id)).length;
          const heading =
            m.phase === prev
              ? ""
              : `<h3><span>${(prev = m.phase)}</span><small>${k} of ${phaseMods.length}</small></h3><div class="seg" aria-hidden="true">${phaseMods.map((_, j) => `<i class="${j < k ? "on" : ""}"></i>`).join("")}</div>`;

          return `${heading}<article class="${isDone ? "done" : ""}" id="m${m.id}"><div class="head"><input type="checkbox" data-done="${m.id}" data-key="c${m.id}" ${isDone ? "checked" : ""} aria-label="Complete ${m.id}"><button type="button" class="t" data-open="${m.id}" data-key="o${m.id}" aria-expanded="${isOpen}">${m.id} ${m.t}</button></div>${isOpen ? `<div class="body"><p>${m.c}</p><p><b>Build:</b> ${m.x}</p>${code ? `<pre>${paint(code[state.lang === "ts" ? 0 : 1])}</pre>` : ""}${practiceHtml(m.id, state)}</div>` : ""}</article>`;
        })
        .join("") || "<p>Nothing here yet. Choose All to see every module.</p>";

    const n = state.done.length;
    const next = MODULES.find((m) => !state.done.includes(m.id));
    el("count").textContent = `${n} of ${MODULES.length} done`;
    el("bar").value = n;
    el("nt").textContent = next ? next.t : "Roadmap complete";
    el("theme").textContent = state.theme === "dark" ? "Light" : "Dark";
    el("next").textContent = next ? `Open module ${next.id}` : "All modules done";
    el("next").disabled = !next;
    document.documentElement.dataset.theme = state.theme;

    document
      .querySelectorAll("[data-lang]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
    document
      .querySelectorAll("[data-f]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === filter)));

    if (focus) {
      document.querySelector(`[data-key="${focus}"]`)?.focus({ preventScroll: true });
    }
  }

  function jump(id) {
    filter = "all";
    open.add(id);
    render();
    const card = el(`m${id}`);
    card?.scrollIntoView({ block: "center" });
    card?.querySelector(".t")?.focus({ preventScroll: true });
  }

  el("map").addEventListener("change", (e) => {
    const id = e.target.dataset.done;
    if (!id) return;
    const state = getState();
    state.done = e.target.checked
      ? state.done.includes(id)
        ? state.done
        : [...state.done, id]
      : state.done.filter((x) => x !== id);
    persist(state);
    render();
  });

  el("map").addEventListener("input", (e) => {
    const id = e.target.dataset.src;
    if (!id) return;
    const state = getState();
    state.drafts[id] = e.target.value;
    persist(state);
  });

  el("map").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.open) {
      const id = btn.dataset.open;
      if (open.has(id)) open.delete(id);
      else open.add(id);
      render();
    } else if (btn.dataset.run) {
      const id = btn.dataset.run;
      const state = getState();
      const spec = EXERCISES[id];
      const source = state.drafts[id] ?? spec[1];
      runExercise(spec, source, (rows) => {
        res[id] = rows;
        if (rows.length > 0 && rows.every((r) => !r[1]) && !state.done.includes(id)) {
          state.done.push(id);
          persist(state);
        }
        render();
      });
    }
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.f) {
      filter = btn.dataset.f;
      render();
    }
  });

  el("next").addEventListener("click", () => {
    const next = MODULES.find((m) => !getState().done.includes(m.id));
    if (next) jump(next.id);
  });

  return { render, jump };
}
