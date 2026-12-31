import { PATTERNS } from "../data/patterns.js";
import { esc } from "../lib/highlight.js";

export function initPatterns() {
  document.getElementById("pats").innerHTML = PATTERNS.map(
    ([name, flow, watch]) =>
      `<details><summary>${esc(name)}</summary><ol class="flow">${flow
        .split(",")
        .map((step) => `<li>${esc(step)}</li>`)
        .join("")}</ol><p><b>Watch for:</b> ${esc(watch)}</p></details>`,
  ).join("");
}
