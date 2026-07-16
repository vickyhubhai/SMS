import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider, QueryProvider } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Academy Ledger — AI-Powered College Attendance Management",
    template: "%s | Academy Ledger",
  },
  description:
    "Enterprise-grade AI-powered College Attendance Management System. Track, manage, and analyze student attendance with real-time updates, analytics, and comprehensive reporting.",
  keywords: [
    "college attendance",
    "attendance management",
    "student attendance",
    "BCA",
    "BSc IT",
    "attendance tracker",
    "education management",
    "college ERP",
  ],
  authors: [{ name: "Academy Ledger" }],
  creator: "Academy Ledger",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    siteName: "Academy Ledger",
    title: "Academy Ledger — AI-Powered College Attendance Management",
    description:
      "Enterprise-grade AI-powered College Attendance Management System for modern educational institutions.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Academy Ledger",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Academy Ledger — AI-Powered Attendance Management",
    description:
      "Enterprise-grade AI-powered College Attendance Management System.",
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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a14" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              name: "Academy Ledger",
              description:
                "Enterprise-grade AI-powered College Attendance Management System",
              url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
              sameAs: [],
              areaServed: {
                "@type": "Country",
                name: "India",
              },
              offers: {
                "@type": "Offer",
                category: "Attendance Management Software",
              },
            }),
          }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen font-sans antialiased`}>
        <ThemeProvider>
          <QueryProvider>
            <TooltipProvider>
              {children}
            </TooltipProvider>
            <Toaster
              position="top-right"
              richColors
              closeButton
              toastOptions={{
                duration: 4000,
              }}
            />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
