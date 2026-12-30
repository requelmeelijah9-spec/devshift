export const PHASES = [
  [
    "Foundations and prompting",
    [
      [
        "Tokens, context windows and budgets",
        "Models read tokens, roughly 4 English characters each. Long inputs cost more and can exceed the context limit.",
        "Estimate the token count of your README and price it in the cost lab.",
      ],
      [
        "Temperature and probability",
        "The same prompt can produce different replies. Use a low temperature for extraction and classification.",
        "Pick a temperature for three features in your own app.",
      ],
      [
        "System prompts and few-shot examples",
        "A clear role plus two or three examples beats a long list of vague rules.",
        "Write a ticket urgency prompt with three examples.",
      ],
    ],
  ],
  [
    "APIs and structured outputs",
    [
      [
        "Schema-enforced JSON",
        "Constrain output with a schema and validate it with Zod or Pydantic before using it.",
        "Extract title and severity from a messy bug report.",
      ],
      [
        "Streaming and cancellation",
        "Stream tokens so users see progress, and always offer cancel and a timeout.",
        "Add a 12-second timeout to one request.",
      ],
      [
        "Model tiering",
        "Send simple tasks to small models and keep expensive ones for hard reasoning.",
        "Compare 0% and 80% routing in the cost lab.",
      ],
    ],
  ],
  [
    "Context and retrieval",
    [
      [
        "Chunking and embeddings",
        "Split on sentence or paragraph boundaries, with about 10–20% overlap.",
        "Chunk one document and read every boundary.",
      ],
      [
        "Hybrid search and reranking",
        "Vectors find meaning; keyword search finds exact IDs. Merge both, then rerank.",
        "Write two queries where vector search alone would fail.",
      ],
      [
        "Citations and abstention",
        "Require numbered citations and let the model say the answer isn’t there.",
        "Add a minimum relevance score to a retrieval flow.",
      ],
    ],
  ],
  [
    "Agents and tools",
    [
      [
        "Function calling",
        "The model requests a tool and arguments; your backend validates and runs it.",
        "Define two read-only tool schemas.",
      ],
      [
        "Bounded workflows",
        "Prefer fixed steps and always cap how many a loop may take.",
        "Diagram a classify, retrieve, draft flow.",
      ],
      [
        "Human approval gates",
        "Writes, refunds and deletes wait for a person to approve them.",
        "Label four actions as automatic or approval needed.",
      ],
    ],
  ],
  [
    "Evals, security and operations",
    [
      [
        "Golden datasets",
        "Keep 30–50 real inputs with expected results and run them on every prompt change.",
        "Write five edge cases for a ticket classifier.",
      ],
      [
        "Prompt injection",
        "Treat user and retrieved text as untrusted. Delimiters help, but permissions must be enforced server-side.",
        "Try to override your own summarizer prompt.",
      ],
      [
        "Caching and observability",
        "Log prompt version, latency, tokens and cache hits. Rate-limit each user.",
        "Choose three alerts to set before launch.",
      ],
    ],
  ],
];

export const MODULES = PHASES.flatMap(([phase, list], p) =>
  list.map(([t, c, x], m) => ({
    id: `${p + 1}.${m + 1}`,
    t,
    c,
    x,
    phase,
    first: m === 0,
  })),
);

export const DIFFS = [
  [
    "Routing",
    'if (msg.includes("refund")) billing();',
    "const { intent } = Route.parse(await llm(msg));",
  ],
  [
    "Testing",
    'expect(reply).toBe("Resets Monday.");',
    "expect(await grounded(reply, docs)).toBeGreaterThan(0.9);",
  ],
  [
    "Safety",
    "await db.delete(args.id);",
    "if (tool.isWrite) return queueApproval(args);",
  ],
];
