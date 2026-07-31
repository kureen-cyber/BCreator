export type ThemeMode = "light" | "dark";

export type AppSettings = {
  autoSave: boolean;
  showDraftBadges: boolean;
  contactEmail: string;
  theme: ThemeMode;
  memePopups: boolean;
  musicGenreId: string | null;
  musicEnabled: boolean;
};

export const APP_SETTINGS_KEY = "banterfolio-settings-v1";

export const DEFAULT_APP_SETTINGS: AppSettings = {
  autoSave: true,
  showDraftBadges: true,
  contactEmail: "",
  theme: "light",
  memePopups: true,
  musicGenreId: "deep-work",
  musicEnabled: true,
};

export function loadAppSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_APP_SETTINGS;
  try {
    const raw = window.localStorage.getItem(APP_SETTINGS_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    return { ...DEFAULT_APP_SETTINGS, ...(JSON.parse(raw) as AppSettings) };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveAppSettings(settings: AppSettings) {
  window.localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(settings));
}

export function applyTheme(theme: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
}
