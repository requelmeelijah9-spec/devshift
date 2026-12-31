const STORAGE_KEY = "devshift_v2";

const DEFAULT_STATE = () => ({
  done: [],
  firstWin: false,
  lang: "ts",
  theme: "dark",
  drafts: {},
  onboardingDraft: null,
});

export function loadLocalState() {
  const base = DEFAULT_STATE();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.done)) {
      return {
        ...base,
        ...raw,
        firstWin: Boolean(raw.firstWin),
        lang: raw.lang === "py" ? "py" : "ts",
        theme: raw.theme === "light" ? "light" : "dark",
        drafts: raw.drafts && typeof raw.drafts === "object" ? raw.drafts : {},
        onboardingDraft: typeof raw.onboardingDraft === "string" ? raw.onboardingDraft : null,
      };
    }
  } catch {
    // Ignore storage errors (private browsing, quota, etc.)
  }
  return base;
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

/**
 * FastAPI / SQLite-ready sync adapter.
 *
 * Defaults to zero-dependency offline `localStorage` mode.
 * When `config.apiBaseUrl` (e.g. "http://127.0.0.1:8000") is provided,
 * it syncs progress via:
 *   GET  {apiBaseUrl}/api/progress
 *   PUT  {apiBaseUrl}/api/progress
 */
export function createSyncClient(onStatus, config = {}) {
  const baseUrl = (config.apiBaseUrl || "").replace(/\/+$/, "");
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
      const res = await fetch(`${baseUrl}/api/progress`, { headers: headers() });
      if (!res.ok) throw new Error(`GET /api/progress failed (${res.status})`);
      const remote = await res.json();
      setOnline(true);

      if (remote && Array.isArray(remote.done)) {
        const merged = {
          ...DEFAULT_STATE(),
          ...currentState,
          ...remote,
          drafts: remote.drafts && typeof remote.drafts === "object" ? remote.drafts : currentState.drafts,
        };
        saveLocalState(merged);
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
        const res = await fetch(`${baseUrl}/api/progress`, {
          method: "PUT",
          headers: headers({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            done: state.done,
            firstWin: state.firstWin,
            lang: state.lang,
            theme: state.theme,
            drafts: state.drafts,
            onboardingDraft: state.onboardingDraft,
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
