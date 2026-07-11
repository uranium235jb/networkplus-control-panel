import type { ReactNode } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Flag,
  LayoutDashboard,
  Orbit,
  Settings
} from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Orbit },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sections", label: "Sections", icon: ClipboardList },
  { href: "/study-plan", label: "Study Plan", icon: CalendarDays },
  { href: "/practice-tests", label: "Practice Tests", icon: BarChart3 },
  { href: "/weak-areas", label: "Weak Areas", icon: Flag },
  { href: "/settings", label: "Settings", icon: Settings }
] as const;

export function AppShell({
  children,
  pathname
}: {
  children: ReactNode;
  pathname: string;
}) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-[1600px] gap-6 px-4 py-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-6">
        <aside className="rounded-[2rem] border border-white/70 bg-slate-950 px-5 py-6 text-slate-100 shadow-soft">
          <div className="mb-8 space-y-3">
            <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              CompTIA N10-009
            </div>
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                Network+ Control Panel
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                Study order, weak spots, practice reps, and day-by-day execution in one place.
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-colors",
                    active ? "bg-white text-slate-950" : "text-slate-300 hover:bg-white/8 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 rounded-[1.5rem] bg-white/8 p-4 text-sm text-slate-200">
            <div className="text-xs uppercase tracking-[0.16em] text-slate-400">Plan Window</div>
            <div className="mt-2 font-medium">March 23 to April 19, 2026</div>
            <div className="mt-1 text-slate-300">America/Chicago · 22 hrs/week target</div>
          </div>
        </aside>

        <main className="pb-10">{children}</main>
      </div>
    </div>
  );
}
