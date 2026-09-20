import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { AppProviders } from "@/components/common/app-providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PackPilot — Smart Packing Lists",
    template: "%s · PackPilot",
  },
  description:
    "AI packing lists sized to your trip, the real weather, and your luggage. Works offline.",
  applicationName: "PackPilot",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "PackPilot",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: "PackPilot — Smart Packing Lists",
    description:
      "AI packing lists sized to your trip, the real weather, and your luggage.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#04060d",
  width: "device-width",
  initialScale: 1,
  // The Android WebView handles pinch-zoom natively; capping it keeps the
  // layout feeling like a native app rather than a web page.
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <AppProviders />
        {children}
      </body>
    </html>
  );
}
