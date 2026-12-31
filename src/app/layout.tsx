import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Analytics } from "@/components/analytics";
import { AskDohertyProvider } from "@/components/ask-doherty/ask-doherty";
import { AskSelectionPill } from "@/components/ask-doherty/ask-selection-pill";
import { LightboxHost } from "@/components/case-study/lightbox";
import { CustomCursor } from "@/components/custom-cursor";
import { PageReveal } from "@/components/page-reveal";
import { TransitionProvider } from "@/components/page-transition";
import { motionCssVars } from "@/lib/motion";
import { pageMetadata, SITE_URL } from "@/lib/site-metadata";
import "./globals.css";

/** Headlines. One weight only, so headings never fake a bold. */
const gloock = localFont({
  variable: "--font-gloock",
  src: "./fonts/Gloock-Regular.woff2",
  weight: "400",
});

/** Body text and small headings. */
const hostGrotesk = localFont({
  variable: "--font-host-grotesk",
  src: "./fonts/HostGrotesk-Variable.woff2",
  weight: "300 800",
});

/** Labels. */
const jetbrainsMono = localFont({
  variable: "--font-jetbrains-mono",
  src: "./fonts/JetBrainsMono-Variable.woff2",
  weight: "100 800",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({
    title: "Nifemi Adetiba | Product Designer",
    description:
      "Nifemi Adetiba designs and manages digital products, working with founders and teams to figure out what’s worth building, design how it works and take it from an idea to launch.",
    path: "/",
  }),
};

// Set in Vercel only (not .env.local), so local development never sends visits.
const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      style={motionCssVars}
      className={`${gloock.variable} ${hostGrotesk.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <head>
        <noscript>
          <style>{".hero-highlight::after{transform:none!important}"}</style>
        </noscript>
      </head>
      <body data-cursor="on-light" className="min-h-full">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:bg-paper focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-coal"
        >
          Skip to main content
        </a>
        <TransitionProvider>
          <AskDohertyProvider>
            {children}
            <AskSelectionPill />
          </AskDohertyProvider>
        </TransitionProvider>
        <LightboxHost />
        <PageReveal />
        <CustomCursor />
        {umamiWebsiteId && (
          <>
            <Script src="https://cloud.umami.is/script.js" data-website-id={umamiWebsiteId} strategy="afterInteractive" />
            <Analytics />
          </>
        )}
      </body>
    </html>
  );
}
