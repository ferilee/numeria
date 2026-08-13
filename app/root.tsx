import { AppProviders, createAgentNativeQueryClient, getLocaleInitScript, getThemeInitScript } from "@agent-native/core/client";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, type LinksFunction } from "react-router";
import { useState } from "react";
import stylesheet from "./global.css?url";

export const links: LinksFunction = () => [{ rel: "stylesheet", href: stylesheet }];
const themeScript = getThemeInitScript();
const localeScript = getLocaleInitScript();

export function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="id" suppressHydrationWarning><head>
    <meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#081526" /><title>Kota Aljabar — Dashboard Guru</title>
    <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeScript }} />
    <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: localeScript }} />
    <Meta /><Links />
  </head><body>{children}<ScrollRestoration /><Scripts /></body></html>;
}

export default function Root() {
  const [queryClient] = useState(() => createAgentNativeQueryClient());
  return <AppProviders queryClient={queryClient}><Outlet /></AppProviders>;
}

export { ErrorBoundary } from "@agent-native/core/client";
