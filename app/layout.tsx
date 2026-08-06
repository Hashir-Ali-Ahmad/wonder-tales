import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/providers/SessionProvider";
import PWAInstall from "@/components/PWAInstall";
import { Toaster } from "@/components/Toast";
import { I18nProvider } from "@/lib/i18n/I18nProvider";

// Baloo 2 = body typography for the entire app, so it registers here
// at the root layout with preload:true. Weights trimmed to what the
// app actually renders at scale: 400 (body), 700 (bold), 800 (font-
// black on headings). adjustFontFallback matches the fallback metrics
// so the font swap doesn't cause layout shift.
//
// Nastaliq (Noto_Nastaliq_Urdu) + Naskh (Amiri) moved OUT of the root
// layout and registered only in the portal layouts (app/child/layout,
// app/parent/layout, app/admin/(protected)/layout). Reason: when
// next/font registers a face at the root, its @font-face declaration
// ships in every route's CSS chunk. Even with preload:false, browsers
// still fetched the 234 KB Nastaliq subset the moment ANY DOM text
// resolved to that font-family — which happened on the landing hero's
// Urdu tagline. Registering it in portal layouts only means the file
// is never referenced from the public marketing route, and cannot be
// fetched there.
const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["400", "700", "800"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

// Base URL for absolute OG image + canonical resolution. In dev this
// falls back to localhost; in prod set NEXT_PUBLIC_SITE_URL in your
// Vercel/host env vars to the deployed origin.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://wondertales.app"
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "WonderTales — Bilingual AI Stories & Learning for Pakistani Kids",
    template: "%s — WonderTales",
  },
  description:
    "AI-powered, child-safe educational platform for kids aged 3-8. Interactive bilingual stories (English + اردو), 60+ learning modules, real-time parent monitoring, and premium screen-safety features.",
  keywords: [
    "kids learning app",
    "bilingual education Pakistan",
    "Urdu learning",
    "AI stories for children",
    "child-safe education",
    "COPPA compliant learning",
    "Pakistani kids app",
  ],
  authors: [{ name: "WonderTales" }],
  creator: "WonderTales",
  publisher: "WonderTales",
  applicationName: "WonderTales",
  category: "education",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "WonderTales",
  },
  // Icons come from the file-based convention (app/icon.svg + app/apple-icon.svg).
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    alternateLocale: ["ur_PK"],
    url: SITE_URL,
    siteName: "WonderTales",
    title: "WonderTales — Bilingual AI Stories & Learning for Pakistani Kids",
    description:
      "AI-powered, child-safe education for kids 3-8. Bilingual stories (English + اردو), 60+ modules, live parent monitoring, screen-safety built in.",
    images: [
      {
        url: "/icon.svg",
        width: 1200,
        height: 630,
        alt: "WonderTales — Where every child's imagination becomes a story",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WonderTales — Bilingual AI Stories & Learning for Pakistani Kids",
    description:
      "AI-powered, child-safe education for kids 3-8. Bilingual, ad-free, parent-loved.",
    images: ["/icon.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#E96479",
  width: "device-width",
  initialScale: 1,
  // Allow up to 5× zoom — WCAG 1.4.4 requires zoom for low-vision
  // users. Kid-tablet PWA use-cases don't rely on the app disabling
  // pinch-zoom (the kid portal has its own `h-screen overflow-hidden`
  // container that clamps in-app scrolling regardless).
  maximumScale: 5,
  userScalable: true,
  // viewport-fit=cover — required so `env(safe-area-inset-*)` actually
  // returns the iPhone notch / home-indicator insets. Without this the
  // floating owl + mystery box + speech-failure toast can sit under the
  // home indicator on iPhone X+.
  viewportFit: "cover",
  // colorScheme: light — opts the page out of Chrome's "Force Dark
  // Mode" experiment (chrome://flags/#enable-force-dark) and OS-level
  // auto-dark schemes. Without this, browsers with force-dark enabled
  // muddy our cream backgrounds + brand colours into a grey overlay —
  // exactly what showed up on the welcome page in testing. The CSS
  // already sets `color-scheme: light` on :root, but the meta-level
  // signal is honoured by the browser before first paint and is the
  // right place to lock the scheme down for the whole app.
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={baloo.variable}
    >
      <body className="antialiased font-sans" suppressHydrationWarning>
        <a href="#main-content" className="wt-skip-link">
          Skip to content
        </a>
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
