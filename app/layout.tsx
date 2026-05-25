import type { Metadata, Viewport } from "next";
import { Amiri, Baloo_2, Noto_Nastaliq_Urdu } from "next/font/google";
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

// Nastaliq webfont — `--font-urdu` in globals.css already lists this
// face first, but until v2.5a it was only loaded if the user happened
// to have Jameel Noori Nastaleeq installed locally (Windows-only). On
// macOS / Linux / phone browsers the cascade fell through to system
// `serif`, which renders Urdu as bald Naskh — looks NOTHING like the
// workbook Nastaliq the kid needs to learn. Loading it via next/font
// self-hosts the file with the bundle so every device gets real
// Nastaliq calligraphy. The bold (700) weight is what the trace
// canvas + sticker tiles use for the big glyph.
const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

// Amiri — Quranic-grade Naskh, designed for sacred Arabic text with
// prominent tashkeel (zer/zabar/pesh, shadda, sukun, hamza all draw
// clearly above and below the baseline). Switched to from Noto Naskh
// Arabic in v4 because Noto rendered diacritics smaller and sometimes
// dropped them visually at the 16-20px sizes the Kalimas/Duas cards
// use — Amiri shows every mark at the same body size. Self-hosted via
// next/font for offline-safety.
const naskh = Amiri({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "700"],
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
  // Icons come from the file-based convention (app/icon.svg + app/apple-icon.svg).
  // Next.js auto-injects the right <link rel="icon"> / "apple-touch-icon"
  // tags from those files at build time — no need to declare them here.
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
      className={`${baloo.variable} ${nastaliq.variable} ${naskh.variable}`}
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
