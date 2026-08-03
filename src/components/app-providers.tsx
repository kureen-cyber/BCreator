"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  applyTheme,
  loadAppSettings,
} from "@/lib/app-settings";
import { GlobalFocusMusic } from "@/components/global-focus-music";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const settings = loadAppSettings();
    applyTheme(settings.theme);
    setReady(true);
  }, []);

  return (
    <>
      {children}
      {ready ? <GlobalFocusMusic /> : null}
    </>
  );
}
