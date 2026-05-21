import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { formatBrandTitle } from "@/lib/brand-display";
import { getBrandSettings } from "@/lib/brand-settings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrandSettings();
  const appName = formatBrandTitle(brand);
  return {
    title: {
      default: appName,
      template: `%s · ${appName}`,
    },
    description:
      "AI-assisted flood prediction, cyclone monitoring, electricity outage intelligence, and humanitarian coordination tuned for Mozambique.",
    applicationName: appName,
    appleWebApp: { title: appName },
    icons: {
      icon: "/favicon.ico",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0284c7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full bg-transparent antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
