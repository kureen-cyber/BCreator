import { DEMO_SESSION_COOKIE, LOCAL_SESSION_COOKIE } from "@/lib/platform-types";

export const DEMO_SESSION_KEY = "banterfolio-demo-session";

export function hasDemoSession() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(DEMO_SESSION_KEY) === "1";
}

export function startDemoSession() {
  window.localStorage.setItem(DEMO_SESSION_KEY, "1");
  document.cookie = `${DEMO_SESSION_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
}

export function endDemoSession() {
  window.localStorage.removeItem(DEMO_SESSION_KEY);
  document.cookie = `${DEMO_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function clearStudioSessions() {
  endDemoSession();
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("banterfolio-local-session");
  }
  document.cookie = `${LOCAL_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
  document.cookie = `${DEMO_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
