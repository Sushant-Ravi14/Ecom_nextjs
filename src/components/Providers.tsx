"use client";

import { SessionProvider } from "next-auth/react";
import { AuthCartSync } from "@/components/AuthCartSync";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthCartSync />
      {children}
    </SessionProvider>
  );
}
