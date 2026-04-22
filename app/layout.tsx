import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/providers/SessionProvider";
import PWAInstall from "@/components/PWAInstall";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WonderTales — A Magical Learning Adventure for Kids",
  description:
    "AI-powered, child-safe educational platform for children aged 3-8. Interactive stories, bilingual learning (English & Urdu), and parent monitoring.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "WonderTales",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#E96479",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={baloo.variable}>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="antialiased font-sans" suppressHydrationWarning>
        <AuthProvider>
          {children}
          <PWAInstall />
        </AuthProvider>
      </body>
    </html>
  );
}
