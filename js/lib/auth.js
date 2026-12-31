const ACCOUNTS_KEY = "devshift_accounts_v1";
const SESSION_KEY = "devshift_session_v1";
const LOCKOUT_KEY = "devshift_auth_lock_v1";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 30 * 1000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function deriveHash(password, saltBytes) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure Web Crypto API is unavailable in this browser.");
  }
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

function readAccounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function readLockout() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCKOUT_KEY));
    return raw && typeof raw === "object" ? raw : { count: 0, lockedUntil: 0 };
  } catch {
    return { count: 0, lockedUntil: 0 };
  }
}

function recordFailedAttempt() {
  const lock = readLockout();
  const count = (lock.count || 0) + 1;
  const lockedUntil = count >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
  localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ count, lockedUntil }));
  return lockedUntil;
}

function clearLockout() {
  try {
    localStorage.removeItem(LOCKOUT_KEY);
  } catch {
    // Ignore
  }
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function validateEmail(email) {
  return EMAIL_RE.test(normalizeEmail(email));
}

export function checkPasswordStrength(password) {
  const p = String(password || "");
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
  if (/\d/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;

  if (p.length < 8) return { ok: false, score, label: "Use at least 8 characters" };
  if (score <= 2) return { ok: true, score, label: "Fair password" };
  if (score <= 3) return { ok: true, score, label: "Good password" };
  return { ok: true, score, label: "Strong password" };
}

export function getSession() {
  try {
    const raw = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!raw || typeof raw !== "object") return null;
    if (typeof raw.userId !== "string" || typeof raw.expiresAt !== "number") return null;
    if (Date.now() > raw.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return {
      userId: raw.userId,
      email: typeof raw.email === "string" ? raw.email : "",
      name: typeof raw.name === "string" ? raw.name : "Developer",
      issuedAt: raw.issuedAt,
      expiresAt: raw.expiresAt,
    };
  } catch {
    return null;
  }
}

function createSession(account) {
  const now = Date.now();
  const session = {
    userId: account.id,
    email: account.email,
    name: account.name,
    issuedAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function signOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export async function signUp({ name, email, password }) {
  const cleanName = String(name || "").trim().slice(0, 60);
  const cleanEmail = normalizeEmail(email);

  if (cleanName.length < 2) {
    return { ok: false, error: "Please enter a display name (at least 2 characters)." };
  }
  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  const strength = checkPasswordStrength(password);
  if (!strength.ok) {
    return { ok: false, error: "Password must be at least 8 characters long." };
  }

  const accounts = readAccounts();
  if (accounts.some((a) => a.email === cleanEmail)) {
    return { ok: false, error: "An account with that email already exists. Try signing in." };
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await deriveHash(String(password), salt);
  const account = {
    id: crypto.randomUUID ? crypto.randomUUID() : bytesToHex(crypto.getRandomValues(new Uint8Array(12))),
    name: cleanName,
    email: cleanEmail,
    salt: bytesToHex(salt),
    hash,
    createdAt: new Date().toISOString(),
  };

  accounts.push(account);
  writeAccounts(accounts);
  clearLockout();
  return { ok: true, session: createSession(account) };
}

export async function signIn({ email, password }) {
  const lock = readLockout();
  if (lock.lockedUntil && Date.now() < lock.lockedUntil) {
    const secs = Math.ceil((lock.lockedUntil - Date.now()) / 1000);
    return { ok: false, error: `Too many failed attempts. Please wait ${secs}s and try again.` };
  }

  const cleanEmail = normalizeEmail(email);
  if (!validateEmail(cleanEmail) || !password) {
    return { ok: false, error: "Enter your email and password." };
  }

  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === cleanEmail);
  if (!account) {
    // Burn comparable PBKDF2 time to reduce user-enumeration timing signal.
    await deriveHash(String(password), new Uint8Array(16));
    recordFailedAttempt();
    return { ok: false, error: "Invalid email or password." };
  }

  const saltBytes = hexToBytes(account.salt);
  const computed = await deriveHash(String(password), saltBytes);
  if (!constantTimeEqualHex(computed, account.hash)) {
    const lockedUntil = recordFailedAttempt();
    if (lockedUntil) {
      return { ok: false, error: "Too many failed attempts. Please wait 30s and try again." };
    }
    return { ok: false, error: "Invalid email or password." };
  }

  clearLockout();
  return { ok: true, session: createSession(account) };
}
