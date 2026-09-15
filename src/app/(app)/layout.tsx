import AppShell from "@/components/AppShell";
import GuestGuard from "@/components/GuestGuard";

/* The radio player is mounted in the ROOT layout, not here — see the note
   there. Routes like /clock and /lesson sit outside this group, and a player
   mounted at this level would be destroyed the moment a learner walked into
   one of them. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuestGuard>
      <AppShell>{children}</AppShell>
    </GuestGuard>
  );
}
