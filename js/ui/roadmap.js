import { CODE } from "../data/codeSamples.js";
import { EXERCISES } from "../data/exercises.js";
import { MODULES, PHASES } from "../data/roadmap.js";
import { copyText } from "../lib/clipboard.js";
import { esc, paint } from "../lib/highlight.js";
import { runExercise } from "../lib/runner.js";

export function createRoadmapUI(getState, persist) {
  const open = new Set();
  const res = {};
  let filter = "all";
  let rewardTimer = null;

  const el = (id) => document.getElementById(id);

  function showChapatiReward(moduleId, total) {
    let toast = el("chapati-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "chapati-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      Object.assign(toast.style, {
        position: "fixed",
        bottom: "1.25rem",
        right: "1.25rem",
        zIndex: "1000",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        padding: "0.75rem 1rem",
        borderRadius: "10px",
        background: "var(--surface, #1f2937)",
        color: "var(--text, #f9fafb)",
        border: "1px solid var(--border, rgba(255,255,255,0.12))",
        boxShadow: "0 10px 25px rgba(0,0,0,0.28)",
        fontSize: "0.9rem",
        transition: "opacity 0.2s ease, transform 0.2s ease",
      });
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span><strong>Module ${esc(moduleId)} done!</strong> Treat yourself to a chapati (${total} earned).</span><button type="button" class="ghost-btn" style="padding:0.2rem 0.45rem;font-size:0.8rem" aria-label="Dismiss reward">Claim</button>`;
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
    const close = () => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      clearTimeout(rewardTimer);
    };
    toast.querySelector("button").onclick = close;
    clearTimeout(rewardTimer);
    rewardTimer = setTimeout(close, 5000);
  }

  function codeBlockHtml(id, lang) {
    const code = CODE[id];
    if (!code) return "";
    const label = lang === "ts" ? "TypeScript" : "Python";
    return `<div class="code-card">
      <div class="code-head">
        <span>${label}</span>
        <button type="button" class="ghost-btn" data-copy-code="${id}">Copy</button>
      </div>
      <pre>${paint(code[lang === "ts" ? 0 : 1])}</pre>
    </div>`;
  }

  function practiceHtml(id, state) {
    const spec = EXERCISES[id];
    if (!spec) return "";
    const draft = state.drafts[id] ?? spec[1];
    const runRows = res[id] || [];
    const allPassed = runRows.length > 0 && runRows.every((r) => !r[1]);
    const rows = runRows
      .map(
        ([label, err]) =>
          `<div class="res${err ? " bad" : ""}">${err ? "✗" : "✓"} ${esc(label)}${err ? " — " + esc(err) : ""}</div>`,
      )
      .join("");
    const outputHtml = runRows.length
      ? `${allPassed ? `<div class="lab-pass-banner">✓ Lab passed — module marked complete.</div>` : ""}${rows}`
      : `<p class="lab-empty">Edit the sandbox on the left, then press <strong>Run tests</strong> for live verification.</p>`;

    return `<div class="lab-wrap">
      <div class="lab-bar">
        <span>Interactive Lab Sandbox</span>
        <div class="lab-actions">
          <button type="button" class="ghost-btn" data-copy-lab="${id}">Copy</button>
          <button type="button" class="ghost-btn" data-reset-lab="${id}">Reset</button>
          <button type="button" class="em-btn" data-run="${id}" data-key="r${id}">Run tests</button>
        </div>
      </div>
      <div class="lab-split">
        <div class="lab-editor">
          <p>${esc(spec[0])}</p>
          <textarea data-src="${id}" data-key="s${id}" spellcheck="false" aria-label="Exercise code ${id}">${esc(draft)}</textarea>
        </div>
        <div class="lab-output" aria-live="polite">
          <div class="lab-out-head">Live Preview / Test Output</div>
          ${outputHtml}
        </div>
      </div>
    </div>`;
  }

  function renderMilestones(state) {
    const container = el("milestones");
    if (!container) return;
    container.innerHTML = PHASES.map(([phase], p) => {
      const phaseMods = MODULES.filter((m) => m.phase === phase);
      const k = phaseMods.filter((m) => state.done.includes(m.id)).length;
      const done = k === phaseMods.length;
      return `<button type="button" class="ms-btn${done ? " done" : ""}" data-phase="${p + 1}">
        <span>Phase ${p + 1} · ${k}/${phaseMods.length}</span>
        <strong>${esc(phase)}</strong>
      </button>`;
    }).join("");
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
          const phaseMods = MODULES.filter((x) => x.phase === m.phase);
          const k = phaseMods.filter((x) => state.done.includes(x.id)).length;
          const phaseNum = m.id.split(".")[0];
          const hasLab = Boolean(EXERCISES[m.id]);
          const heading =
            m.phase === prev
              ? ""
              : `<h3 id="phase-${phaseNum}"><span>${(prev = m.phase)}</span><small>${k} of ${phaseMods.length}</small></h3><div class="seg" aria-hidden="true">${phaseMods.map((_, j) => `<i class="${j < k ? "on" : ""}"></i>`).join("")}</div>`;

          return `${heading}<article class="${isDone ? "done" : ""}" id="m${m.id}">
            <div class="head">
              <input type="checkbox" data-done="${m.id}" data-key="c${m.id}" ${isDone ? "checked" : ""} aria-label="Complete ${m.id}">
              <button type="button" class="t" data-open="${m.id}" data-key="o${m.id}" aria-expanded="${isOpen}">${m.id} ${esc(m.t)}</button>
              ${hasLab ? `<span class="lab-pill">Lab</span>` : ""}
            </div>
            ${isOpen ? `<div class="body"><p>${esc(m.c)}</p><p><b>Build:</b> ${esc(m.x)}</p>${codeBlockHtml(m.id, state.lang)}${practiceHtml(m.id, state)}</div>` : ""}
          </article>`;
        })
        .join("") || `<p>Nothing here yet. Choose <strong>All</strong> to see every module.</p>`;

    const n = state.done.length;
    const pct = Math.round((n / MODULES.length) * 100);
    const next = MODULES.find((m) => !state.done.includes(m.id));
    const pctEl = el("pct");
    if (pctEl) pctEl.textContent = `${pct}%`;
    el("count").textContent = `${n} of ${MODULES.length} milestones complete`;
    el("bar").value = n;
    el("nt").textContent = next ? next.t : "All milestones complete";
    el("theme").textContent = state.theme === "dark" ? "Light" : "Dark";
    el("next").textContent = next ? `Open ${next.id}` : "Complete";
    el("next").disabled = !next;
    document.documentElement.dataset.theme = state.theme;

    renderMilestones(state);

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
    const wasDone = state.done.includes(id);
    state.done = e.target.checked
      ? wasDone
        ? state.done
        : [...state.done, id]
      : state.done.filter((x) => x !== id);
    persist(state);
    render();
    if (e.target.checked && !wasDone) {
      showChapatiReward(id, state.done.length);
    }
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
    const state = getState();

    if (btn.dataset.open) {
      const id = btn.dataset.open;
      if (open.has(id)) open.delete(id);
      else open.add(id);
      render();
    } else if (btn.dataset.copyCode) {
      const id = btn.dataset.copyCode;
      const sample = CODE[id]?.[state.lang === "ts" ? 0 : 1];
      if (sample) copyText(sample, btn);
    } else if (btn.dataset.copyLab) {
      const id = btn.dataset.copyLab;
      const text = state.drafts[id] ?? EXERCISES[id]?.[1] ?? "";
      copyText(text, btn);
    } else if (btn.dataset.resetLab) {
      const id = btn.dataset.resetLab;
      delete state.drafts[id];
      delete res[id];
      persist(state);
      render();
    } else if (btn.dataset.run) {
      const id = btn.dataset.run;
      const spec = EXERCISES[id];
      const source = state.drafts[id] ?? spec[1];
      btn.disabled = true;
      btn.textContent = "Running…";
      runExercise(spec, source, (rows) => {
        res[id] = rows;
        const newlyCompleted = rows.length > 0 && rows.every((r) => !r[1]) && !state.done.includes(id);
        if (newlyCompleted) {
          state.done.push(id);
          persist(state);
        }
        render();
        if (newlyCompleted) {
          showChapatiReward(id, state.done.length);
        }
      });
    }
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.f) {
      filter = btn.dataset.f;
      render();
    } else if (btn.dataset.phase) {
      filter = "all";
      render();
      el(`phase-${btn.dataset.phase}`)?.scrollIntoView({ block: "start" });
    }
  });

  el("next").addEventListener("click", () => {
    const next = MODULES.find((m) => !getState().done.includes(m.id));
    if (next) jump(next.id);
  });

  return { render, jump };
}
