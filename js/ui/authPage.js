import { checkPasswordStrength, getSession, signIn, signUp } from "../lib/auth.js";
import { loadLocalState, saveLocalState } from "../lib/store.js";

const session = getSession();
if (session) {
  window.location.replace("index.html");
}

let state = loadLocalState();
document.documentElement.dataset.theme = state.theme;

const themeBtn = document.getElementById("auth-theme");
const heading = document.getElementById("auth-heading");
const subtitle = document.getElementById("auth-subtitle");
const tabSignin = document.getElementById("tab-signin");
const tabSignup = document.getElementById("tab-signup");
const form = document.getElementById("auth-form");
const nameField = document.getElementById("name-field");
const nameInput = document.getElementById("auth-name");
const emailInput = document.getElementById("auth-email");
const pwInput = document.getElementById("auth-password");
const togglePw = document.getElementById("toggle-pw");
const pwHint = document.getElementById("pw-hint");
const msg = document.getElementById("auth-msg");
const submitBtn = document.getElementById("auth-submit");

let mode = new URLSearchParams(window.location.search).get("mode") === "signup" ? "signup" : "signin";

function updateThemeButton() {
  themeBtn.textContent = state.theme === "dark" ? "Light" : "Dark";
}

themeBtn.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = state.theme;
  saveLocalState(state);
  updateThemeButton();
});

function showError(text) {
  msg.textContent = text;
  msg.className = "auth-msg error";
  msg.hidden = false;
}

function clearMsg() {
  msg.hidden = true;
  msg.textContent = "";
}

function setMode(nextMode) {
  mode = nextMode;
  const isSignup = mode === "signup";
  tabSignin.classList.toggle("active", !isSignup);
  tabSignin.setAttribute("aria-selected", String(!isSignup));
  tabSignup.classList.toggle("active", isSignup);
  tabSignup.setAttribute("aria-selected", String(isSignup));
  nameField.hidden = !isSignup;
  nameInput.required = isSignup;
  pwInput.autocomplete = isSignup ? "new-password" : "current-password";
  pwHint.hidden = !isSignup;
  heading.textContent = isSignup ? "Create your DevShift account" : "Sign in to DevShift";
  subtitle.textContent = isSignup
    ? "Start clean at 0% with progress saved privately to your profile."
    : "Keep your roadmap milestones and lab drafts scoped to your profile.";
  submitBtn.textContent = isSignup ? "Create account" : "Sign in";
  clearMsg();
  if (isSignup) updatePwHint();
}

function updatePwHint() {
  if (mode !== "signup") return;
  if (!pwInput.value) {
    pwHint.textContent = "Minimum 8 characters. Mix letters, numbers, and symbols for a stronger password.";
    pwHint.className = "pw-hint";
    return;
  }
  const s = checkPasswordStrength(pwInput.value);
  pwHint.textContent = s.label;
  pwHint.className = `pw-hint ${s.ok ? (s.score >= 4 ? "strong" : "ok") : "weak"}`;
}

tabSignin.addEventListener("click", () => setMode("signin"));
tabSignup.addEventListener("click", () => setMode("signup"));
pwInput.addEventListener("input", updatePwHint);

togglePw.addEventListener("click", () => {
  const show = pwInput.type === "password";
  pwInput.type = show ? "text" : "password";
  togglePw.textContent = show ? "Hide" : "Show";
  togglePw.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearMsg();
  submitBtn.disabled = true;
  submitBtn.textContent = mode === "signup" ? "Creating account…" : "Signing in…";

  try {
    const result =
      mode === "signup"
        ? await signUp({
            name: nameInput.value,
            email: emailInput.value,
            password: pwInput.value,
          })
        : await signIn({
            email: emailInput.value,
            password: pwInput.value,
          });

    if (!result.ok) {
      showError(result.error);
      submitBtn.disabled = false;
      submitBtn.textContent = mode === "signup" ? "Create account" : "Sign in";
      return;
    }

    // Clear password field immediately before navigating.
    pwInput.value = "";
    window.location.replace("index.html");
  } catch (err) {
    showError(err instanceof Error ? err.message : "Authentication failed.");
    submitBtn.disabled = false;
    submitBtn.textContent = mode === "signup" ? "Create account" : "Sign in";
  }
});

updateThemeButton();
setMode(mode);
