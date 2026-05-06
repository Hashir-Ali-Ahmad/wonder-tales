import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/providers/SessionProvider";
import PWAInstall from "@/components/PWAInstall";
import { Toaster } from "@/components/Toast";
import { I18nProvider } from "@/lib/i18n/I18nProvider";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WonderTales — A Magical Learning Adventure for Kids",
    template: "%s — WonderTales",
  },
  description:
    "AI-powered, child-safe educational platform for children aged 3-8. Interactive stories, bilingual learning (English & Urdu), and parent monitoring.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "WonderTales",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/icons/icon-192.png",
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
      <body className="antialiased font-sans" suppressHydrationWarning>
        <AuthProvider>
          <I18nProvider>
            {children}
            <PWAInstall />
            <Toaster />
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
