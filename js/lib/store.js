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

/**
 * Offline-first sync client for Supabase PostgREST.
 *
 * When `supabaseUrl`, `publishableKey`, and an authenticated `session`
 * (`{ accessToken, userId }`) are provided, progress automatically syncs
 * with `public.user_progress`. Otherwise it stays in localStorage mode.
 */
export function createSyncClient(onStatus, config = {}) {
  const url = (config.supabaseUrl || "").replace(/\/+$/, "");
  const key = config.publishableKey || "";
  let session = config.session || null;
  let online = false;
  let timer = null;

  const setOnline = (next) => {
    online = next;
    onStatus?.(online);
  };

  const canSync = () => Boolean(url && key && session?.accessToken && session?.userId);

  const headers = (extra = {}) => ({
    apikey: key,
    Authorization: `Bearer ${session.accessToken}`,
    Accept: "application/json",
    ...extra,
  });

  function setSession(nextSession) {
    session = nextSession;
    if (!canSync()) setOnline(false);
  }

  async function pull(currentState) {
    if (!canSync()) {
      setOnline(false);
      return currentState;
    }
    try {
      const endpoint = `${url}/rest/v1/user_progress?user_id=eq.${encodeURIComponent(
        session.userId,
      )}&select=done,lang,theme,drafts,updated_at`;
      const res = await fetch(endpoint, { headers: headers() });
      if (!res.ok) throw new Error(`Supabase GET failed (${res.status})`);
      const rows = await res.json();
      setOnline(true);

      const remote = Array.isArray(rows) ? rows[0] : null;
      if (remote && Array.isArray(remote.done)) {
        const merged = {
          done: remote.done,
          lang: remote.lang === "py" ? "py" : "ts",
          theme: remote.theme === "light" ? "light" : "dark",
          drafts: remote.drafts && typeof remote.drafts === "object" ? remote.drafts : {},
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
    if (!canSync() || !online) return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const endpoint = `${url}/rest/v1/user_progress?on_conflict=user_id`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: headers({
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates",
          }),
          body: JSON.stringify({
            user_id: session.userId,
            done: state.done,
            lang: state.lang,
            theme: state.theme,
            drafts: state.drafts,
            updated_at: new Date().toISOString(),
          }),
        });
        if (!res.ok) setOnline(false);
      } catch {
        setOnline(false);
      }
    }, 350);
  }

  return { pull, push, setSession };
}
