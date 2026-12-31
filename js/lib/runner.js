export function runExercise(spec, source, onDone) {
  const MAX_SOURCE_LENGTH = 20000;
  if (typeof source !== "string" || source.length > MAX_SOURCE_LENGTH) {
    onDone([["Input rejected", "Code exceeds the 20,000-character sandbox limit."]]);
    return;
  }

  // Shadow network/loader globals inside the worker so sandboxed code stays offline.
  const prelude = `"use strict";
const __send = self.postMessage.bind(self);
const fetch = undefined;
const XMLHttpRequest = undefined;
const WebSocket = undefined;
const EventSource = undefined;
const importScripts = undefined;
const navigator = undefined;
`;

  const body =
    prelude +
    source +
    `\n;(async()=>{const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Expected "+JSON.stringify(b)+", got "+JSON.stringify(a))};const out=[];${spec[2]
      .map(
        ([n, t]) =>
          `try{await(async()=>{${t}})();out.push([${JSON.stringify(n)},""])}catch(e){out.push([${JSON.stringify(n)},String(e.message||e)])}`,
      )
      .join("")}__send(out)})()`;

  let w;
  let url;
  let t;
  let settled = false;
  const finish = (rows) => {
    if (settled) return;
    settled = true;
    clearTimeout(t);
    w?.terminate();
    if (url) URL.revokeObjectURL(url);
    onDone(rows);
  };

  try {
    url = URL.createObjectURL(new Blob([body], { type: "text/javascript" }));
    w = new Worker(url);
    t = setTimeout(
      () =>
        finish([
          ["Time limit", "No result after 2 seconds. Check for an endless loop."],
        ]),
      2000,
    );
    w.onmessage = (e) => {
      const data = Array.isArray(e.data) ? e.data : [["Error", "Unexpected sandbox response."]];
      finish(data.slice(0, 20).map((row) => [String(row?.[0] ?? ""), String(row?.[1] ?? "")]));
    };
    w.onerror = (e) => {
      e.preventDefault();
      finish([
        ["Code did not run", e.message || "This viewer blocked the test runner."],
      ]);
    };
  } catch {
    finish([["Code did not run", "This viewer blocked the test runner."]]);
  }
}
