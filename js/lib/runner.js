export function runExercise(spec, source, onDone) {
  const send = "postMessage";
  const body =
    source +
    `\n;(async()=>{const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Expected "+JSON.stringify(b)+", got "+JSON.stringify(a))};const out=[];${spec[2]
      .map(
        ([n, t]) =>
          `try{await(async()=>{${t}})();out.push([${JSON.stringify(n)},""])}catch(e){out.push([${JSON.stringify(n)},String(e.message||e)])}`,
      )
      .join("")}${send}(out)})()`;

  let w;
  let url;
  let t;
  const finish = (rows) => {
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
    w.onmessage = (e) => finish(e.data);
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
