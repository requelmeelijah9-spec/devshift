import { copyText } from "../lib/clipboard.js";
import { esc } from "../lib/highlight.js";
import { runExercise } from "../lib/runner.js";

const DEFAULT_CODE = `// Return { status: "ship", retries: 2 } with retries capped at 2
function guard(raw) {
  const data = JSON.parse(raw);
  return {
    status: data.ok ? "ship" : "hold",
    retries: data.retries, // cap this at 2 using Math.min(data.retries, 2)
  };
}`;

const SPEC = [
  "30-second first win",
  DEFAULT_CODE,
  [
    ["Ships valid payload", `eq(await guard('{"ok":true,"retries":1}'),{status:"ship",retries:1})`],
    ["Caps retries at 2", `eq(await guard('{"ok":true,"retries":9}'),{status:"ship",retries:2})`],
    ["Holds failed check", `eq(await guard('{"ok":false,"retries":0}'),{status:"hold",retries:0})`],
  ],
];

export function initFirstWin(getState, persist) {
  const card = document.getElementById("first-win");
  const badge = document.getElementById("fw-badge");
  const editor = document.getElementById("fw-code");
  const runBtn = document.getElementById("fw-run");
  const copyBtn = document.getElementById("fw-copy");
  const resetBtn = document.getElementById("fw-reset");
  const preview = document.getElementById("fw-out");

  if (!card || !editor) return { render: () => {} };

  function renderBadge() {
    const won = Boolean(getState().firstWin);
    card.classList.toggle("won", won);
    badge.textContent = won ? "First Win ✓" : "Optional warm-up";
    badge.classList.toggle("won", won);
  }

  function render() {
    const state = getState();
    editor.value = state.onboardingDraft ?? DEFAULT_CODE;
    renderBadge();
  }

  editor.addEventListener("input", () => {
    const state = getState();
    state.onboardingDraft = editor.value;
    persist(state);
  });

  copyBtn.addEventListener("click", () => copyText(editor.value, copyBtn));

  resetBtn.addEventListener("click", () => {
    const state = getState();
    state.onboardingDraft = null;
    editor.value = DEFAULT_CODE;
    persist(state);
    preview.innerHTML = `<p class="lab-empty">Reset. Fix <code>retries</code> and click Run to get your first win.</p>`;
  });

  runBtn.addEventListener("click", () => {
    runBtn.disabled = true;
    runBtn.textContent = "Running…";
    runExercise(SPEC, editor.value, (rows) => {
      runBtn.disabled = false;
      runBtn.textContent = "Run check";
      const allPassed = rows.length > 0 && rows.every((r) => !r[1]);
      const items = rows
        .map(
          ([label, err]) =>
            `<div class="res${err ? " bad" : ""}">${err ? "✗" : "✓"} ${esc(label)}${err ? " — " + esc(err) : ""}</div>`,
        )
        .join("");

      if (allPassed) {
        const state = getState();
        state.firstWin = true;
        persist(state);
        renderBadge();
        preview.innerHTML =
          `<div class="lab-pass-banner">✓ First Win unlocked — guardrails verified in sandbox.</div>` +
          items;
      } else {
        preview.innerHTML = items;
      }
    });
  });

  render();
  return { render };
}
