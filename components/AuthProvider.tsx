"use client";

import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import { useMemo, type ReactNode } from "react";
import { msalConfig } from "@/lib/msalConfig";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const msalInstance = useMemo(() => new PublicClientApplication(msalConfig), []);

  return <MsalProvider instance={msalInstance}>{children}</MsalProvider>;
}
