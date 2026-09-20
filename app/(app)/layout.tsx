import { BottomNav } from "@/components/common/bottom-nav";

/**
 * Shell for the four main tabs. Extra bottom padding keeps content clear of
 * the floating nav bar.
 */
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <main className="flex-1 px-5 pb-28 pt-safe">{children}</main>
      <BottomNav />
    </div>
  );
}
