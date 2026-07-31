"use client";

import { useEffect, useState } from "react";
import { applyTheme, loadAppSettings } from "@/lib/app-settings";
import { CodingMemePopup } from "@/components/coding-meme-popup";
import { GlobalFocusMusic } from "@/components/global-focus-music";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [memePopups, setMemePopups] = useState(true);

  useEffect(() => {
    const settings = loadAppSettings();
    applyTheme(settings.theme);
    setMemePopups(settings.memePopups);
    setReady(true);

    function onSettings(event: Event) {
      const detail = (event as CustomEvent).detail as
        | { memePopups?: boolean }
        | undefined;
      if (detail?.memePopups !== undefined) {
        setMemePopups(detail.memePopups);
      }
    }
    window.addEventListener("banterfolio-settings", onSettings);
    return () => window.removeEventListener("banterfolio-settings", onSettings);
  }, []);

  return (
    <>
      {children}
      {ready ? <GlobalFocusMusic /> : null}
      {ready && memePopups ? <CodingMemePopup /> : null}
    </>
  );
}
