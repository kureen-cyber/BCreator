import { LOCAL_SESSION_COOKIE, LOCAL_SESSION_KEY } from "@/lib/platform-types";

export function hasLocalSession() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(LOCAL_SESSION_KEY) === "1";
}

export function startLocalSession() {
  window.localStorage.setItem(LOCAL_SESSION_KEY, "1");
  document.cookie = `${LOCAL_SESSION_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
}

export function endLocalSession() {
  window.localStorage.removeItem(LOCAL_SESSION_KEY);
  document.cookie = `${LOCAL_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
