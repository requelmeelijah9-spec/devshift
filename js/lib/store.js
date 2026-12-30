const STORAGE_KEY = "devshift";

export function loadLocalState() {
  let state = { done: [], lang: "ts", theme: "dark", drafts: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.done)) {
      state = {
        ...state,
        ...raw,
        drafts: raw.drafts && typeof raw.drafts === "object" ? raw.drafts : {},
      };
    }
  } catch {
    // Ignore storage errors (private mode, quota, etc.)
  }
  return state;
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function createSyncClient(onStatus) {
  let online = false;
  let timer = null;

  const setOnline = (next) => {
    online = next;
    onStatus?.(online);
  };

  async function pull(currentState) {
    if (location.protocol === "file:") {
      setOnline(false);
      return currentState;
    }
    try {
      const res = await fetch("/api/state", { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("API unavailable");
      const remote = await res.json();
      setOnline(true);
      if (remote && Array.isArray(remote.done)) {
        const hasRemoteData =
          remote.updated_at !== null || remote.done.length > 0;
        if (hasRemoteData) {
          const merged = {
            done: remote.done,
            lang: remote.lang === "py" ? "py" : "ts",
            theme: remote.theme === "light" ? "light" : "dark",
            drafts: remote.drafts && typeof remote.drafts === "object" ? remote.drafts : {},
          };
          saveLocalState(merged);
          return merged;
        }
      }
      return currentState;
    } catch {
      setOnline(false);
      return currentState;
    }
  }

  function push(state) {
    if (!online || location.protocol === "file:") return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            done: state.done,
            lang: state.lang,
            theme: state.theme,
            drafts: state.drafts,
          }),
        });
        if (!res.ok) setOnline(false);
      } catch {
        setOnline(false);
      }
    }, 350);
  }

  return { pull, push };
}
