const IDS = ["i", "o", "d", "r"];

export function initCostLab() {
  const el = (id) => document.getElementById(id);

  function update() {
    const [i, o, d, r] = IDS.map((k) => +el(k).value);
    el("vi").textContent = i.toLocaleString();
    el("vo").textContent = o.toLocaleString();
    el("vd").textContent = d.toLocaleString();
    el("vr").textContent = `${r}%`;

    const month = (a, b) => ((i * a + o * b) / 1e6) * d * 30;
    const big = month(15, 60);
    const mix = (month(0.15, 0.6) * r) / 100 + big * (1 - r / 100);
    const usd = (v) => `$${Math.round(v).toLocaleString()}`;

    el("cost").innerHTML =
      `<strong>${usd(big - mix)} saved a month</strong>${usd(mix)} with routing, ${usd(big)} all flagship.`;
  }

  IDS.forEach((k) => el(k).addEventListener("input", update));
  update();
}
