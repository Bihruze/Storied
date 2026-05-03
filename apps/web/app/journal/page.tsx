import { AppShell } from "@/components/shell/AppShell";
import { NavSidebar } from "@/components/shell/NavSidebar";
import { JournalDashboard } from "@/components/journal/JournalDashboard";

export default function JournalPage() {
  return (
    <AppShell topNavActive="journal">
      <NavSidebar active="current-tale" />
      <JournalDashboard />
    </AppShell>
  );
}
