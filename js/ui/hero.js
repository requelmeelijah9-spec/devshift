import { DIFFS } from "../data/roadmap.js";

export function initHero() {
  const topic = document.getElementById("dt");
  const del = document.getElementById("dd");
  const add = document.getElementById("da");
  const more = document.getElementById("more");
  let di = 0;

  function render() {
    const [t, a, b] = DIFFS[di];
    topic.textContent = t;
    del.textContent = `- ${a}`;
    add.textContent = `+ ${b}`;
  }

  more.addEventListener("click", () => {
    di = (di + 1) % DIFFS.length;
    render();
  });

  render();
}
