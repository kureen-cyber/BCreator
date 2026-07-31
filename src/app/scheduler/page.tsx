import { AppPageShell } from "@/components/app-page-shell";
import { ContentCalendar } from "@/components/content-calendar";

export default function SchedulerPage() {
  return (
    <AppPageShell
      title="Social post scheduler"
      subtitle="Queue drafts by platform and date. Live network publish comes later."
      wide
    >
      <ContentCalendar embedded />
    </AppPageShell>
  );
}
