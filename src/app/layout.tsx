import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { TelemetryProvider } from "@/lib/analytics/provider";
import { Toaster } from "@/components/ui/sonner";
import { CookieBanner } from "@/components/cookie-banner";
import { JsonLd } from "@/components/seo/json-ld";
import { PreviewBanner } from "@/components/preview-banner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "App",
  description: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-foreground focus:text-background focus:rounded-lg focus:text-sm focus:font-medium"
        >
          Skip to main content
        </a>
        {process.env.PREVIEW_MODE === 'true' && <PreviewBanner />}
        <JsonLd type="organization" />
        <JsonLd type="website" />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TelemetryProvider><div id="main-content">{children}</div></TelemetryProvider>
          <Toaster />
          <CookieBanner />
        </ThemeProvider>
        {!process.env.PREVIEW_MODE && (
          <Script
            src="https://js.stripe.com/v3/"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
