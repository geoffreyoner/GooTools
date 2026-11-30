import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { siteConfig } from "@/lib/tools";
import "./globals.css";

const themeScript = `(function(){try{var key="gootools_theme";var stored=localStorage.getItem(key);var theme=stored==="light"||stored==="dark"?stored:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var root=document.documentElement;root.dataset.theme=theme;root.style.colorScheme=theme;}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "GooTools — Private Client-Side Developer Tools",
    template: "%s | GooTools by Goomys",
  },
  description:
    "GooTools is a fast, modern collection of web and developer utilities that run 100% in your browser. Format JSON, decode JWT, compress images and more — no uploads, no tracking.",
  applicationName: "GooTools",
  authors: [{ name: siteConfig.author, url: siteConfig.authorUrl }],
  creator: siteConfig.author,
  publisher: siteConfig.author,
  keywords: [
    "developer tools",
    "online tools",
    "client-side",
    "privacy",
    "json formatter",
    "jwt decoder",
    "base64",
    "hash generator",
    "image compressor",
    "GooTools",
    "Goomys",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "GooTools",
    title: "GooTools — Private Client-Side Developer Tools",
    description:
      "Fast, private, 100% client-side utilities for developers and designers. Nothing you paste or upload leaves your browser.",
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "GooTools — Private Client-Side Developer Tools",
    description:
      "Fast, private, 100% client-side utilities for developers and designers.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1015" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <CommandPalette />
      </body>
    </html>
  );
}
