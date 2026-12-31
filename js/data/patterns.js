export const PATTERNS = [
  [
    "Structured extraction",
    "Text,Model with schema,Validate,Save",
    "Invalid output. Retry once, then send to a person.",
  ],
  [
    "Hybrid RAG",
    "Question,Vector and keyword search,Rerank,Cited answer",
    "Weak matches. Abstain below a relevance score.",
  ],
  [
    "Router and specialists",
    "Request,Small router,Specialist,Validate",
    "Misrouting. Keep a general fallback.",
  ],
  [
    "Fallback gateway",
    "App,Rate limit and cache,Main or backup model,Log",
    "Provider outage. Time out and switch.",
  ],
  [
    "Human approval",
    "Goal,Plan,Approval,Write action",
    "Unapproved writes. Enforce the gate in the backend.",
  ],
];
