import type { TopNavTab } from "./TopNav";
import { TopNav } from "./TopNav";
import { AudioPlayerBar } from "./AudioPlayerBar";
import { AchievementToasts } from "./AchievementToasts";

interface AppShellProps {
  children: React.ReactNode;
  topNavActive: TopNavTab;
}

export function AppShell({ children, topNavActive }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopNav active={topNavActive} />
      <div className="flex flex-1 pb-[72px]">{children}</div>
      <AudioPlayerBar />
      <AchievementToasts />
    </div>
  );
}
