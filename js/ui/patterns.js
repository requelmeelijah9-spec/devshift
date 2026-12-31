import { PATTERNS } from "../data/patterns.js";

export function initPatterns() {
  document.getElementById("pats").innerHTML = PATTERNS.map(
    ([name, flow, watch]) =>
      `<details><summary>${name}</summary><ol class="flow">${flow
        .split(",")
        .map((step) => `<li>${step}</li>`)
        .join("")}</ol><p><b>Watch for:</b> ${watch}</p></details>`,
  ).join("");
}
