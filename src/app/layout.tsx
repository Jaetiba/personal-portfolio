import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono } from "next/font/google";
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

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
});

const generalSans = localFont({
  variable: "--font-general-sans",
  src: [
    { path: "./fonts/GeneralSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/GeneralSans-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/GeneralSans-Semibold.woff2", weight: "600", style: "normal" },
  ],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({
    title: "Nifemi Adetiba | Product Designer",
    description:
      "Nifemi Adetiba is a product designer who creates websites and products people trust, across real estate, transport, delivery, finance and communities.",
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
      className={`${fraunces.variable} ${generalSans.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <head>
        <noscript>
          <style>{".trust-underline::after{transform:none!important}"}</style>
        </noscript>
      </head>
      <body data-cursor="on-light" className="min-h-full">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:bg-paper focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-burgundy"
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
