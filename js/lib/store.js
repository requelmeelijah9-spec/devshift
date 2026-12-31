const BASE_STORAGE_KEY = "devshift_v2";
const MAX_DRAFT_LEN = 20000;
const VALID_ID_RE = /^[1-5]\.[1-3]$/;

const DEFAULT_STATE = () => ({
  done: [],
  firstWin: false,
  lang: "ts",
  theme: "dark",
  drafts: {},
  onboardingDraft: null,
});

function storageKeyFor(userId) {
  return userId && typeof userId === "string"
    ? `${BASE_STORAGE_KEY}:user:${userId}`
    : BASE_STORAGE_KEY;
}

function sanitizeDrafts(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (VALID_ID_RE.test(k) && typeof v === "string") {
      out[k] = v.slice(0, MAX_DRAFT_LEN);
    }
  }
  return out;
}

function sanitizeState(raw) {
  const base = DEFAULT_STATE();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const doneSet = new Set();
  if (Array.isArray(raw.done)) {
    for (const id of raw.done) {
      if (typeof id === "string" && VALID_ID_RE.test(id)) doneSet.add(id);
    }
  }
  return {
    done: [...doneSet],
    firstWin: Boolean(raw.firstWin),
    lang: raw.lang === "py" ? "py" : "ts",
    theme: raw.theme === "light" ? "light" : "dark",
    drafts: sanitizeDrafts(raw.drafts),
    onboardingDraft:
      typeof raw.onboardingDraft === "string"
        ? raw.onboardingDraft.slice(0, MAX_DRAFT_LEN)
        : null,
  };
}

function isSafeApiUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol === "https:") return true;
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function loadLocalState(userId = null) {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKeyFor(userId)));
    return sanitizeState(raw);
  } catch {
    return DEFAULT_STATE();
  }
}

export function saveLocalState(state, userId = null) {
  try {
    localStorage.setItem(storageKeyFor(userId), JSON.stringify(sanitizeState(state)));
  } catch {
    // Ignore storage errors (private browsing, quota, etc.)
  }
}

/**
 * FastAPI / SQLite-ready sync adapter.
 *
 * Defaults to zero-dependency offline `localStorage` mode.
 * When a safe `config.apiBaseUrl` (https:// or http://localhost|127.0.0.1) is provided,
 * it syncs progress via:
 *   GET  {apiBaseUrl}/api/progress
 *   PUT  {apiBaseUrl}/api/progress
 */
export function createSyncClient(onStatus, config = {}) {
  const rawBase = (config.apiBaseUrl || "").replace(/\/+$/, "");
  const baseUrl = rawBase && isSafeApiUrl(rawBase) ? rawBase : "";
  const headers = (extra = {}) => ({
    Accept: "application/json",
    ...(config.token ? { Authorization: `Bearer ${config.token}` } : {}),
    ...extra,
  });

  let online = false;
  let timer = null;

  const setOnline = (next) => {
    online = next;
    onStatus?.(online);
  };

  async function pull(currentState) {
    if (!baseUrl) {
      setOnline(false);
      return currentState;
    }
    try {
      const res = await fetch(`${baseUrl}/api/progress`, {
        headers: headers(),
        credentials: "same-origin",
      });
      if (!res.ok) throw new Error(`GET /api/progress failed (${res.status})`);
      const remote = await res.json();
      setOnline(true);

      if (remote && Array.isArray(remote.done)) {
        const merged = sanitizeState({
          ...currentState,
          ...remote,
          drafts:
            remote.drafts && typeof remote.drafts === "object"
              ? remote.drafts
              : currentState.drafts,
        });
        saveLocalState(merged, config.userId || null);
        return merged;
      }
      return currentState;
    } catch {
      setOnline(false);
      return currentState;
    }
  }

  function push(state) {
    if (!baseUrl || !online) return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const safe = sanitizeState(state);
        const res = await fetch(`${baseUrl}/api/progress`, {
          method: "PUT",
          headers: headers({ "Content-Type": "application/json" }),
          credentials: "same-origin",
          body: JSON.stringify({
            ...safe,
            updatedAt: new Date().toISOString(),
          }),
        });
        if (!res.ok) setOnline(false);
      } catch {
        setOnline(false);
      }
    }, 300);
  }

  return { pull, push };
}
