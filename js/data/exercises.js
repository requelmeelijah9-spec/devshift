export const EXERCISES = {
  "2.1": [
    "solve(reply) returns {severity} only for low or high, otherwise null. It must never throw.",
    `function solve(reply) {\n  return JSON.parse(reply);\n}`,
    [
      ["Reads a good reply", `eq(await solve('{"severity":"high"}'),{severity:"high"})`],
      ["Survives chatty text", `eq(await solve("Sure!"),null)`],
      ["Rejects invented values", `eq(await solve('{"severity":"huge"}'),null)`],
    ],
  ],
  "2.2": [
    "A call can fail. solve(llm) tries at most twice, then returns null.",
    `async function solve(llm) {\n  return await llm();\n}`,
    [
      [
        "Recovers on the second try",
        `let n=0;eq(await solve(async()=>{if(!n++)throw Error("timeout");return "ok"}),"ok")`,
      ],
      [
        "Stops after two",
        `let n=0;eq(await solve(async()=>{n++;throw Error("down")}),null);eq(n,2)`,
      ],
    ],
  ],
  "3.3": [
    "solve(hits) returns the top hit's text, or 'Not in the docs.' when there is no hit or its score is under 0.5.",
    `function solve(hits) {\n  return hits[0].text;\n}`,
    [
      ["Answers a strong match", `eq(await solve([{text:"A",score:0.9}]),"A")`],
      ["Abstains on a weak match", `eq(await solve([{text:"B",score:0.1}]),"Not in the docs.")`],
      ["Handles no results", `eq(await solve([]),"Not in the docs.")`],
    ],
  ],
  "4.2": [
    "solve(plan) repeats until plan() returns {done:true, answer}. Stop after 5 calls and return null.",
    `async function solve(plan) {\n  while (true) {\n    const s = await plan();\n    if (s.done) return s.answer;\n  }\n}`,
    [
      ["Returns the answer", `eq(await solve(async()=>({done:true,answer:"y"})),"y")`],
      [
        "Stops at five",
        `let n=0;eq(await solve(async()=>{if(++n>20)throw Error("Still looping");return {done:false}}),null);eq(n,5)`,
      ],
    ],
  ],
  "4.3": [
    "solve(tool, run) runs read tools only. Anything else returns 'needs approval' without running.",
    `function solve(tool, run) {\n  return run(tool);\n}`,
    [
      ["Runs a read", `eq(await solve({access:"read"},()=>"ok"),"ok")`],
      [
        "Holds a write",
        `let ran=false;eq(await solve({access:"write"},()=>ran=true),"needs approval");eq(ran,false)`,
      ],
      ["Holds an unknown kind", `eq(await solve({},()=>"x"),"needs approval")`],
    ],
  ],
};
