import { AppPageShell } from "@/components/app-page-shell";
import { CaptionGenerator } from "@/components/caption-generator";

export default function CaptionsPage() {
  return (
    <AppPageShell
      title="AI caption generator"
      subtitle="Draft on-brand social copy, then send it straight to the scheduler."
    >
      <CaptionGenerator embedded />
    </AppPageShell>
  );
}
