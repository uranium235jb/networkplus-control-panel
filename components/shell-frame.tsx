"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { AppShell } from "@/components/app-shell";

export function ShellFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return <AppShell pathname={pathname}>{children}</AppShell>;
}
