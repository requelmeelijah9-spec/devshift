export const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const TOKEN =
  /(\/\/.*$|#.*$)|("(?:\\.|[^"\\\n])*")|\b(const|function|return|for|let|if|def|class|in)\b|\b(\d+)\b/gm;

export function paint(raw) {
  let out = "";
  let last = 0;
  for (const m of raw.matchAll(TOKEN)) {
    const k = m[1] ? "com" : m[2] ? "str" : m[3] ? "kw" : "num";
    out += esc(raw.slice(last, m.index)) + `<span class="${k}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(raw.slice(last));
}
