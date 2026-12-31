export const CODE = {
  "1.1": [
    `// Rough estimate
const tokens = (s: string) => Math.ceil(s.length / 4);`,
    `# Rough estimate
def tokens(s: str) -> int:
    return (len(s) + 3) // 4`,
  ],
  "1.2": [
    `const req = { temperature: 0, messages }; // extraction`,
    `req = {"temperature": 0, "messages": messages}  # extraction`,
  ],
  "1.3": [
    `const messages = [
  { role: "system", content: "Reply low or high." },
  { role: "user", content: "Footer typo" },
  { role: "assistant", content: "low" },
  { role: "user", content: ticket }
];`,
    `messages = [
    {"role": "system", "content": "Reply low or high."},
    {"role": "user", "content": "Footer typo"},
    {"role": "assistant", "content": "low"},
    {"role": "user", "content": ticket},
]`,
  ],
  "2.1": [
    `const Bug = z.object({
  title: z.string(),
  severity: z.enum(["low", "high"])
});
const bug = Bug.safeParse(data);`,
    `class Bug(BaseModel):
    title: str
    severity: Literal["low", "high"]

bug = Bug.model_validate_json(raw)`,
  ],
  "2.2": [
    `const res = await fetch("/api/stream", {
  signal: AbortSignal.timeout(12000)
});
for await (const part of res.body) render(part);`,
    `async with asyncio.timeout(12):
    async for part in stream(prompt):
        render(part)`,
  ],
  "2.3": [
    `const model = task === "classify" ? "small" : "large";`,
    `model = "small" if task == "classify" else "large"`,
  ],
  "3.1": [
    `function chunk(t: string, size = 240, overlap = 40) {
  const out: string[] = [];
  for (let i = 0; i < t.length; i += size - overlap)
    out.push(t.slice(i, i + size));
  return out;
}`,
    `def chunk(t, size=240, overlap=40):
    step = size - overlap
    return [t[i:i + size] for i in range(0, len(t), step)]`,
  ],
  "3.2": [
    `const found = merge(await vector(q), await keyword(q));
const top = rerank(q, found).slice(0, 5);`,
    `found = merge(vector(q), keyword(q))
top = rerank(q, found)[:5]`,
  ],
  "3.3": [
    `if (!top.length || top[0].score < MIN) return "Not in the docs.";`,
    `if not top or top[0].score < MIN:
    return "Not in the docs."`,
  ],
  "4.1": [
    `const tool = {
  name: "get_status",
  parameters: { type: "object",
    properties: { service: { type: "string" } },
    required: ["service"] }
};`,
    `tool = {
    "name": "get_status",
    "parameters": {"type": "object",
        "properties": {"service": {"type": "string"}},
        "required": ["service"]},
}`,
  ],
  "4.2": [
    `for (let step = 0; step < 5; step++) {
  const next = await plan(history);
  if (next.done) return next.output;
  history.push(await run(next.call));
}
throw new Error("Step limit reached");`,
    `for step in range(5):
    nxt = plan(history)
    if nxt.done:
        return nxt.output
    history.append(run(nxt.call))
raise RuntimeError("Step limit reached")`,
  ],
  "4.3": [
    `if (tool.access === "write") {
  return queueApproval(tool); // a person decides
}`,
    `if tool.access == "write":
    return queue_approval(tool)  # a person decides`,
  ],
  "5.1": [
    `let passed = 0;
for (const c of cases)
  if ((await classify(c.input)) === c.expect) passed++;`,
    `passed = sum(classify(c["input"]) == c["expect"] for c in cases)`,
  ],
  "5.2": [
    `const prompt = "Summarize only the text in <doc>.\\n"
  + "<doc>" + escapeXml(raw) + "</doc>";`,
    `prompt = ("Summarize only the text in <doc>.\\n"
    f"<doc>{escape(raw)}</doc>")`,
  ],
  "5.3": [
    `log({ promptVersion, model, latencyMs, tokens, cacheHit });`,
    `log(prompt_version=version, model=model, latency_ms=ms, tokens=tokens)`,
  ],
};
